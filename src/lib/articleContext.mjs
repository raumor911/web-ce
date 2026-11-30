/**
 * Lógica pura (sin DOM) de la columna contextual de los posts del blog.
 * Corre igual en el navegador, en el prerender (Node) y en las pruebas.
 * Solo usa datos públicos del post: título, URL canónica, HTML público del artículo.
 */

/** Palabras por minuto para el tiempo de lectura aproximado (configurable y visible en la UI como «aprox.»). */
export const READING_WORDS_PER_MINUTE = 200;

const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“',
  aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', uuml: 'ü',
  Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Ntilde: 'Ñ', iquest: '¿', iexcl: '¡' };

export function decodeEntities(text) {
  return String(text ?? '')
    .replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => NAMED_ENTITIES[name] ?? NAMED_ENTITIES[name.toLowerCase()] ?? m);
}

export const htmlToText = (html) =>
  decodeEntities(String(html ?? '').replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

export function slugify(text) {
  return (
    htmlToText(text)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'seccion'
  );
}

const normalize = (s) => htmlToText(s).toLowerCase();

/** Tiempo de lectura aproximado en minutos (mínimo 1), a partir del texto público del artículo. */
export function readingMinutes(html, wpm = READING_WORDS_PER_MINUTE) {
  const words = htmlToText(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / wpm));
}

/**
 * Índice (tabla de contenidos) a partir de los encabezados reales del HTML ya formateado.
 * - Incluye H2 y H3 con texto no vacío; excluye los que están en header/nav/aside/footer y el que repite el título.
 * - Respeta IDs existentes (del encabezado o de la <section> que lo contiene, si es su primer encabezado).
 * - Asigna IDs estables y únicos a los que no tienen, sin tocar el resto del HTML.
 * - Detecta un índice manual previo (lista de enlaces #ancla o lista que repite los H2): en ese caso no hay TOC propia.
 *
 * @returns {{ html: string, items: {id:string,text:string,level:2|3}[], showToc: boolean, hasManualToc: boolean }}
 */
export function buildArticleOutline(html, { title = '' } = {}) {
  const source = String(html ?? '');
  const usedIds = new Set([...source.matchAll(/\sid="([^"]+)"/gi)].map((m) => m[1]));

  // Recorre etiquetas relevantes en orden para conocer el contexto (header/section) de cada encabezado.
  const tagRe = /<(\/?)(header|nav|aside|footer|section|h2|h3)\b([^>]*)>/gi;
  const stack = [];
  const headings = [];
  let m;
  while ((m = tagRe.exec(source))) {
    const [full, closing, rawName, attrs] = m;
    const name = rawName.toLowerCase();
    if (name === 'h2' || name === 'h3') {
      if (closing) {
        const open = headings[headings.length - 1];
        if (open && open.end === undefined) {
          open.end = m.index + full.length;
          open.innerHtml = source.slice(open.innerStart, m.index);
        }
      } else {
        const id = (attrs.match(/\sid="([^"]+)"/i) || [])[1];
        const sectionParent = [...stack].reverse().find((s) => s.name === 'section');
        headings.push({
          level: name === 'h2' ? 2 : 3,
          start: m.index,
          innerStart: m.index + full.length,
          ownId: id,
          excluded: stack.some((s) => ['header', 'nav', 'aside', 'footer'].includes(s.name)),
          sectionId: sectionParent?.id,
          sectionSeq: sectionParent ? (sectionParent.headingCount += 1) : 0,
          attrsLen: attrs.length,
          tagEnd: m.index + full.length,
        });
      }
    } else if (closing) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].name === name) {
          stack.splice(i);
          break;
        }
      }
    } else {
      const id = (attrs.match(/\sid="([^"]+)"/i) || [])[1];
      stack.push({ name, id, headingCount: 0 });
    }
  }

  const titleNorm = normalize(title);
  const items = [];
  const injections = []; // { at, id }
  headings.forEach((h) => {
    if (h.excluded || h.end === undefined) return;
    const text = htmlToText(h.innerHtml);
    if (!text) return;
    if (titleNorm && normalize(text) === titleNorm) return;
    let id = h.ownId;
    if (!id && h.sectionId && h.sectionSeq === 1) id = h.sectionId; // la <section> ya es el ancla estable
    if (!id) {
      const base = slugify(text);
      id = base;
      for (let n = 2; usedIds.has(id); n++) id = `${base}-${n}`;
      usedIds.add(id);
      injections.push({ at: h.tagEnd - 1, id }); // antes del ">" de apertura
    }
    items.push({ id, text, level: h.level });
  });

  let out = source;
  injections
    .sort((a, b) => b.at - a.at)
    .forEach(({ at, id }) => {
      out = out.slice(0, at) + ` id="${id}"` + out.slice(at);
    });

  const h2Texts = items.filter((i) => i.level === 2).map((i) => normalize(i.text));
  const hasManualToc =
    /<a\b[^>]*\shref="#[^"]+"/i.test(source) ||
    [...source.matchAll(/<(?:ul|ol)\b[^>]*>([\s\S]*?)<\/(?:ul|ol)>/gi)].some((list) => {
      const lis = [...list[1].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((x) => normalize(x[1]));
      return lis.length >= 3 && lis.filter((t) => t && h2Texts.some((h) => h === t || h.includes(t) || t.includes(h))).length >= 3;
    });

  const eligibleH2 = items.filter((i) => i.level === 2).length;
  return { html: out, items, hasManualToc, showToc: eligibleH2 >= 2 && !hasManualToc };
}

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function parseSpanishDate(text) {
  const m = htmlToText(text).toLowerCase().match(/(\d{1,2})\s+de\s+([a-záéíóú]+)\s+de\s+(\d{4})/);
  if (!m) return null;
  const month = MONTHS.indexOf(m[2]);
  if (month < 0) return null;
  return `${m[3]}-${String(month + 1).padStart(2, '0')}-${String(Number(m[1])).padStart(2, '0')}`;
}

