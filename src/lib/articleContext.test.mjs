import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildArticleOutline, resolvePublishedDate, buildReviewPrompt, readingMinutes, slugify, decodeEntities, ASSISTANTS, assistantHref,
} from './articleContext.mjs';

const wpPost = `<article class="blog-article"><header><h2>Título del post</h2><p>Intro</p></header>
<section id="uno"><h2>Primera sección</h2><p>a</p><h3>Detalle</h3></section>
<section id="dos"><h2>Segunda sección</h2><p>b</p></section></article>`;

test('usa el id de la <section> y excluye el encabezado de header y el que repite el título', () => {
  const r = buildArticleOutline(wpPost, { title: 'Título del post' });
  assert.deepEqual(r.items.map((i) => [i.id, i.level]), [['uno', 2], ['detalle', 3], ['dos', 2]]);
  assert.equal(r.showToc, true);
  assert.match(r.html, /<h3 id="detalle">/);
  assert.doesNotMatch(r.html, /<h2 id="uno">/); // no duplica el id de la sección
});

test('posts sin sections: genera ids estables y resuelve colisiones de forma determinista', () => {
  const html = '<h2>Hola mundo</h2><p>x</p><h2>Hola mundo</h2><h2 id="x">Con id</h2>';
  const a = buildArticleOutline(html);
  const b = buildArticleOutline(html);
  assert.deepEqual(a.items.map((i) => i.id), ['hola-mundo', 'hola-mundo-2', 'x']);
  assert.deepEqual(a, b);
});

test('no choca con ids existentes en el HTML', () => {
  const r = buildArticleOutline('<div id="hola-mundo"></div><h2>Hola mundo</h2><h2>Otro</h2>');
  assert.equal(r.items[0].id, 'hola-mundo-2');
});

test('menos de dos H2 elegibles: sin TOC', () => {
  assert.equal(buildArticleOutline('<h2>Solo uno</h2><h3>sub</h3>').showToc, false);
  assert.equal(buildArticleOutline('<p>nada</p>').items.length, 0);
});

test('ignora encabezados vacíos y los de nav/aside/footer', () => {
  const r = buildArticleOutline('<h2> </h2><aside><h2>CTA</h2></aside><h2>A</h2><h2>B</h2><footer><h2>F</h2></footer>');
  assert.deepEqual(r.items.map((i) => i.text), ['A', 'B']);
});

test('índice manual con anclas o lista que repite los H2: no se muestra una segunda TOC', () => {
  const anchors = '<ul><li><a href="#a">A</a></li></ul><h2 id="a">A</h2><h2>B</h2>';
  assert.equal(buildArticleOutline(anchors).hasManualToc, true);
  assert.equal(buildArticleOutline(anchors).showToc, false);
  const plain = '<ul><li>Uno</li><li>Dos</li><li>Tres</li></ul><h2>Uno</h2><h2>Dos</h2><h2>Tres</h2>';
  assert.equal(buildArticleOutline(plain).showToc, false);
  assert.equal(buildArticleOutline('<ul><li>x</li><li>y</li><li>z</li></ul><h2>A</h2><h2>B</h2>').showToc, true);
});

test('fecha: coincide → confiable', () => {
  const r = resolvePublishedDate('2026-10-19T10:00:00', '<time datetime="2026-10-19">19 de octubre de 2026</time>');
  assert.deepEqual([r.trusted, r.date, r.conflicts.length], [true, '2026-10-19', 0]);
});

test('fecha: byline contradictorio (caso almacenamiento, 16 oct vs 16 nov) → no confiable', () => {
  const r = resolvePublishedDate('2026-10-16T14:24:00', '<time datetime="2026-10-16">16 de noviembre de 2026</time>');
  assert.equal(r.trusted, false);
  assert.ok(r.conflicts.length >= 1);
});

test('fecha: atributo del contenido distinto del campo del CMS (caso 127) → no confiable', () => {
  const r = resolvePublishedDate('2026-10-19T10:00:00', '<time datetime="2026-10-19">16 de octubre de 2026</time>');
  assert.equal(r.trusted, false);
});

test('fecha: sin <time> en el contenido, el campo del CMS basta; sin campo, no hay fecha', () => {
  assert.equal(resolvePublishedDate('2026-08-03T00:00:00', '<p>x</p>').trusted, true);
  assert.equal(resolvePublishedDate(undefined, '<p>x</p>').trusted, false);
});

test('prompt: título limpio y URL canónica del post, espacio para la necesidad y pregunta de coincidencia', () => {
  const url = 'https://creativosespacios.mx/blog/x/';
  const p = buildReviewPrompt('¿Qué es el almac&eacute;n? &#8211; <b>Guía</b>', url);
  assert.ok(p.startsWith('Lee este artículo de Creativos Espacios: ¿Qué es el almacén? – Guía — https://creativosespacios.mx/blog/x/\n'));
  assert.doesNotMatch(p, /<|&#8211;|rauvia/i);
  assert.match(p, /Mi situación o necesidad es:/);
  assert.match(p, /No incluyas datos personales, nombres de clientes, cotizaciones ni planos/);
  assert.match(p, /coincide con mi situación/);
  assert.match(p, /No certifiques diseño estructural/);
  assert.match(p, /Si no puedes abrir el artículo exacto/);
  assert.equal((p.match(/https?:\/\//g) || []).length, 1); // solo la URL del post
});

test('asistentes: destinos oficiales HTTPS; solo Claude con prompt prellenado (ChatGPT lo enviaría solo)', () => {
  assert.deepEqual(ASSISTANTS.map((a) => a.id), ['chatgpt', 'gemini', 'claude']);
  const prompt = buildReviewPrompt('Título', 'https://creativosespacios.mx/blog/x/');
  for (const a of ASSISTANTS) assert.equal(new URL(a.url).protocol, 'https:');
  const byId = Object.fromEntries(ASSISTANTS.map((a) => [a.id, new URL(assistantHref(a, prompt))]));
  assert.equal(byId.chatgpt.toString(), 'https://chatgpt.com/'); // sin ?q=: ChatGPT lo envía en automático
  assert.equal(byId.claude.origin + byId.claude.pathname, 'https://claude.ai/new');
  assert.equal(byId.claude.searchParams.get('q'), prompt);
  assert.equal(byId.gemini.toString(), 'https://gemini.google.com/app');
  assert.equal([...byId.claude.searchParams.keys()].join(), 'q'); // solo el prompt; nada de datos del visitante
});

test('lectura aproximada y utilidades', () => {
  assert.equal(readingMinutes('<p>' + 'palabra '.repeat(400) + '</p>'), 2);
  assert.equal(readingMinutes('<p>poco</p>'), 1);
  assert.equal(slugify('¿Cómo calcular el espacio? 1. Estimar'), 'como-calcular-el-espacio-1-estimar');
  assert.equal(decodeEntities('A&nbsp;&amp;&#8217;'), 'A &’');
});