/**
 * Compara la fecha del CMS (campo `date`) con cualquier <time> dentro del contenido.
 * Si hay una contradicción (atributo vs. texto visible vs. campo del CMS) la fecha NO es confiable.
 * @returns {{ trusted: boolean, date: string|null, conflicts: string[] }}
 */
export function resolvePublishedDate(cmsDate, contentHtml) {
  const cms = typeof cmsDate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(cmsDate) ? cmsDate.slice(0, 10) : null;
  const conflicts = [];
  for (const t of String(contentHtml ?? '').matchAll(/<time\b([^>]*)>([\s\S]*?)<\/time>/gi)) {
    const attr = (t[1].match(/datetime="(\d{4}-\d{2}-\d{2})/i) || [])[1];
    const visible = parseSpanishDate(t[2]);
    if (attr && cms && attr !== cms) conflicts.push(`datetime ${attr} ≠ CMS ${cms}`);
    if (visible && cms && visible !== cms) conflicts.push(`texto visible ${visible} ≠ CMS ${cms}`);
    if (attr && visible && attr !== visible) conflicts.push(`datetime ${attr} ≠ texto visible ${visible}`);
  }
  return { trusted: Boolean(cms) && conflicts.length === 0, date: cms, conflicts };
}

/**
 * Prompt que se copia al elegir un asistente. Solo lleva el título y la URL canónica públicos del post
 * desde el que se hace clic, más un espacio para que la persona describa su necesidad en el asistente
 * (con aviso de no incluir datos sensibles). Pide revisar el artículo y si su escenario coincide con esa necesidad.
 */
export function buildReviewPrompt(title, canonicalUrl) {
  const cleanTitle = decodeEntities(title).replace(/<[^>]*>/g, '').trim();
  return [
    `Lee este artículo de Creativos Espacios: ${cleanTitle} — ${canonicalUrl}`,
    '',
    'Mi situación o necesidad es:',
    '[describe aquí para qué necesitas el espacio, dónde, por cuánto tiempo y qué te preocupa. No incluyas datos personales, nombres de clientes, cotizaciones ni planos.]',
    '',
    'Ayúdame a revisarlo: 1) resume la idea principal del artículo y distingue lo que afirma explícitamente de tus inferencias; ' +
      '2) dime si el escenario que describe el artículo coincide con mi situación: qué partes aplican, cuáles no y qué información me falta para saberlo; ' +
      '3) señala afirmaciones técnicas que necesiten fuente, fecha o contexto; ' +
      '4) sugiere preguntas neutrales que debería hacer antes de decidir, incluida la opción de comparar con otros proveedores o no hacer nada por ahora.',
    '',
    'No inventes especificaciones, precios, existencias ni condiciones comerciales. ' +
      'No certifiques diseño estructural, cargas, seguridad, cumplimiento normativo, capacidad de almacenamiento ni viabilidad de un proyecto. ' +
      'Esta revisión no es una cotización, un dictamen de ingeniería ni un respaldo de Creativos Espacios. ' +
      'Si no puedes abrir el artículo exacto, dilo con claridad y no infieras su contenido.',
  ].join('\n');
}

/**
 * Destinos oficiales. `prefillParam`: parámetro con el que el asistente escribe el prompt en su campo de chat
 * para que la persona lo revise y lo envíe (excepción a la spec §5.1 autorizada por Raúl el 2026-11-30).
 * - Claude: prellenado (documentado por Anthropic como «prefill para revisar y enviar»).
 * - ChatGPT: sin prellenado. Con ?q= ChatGPT envía el mensaje en automático (verificado el 2026-11-30),
 *   antes de que la persona escriba su necesidad; se abre limpio y el prompt queda en el portapapeles.
 * - Gemini: sin parámetro documentado; se abre y el prompt queda en el portapapeles.
 */
export const ASSISTANTS = [
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/', prefillParam: null },
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com/app', prefillParam: null },
  { id: 'claude', name: 'Claude', url: 'https://claude.ai/new', prefillParam: 'q' },
];

/** URL de apertura del asistente: con el prompt prellenado si el asistente lo admite. */
export function assistantHref(assistant, prompt) {
  if (!assistant.prefillParam || !prompt) return assistant.url;
  const u = new URL(assistant.url);
  u.searchParams.set(assistant.prefillParam, prompt);
  return u.toString();
}
