import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { Lightbox, type LightboxState } from '../components/Lightbox';
import { ShellsForm, type PresetEvent } from '../components/shells/ShellsForm';
import { ShellsMatrix } from '../components/shells/ShellsMatrix';
import { ScopeNotice } from '../components/shells/ScopeNotice';
import { EpcDiagram, PlantDiagram, RelocationDiagram } from '../components/shells/ShellsDiagrams';
import {
  RENDER_CAPTION, SHELLS_PATH, faqs, formatConfig, formatGallery, galleryImages, heroImage, imageCaption,
  references, sectionIntro, seo, stages, useCases, type FormatId, type ShellImage, type UseCase,
} from '../data/shellsDataCenter';
import { getCanonicalUrl, getEntityId, getWebPageId, ORG_ID, WEBSITE_ID } from '../lib/canonical';
import { trackShellsEvent } from '../lib/shellsAnalytics';
import { parsePreset, type ShellsFormState } from '../lib/shellsForm.mjs';

type Preset = Partial<ShellsFormState> & { caso?: string };

const NAV = [
  ['formatos', 'Formatos'],
  ['aplicaciones', 'Aplicaciones'],
  ['homologacion', 'Homologación'],
  ['faq', 'FAQ'],
  ['solicitud', 'Solicitud'],
] as const;

const btnPrimary =
  'inline-flex min-h-[48px] items-center justify-center rounded-sm bg-[#F97316] px-6 py-2 text-center text-base font-bold text-[#111827] hover:bg-[#fb923c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:whitespace-nowrap';
const btnSecondaryDark =
  'inline-flex min-h-[48px] items-center justify-center rounded-sm border-2 border-white px-6 py-2 text-center text-base font-bold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:whitespace-nowrap';
const btnSecondaryLight =
  'inline-flex min-h-[44px] items-center justify-center rounded-sm border-2 border-[#111827] px-5 text-base font-bold text-[#111827] hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]';
const link = 'font-semibold text-[#1D4ED8] underline underline-offset-2 hover:text-[#1e40af]';
const h2 = 'text-[26px] font-bold leading-tight text-[#111827] sm:text-[30px] md:text-[36px]';
const lead = 'mt-4 text-base leading-relaxed text-[#334155] md:text-lg';

const Render: React.FC<{ image: ShellImage; onOpen?: () => void; sizes: string; fit?: string; caption?: boolean }> = ({ image, onOpen, sizes, fit = '', caption = true }) => {
  const img = (
    <img
      src={image.src}
      srcSet={`${image.srcSmall} ${image.smallWidth}w, ${image.src} ${image.width}w`}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={image.alt}
      loading="lazy"
      decoding="async"
      className={`h-auto w-full bg-slate-200 ${fit}`}
    />
  );
  return (
    <figure>
      {onOpen ? (
        <button type="button" onClick={onOpen} aria-label={`Ampliar: ${image.alt}`} className="block w-full cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]">
          {img}
        </button>
      ) : img}
      {caption && <figcaption className="mt-1.5 text-left text-sm text-slate-700 [hyphens:manual]">{imageCaption(image)}</figcaption>}
    </figure>
  );
};

const DataCenterShells: React.FC = () => {
  const { search } = useLocation();
  const [presetEvent, setPresetEvent] = useState<PresetEvent | null>(null);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const seq = useRef(0);
  const opener = useRef<HTMLElement | null>(null);

  const goToForm = useCallback((preset: Preset, location: string, focusSelector = '#solicitud input, #solicitud select') => {
    seq.current += 1;
    setPresetEvent({ seq: seq.current, preset, location });
    trackShellsEvent('shells_cta_click', { perfil: preset.perfil, caso: preset.caso, formato: preset.formato, ubicacion_cta: location });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      const section = document.getElementById('solicitud');
      section?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      if (window.history.replaceState) window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#solicitud`);
      window.setTimeout(() => document.querySelector<HTMLElement>(focusSelector)?.focus({ preventScroll: true }), reduce ? 0 : 450);
    });
  }, []);

  // Enlaces de campaña: solo claves enumeradas (perfil, motivo, formato), aplicadas al iniciar la visita.
  useEffect(() => {
    const preset = parsePreset(search);
    if (Object.keys(preset).length) {
      seq.current += 1;
      setPresetEvent({ seq: seq.current, preset, location: 'enlace' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openGallery = (format: FormatId, index: number, trigger: HTMLElement) => {
    opener.current = trigger;
    const images = galleryImages(format).map((im) => ({
      src: im.src, alt: im.alt, width: im.width, height: im.height, caption: imageCaption(im),
    }));
    setLightbox({ title: formatConfig[format].title, images, index });
  };
  const closeGallery = useCallback(() => {
    setLightbox(null);
    requestAnimationFrame(() => opener.current?.focus());
  }, []);

  const pageUrl = getCanonicalUrl(SHELLS_PATH);
  const webpageId = getWebPageId(SHELLS_PATH);
  const serviceId = getEntityId(SHELLS_PATH, 'service');
  const faqId = getEntityId(SHELLS_PATH, 'faq');
  const jsonLd = useMemo(() => ({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': webpageId, url: pageUrl, name: seo.title, description: seo.description,
        inLanguage: 'es-MX', isPartOf: { '@id': WEBSITE_ID }, about: { '@id': serviceId }, mainEntity: { '@id': serviceId },
      },
      {
        '@type': 'Service', '@id': serviceId, name: 'Fabricación de shells para data center en contenedor',
        serviceType: 'Manufactura de envolventes metálicas sobre base contenedor de 10 y 20 pies',
        description: sectionIntro.formatos, url: pageUrl, provider: { '@id': ORG_ID },
        audience: { '@type': 'BusinessAudience', audienceType: 'Integradores EPC, infraestructura TI, operaciones y plantas industriales' },
      },
      {
        '@type': 'FAQPage', '@id': faqId, url: pageUrl, inLanguage: 'es-MX',
        mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: getCanonicalUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'Shells para data center en contenedor', item: pageUrl },
        ],
      },
    ],
  }), [faqId, pageUrl, serviceId, webpageId]);

  const caseDiagram = (c: UseCase) => (c.diagram === 'epc' ? <EpcDiagram /> : c.diagram === 'relocalizacion' ? <RelocationDiagram /> : <PlantDiagram />);

  return (
    <div className="bg-white text-[#334155]">
      <SEO title="Shells para data center en contenedor" fullTitle={seo.title} description={seo.description} jsonLd={jsonLd} />

      {/* 1. Hero: el render de fondo ocupa todo el ancho; el degradado protege la lectura del texto */}
      <header className="relative isolate overflow-hidden bg-[#111827] text-white">
        <img
          src={heroImage.src}
          srcSet={`${heroImage.srcSmall} ${heroImage.smallWidth}w, ${heroImage.src} ${heroImage.width}w`}
          sizes="100vw"
          width={heroImage.width}
          height={heroImage.height}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          {...({ fetchpriority: 'high' } as Record<string, string>)}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[72%_center] brightness-[.85] contrast-110"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#111827]/80 lg:hidden" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-[#111827] from-35% via-[#111827]/70 to-[#111827]/5 lg:block" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-[#111827]/80 to-transparent" />

        <div className="mx-auto max-w-7xl px-6 pb-14 pt-32 md:pb-20 md:pt-44 lg:px-12">
          <div className="max-w-5xl">
            <p className="section-subtitle">Línea 2027 · Manufactura en México</p>
            <h1 className="max-w-5xl font-serif text-4xl leading-[1.08] text-white sm:text-5xl md:text-6xl xl:text-7xl">{seo.h1}</h1>
            <p className="mt-7 max-w-4xl text-lg leading-relaxed text-slate-100 md:text-xl lg:text-2xl">
              Fabricamos el cascarón metálico de 10 o 20 ft y lo preparamos según los requerimientos del proyecto. Tu equipo aporta e integra los equipos de TI, monitoreo o producción.
            </p>
            <p className="mt-4 max-w-4xl text-lg leading-relaxed text-slate-200 md:text-xl lg:text-2xl">
              Coordina la fabricación del shell en paralelo con la preparación del sitio.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#solicitud" onClick={(e) => { e.preventDefault(); goToForm({ caso: 'hero' }, 'hero-principal', '#shells-motivo input'); }} className={btnPrimary}>
                Solicitar Ficha Técnica / Cotizar
              </a>
              <a href="#solicitud" onClick={(e) => { e.preventDefault(); goToForm({ perfil: 'integrador', motivo: 'alianza', caso: 'epc' }, 'hero-alianzas'); }} className={btnSecondaryDark}>
                Alianzas Integradores EPC
              </a>
            </div>
            <div className="mt-8"><ScopeNotice variant="hero" /></div>
          </div>
        </div>
      </header>

      <nav aria-label="Secciones de la página" className="border-b border-slate-300 bg-[#F6F8FA]">
        <ul className="mx-auto flex max-w-7xl flex-wrap gap-x-1 px-4 py-1 lg:px-10">
          {NAV.map(([id, label]) => (
            <li key={id}><a href={`#${id}`} className="inline-flex min-h-[44px] items-center px-3 text-base font-semibold text-[#111827] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1D4ED8]">{label}</a></li>
          ))}
        </ul>
      </nav>

      {/* 2. Formatos */}
      <section id="formatos" className="scroll-mt-32 bg-white py-14 md:py-20" aria-labelledby="h-formatos">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <h2 id="h-formatos" className={h2}>Formatos de shell de 10 y 20 ft</h2>
          <p className={lead}>{sectionIntro.formatos}</p>
          <p className="mt-3 text-base leading-relaxed text-[#334155]">
            El shell es la envolvente prefabricada. Las preparaciones de HVAC, eléctrica y tierras se definen en la ficha y en el alcance de cada proyecto. Los equipos mostrados son ilustrativos y corresponden al alcance del cliente o de su integrador.
          </p>

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            {(['10ft', '20ft'] as FormatId[]).map((format) => (
              <article key={format} aria-labelledby={`h-${format}`} className="flex h-full flex-col rounded-sm border border-slate-300 bg-[#F6F8FA] p-4 md:p-5 text-justify [hyphens:auto]">
                <h3 id={`h-${format}`} className="text-xl font-bold text-[#111827] md:text-2xl">{formatConfig[format].title}</h3>
                <p className="mt-1 text-base text-slate-800">{formatConfig[format].configuration}</p>
                <div className="mt-4 flex-1 space-y-3">
                  <Render image={formatGallery[format].featured} caption={false} fit="aspect-[3/2] object-cover" sizes="(min-width: 1024px) 560px, 100vw" onOpen={() => openGallery(format, 0, document.activeElement as HTMLElement)} />
                  <div className="grid grid-cols-3 gap-3">
                    {formatGallery[format].renders.map((im, i) => (
                      <Render key={im.id} image={im} caption={false} fit="aspect-[16/10] object-cover" sizes="(min-width: 1024px) 180px, 30vw" onOpen={() => openGallery(format, 1 + i, document.activeElement as HTMLElement)} />
                    ))}
                  </div>
                  <p className="text-left text-sm text-slate-700 [hyphens:manual]">{RENDER_CAPTION}</p>
                  <p className="pt-3 text-sm font-bold uppercase tracking-[0.1em] text-slate-700">Esquemas de referencia</p>
                  <div className="grid grid-cols-2 gap-3">
                    {formatGallery[format].sketches.map((im, i) => (
                      <Render key={im.id} image={im} caption={false} sizes="(min-width: 1024px) 270px, 45vw" onOpen={() => openGallery(format, 1 + formatGallery[format].renders.length + i, document.activeElement as HTMLElement)} />
                    ))}
                  </div>
                  <p className="text-left text-sm text-slate-700 [hyphens:manual]">{RENDER_CAPTION}</p>
                </div>
                <button type="button" onClick={() => goToForm({ formato: format, caso: 'formato' }, `formato-${format}`)} className={`${btnSecondaryLight} mt-5 self-start`}>
                  Consultar este formato
                </button>
              </article>
            ))}
          </div>

          <div className="mt-12">
            <ShellsMatrix onConsult={(format, location) => goToForm({ formato: format, motivo: 'ficha', caso: 'formato' }, location)} />
          </div>

          <aside className="mt-10 rounded-sm border-l-4 border-[#F97316] bg-[#F6F8FA] p-5">
            <p className="text-lg font-bold text-[#111827]">¿Te interesa un espacio de este tipo?</p>
            <p className="mt-2 text-base leading-relaxed text-[#111827]">
              Revisa espacio útil, cargas, accesos y preparaciones para energía y enfriamiento antes de comprometer el layout del equipo.
            </p>
            <button type="button" onClick={() => goToForm({ motivo: 'ficha', caso: 'ti' }, 'formatos-ti')} className={`${btnSecondaryLight} mt-4`}>Solicitar ficha técnica</button>
          </aside>
        </div>
      </section>

      {/* 3. Aplicaciones */}
      <section id="aplicaciones" className="scroll-mt-32 bg-[#F6F8FA] py-14 md:py-20" aria-labelledby="h-aplicaciones">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <h2 id="h-aplicaciones" className={h2}>Aplicaciones para infraestructura crítica</h2>
          <p className={lead}>{sectionIntro.aplicaciones}</p>
          <p className={lead}>
            Si tu proyecto está en la Ciudad de México, consulta las opciones de{' '}
            <Link to="/contenedores-para-data-center-cdmx/" className={link}>contenedores para data center en CDMX</Link>.
          </p>
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {useCases.map((c) => (
              <article key={c.id} aria-labelledby={`h-${c.id}`} className="flex flex-col rounded-sm border border-slate-300 bg-white p-5 text-justify [hyphens:auto]">
                <h3 id={`h-${c.id}`} className="text-xl font-bold leading-snug text-[#111827]">{c.title}</h3>
                <p className="mt-1 text-sm font-semibold text-slate-700">{c.audience}</p>
                <div className="mt-4">{caseDiagram(c)}</div>
                <p className="mt-4 text-base font-semibold leading-relaxed text-[#111827]">{c.message}</p>
                {c.scope.map((p) => <p key={p} className="mt-3 text-base leading-relaxed">{p}</p>)}
                {c.minimum && <p className="mt-3 rounded-sm bg-[#F6F8FA] p-3 text-sm leading-relaxed text-slate-800">{c.minimum}</p>}
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-5">
                  <button type="button" onClick={() => goToForm(c.preset, `caso-${c.id}`)} className={btnSecondaryLight}>{c.cta}</button>
                  {c.contextual && <Link to={c.contextual.href} className={link}>{c.contextual.label}</Link>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Homologación */}
      <section id="homologacion" className="scroll-mt-32 bg-white py-14 md:py-20" aria-labelledby="h-homologacion">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <h2 id="h-homologacion" className={h2}>Homologación, FAT y cobertura</h2>
          <p className={lead}>{sectionIntro.homologacion}</p>

          <h3 className="mt-10 text-xl font-bold text-[#111827] md:text-2xl">DBD y trazabilidad</h3>
          <ol className="mt-4 grid gap-4 md:grid-cols-3">
            {stages.slice(0, 3).map((s) => <StageCard key={s.n} stage={s} />)}
          </ol>

          <h3 className="mt-12 text-xl font-bold text-[#111827] md:text-2xl">Pruebas FAT y aceptación</h3>
          <ol start={4} className="mt-4 grid gap-4 md:grid-cols-2">
            {stages.slice(3).map((s) => <StageCard key={s.n} stage={s} />)}
          </ol>
          <p className="mt-6 text-base leading-relaxed">
            En la matriz de responsabilidad, Creativos Espacios responde por la envolvente y las preparaciones contratadas. El cliente aporta el equipo y se encarga de su instalación, integración y puesta en marcha, directamente o mediante su EPC. También aporta criterios operativos, condiciones de sitio y responsables de aceptación. Para alta de proveedor o revisión de DBD, se activa el flujo EPC y se acuerda un canal privado y un NDA cuando corresponda.
          </p>

          <h3 className="mt-12 text-xl font-bold text-[#111827] md:text-2xl">Referencias normativas</h3>
          <p className="mt-4 text-base leading-relaxed">
            El cliente o su integrador puede incorporar al Documento de Bases de Diseño (DBD) los marcos de referencia que su proyecto requiera. Para cada uno se acuerdan la edición aplicable, la cláusula, el responsable, la evidencia y las exclusiones.
          </p>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {references.map((r) => (
              <li key={r.name} className="rounded-sm border border-slate-300 bg-[#F6F8FA] p-4 text-justify [hyphens:auto]">
                <a href={r.href} target="_blank" rel="noopener noreferrer" className={`${link} text-lg`}>{r.name}</a>
                <p className="mt-2 text-base leading-relaxed">{r.note}</p>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-base leading-relaxed">
            Una referencia normativa no equivale a una certificación del shell. Cualquier certificación se confirma con el documento vigente, su emisor, su alcance y la configuración acreditada. El acta FAT registra únicamente las pruebas contratadas del módulo.
          </p>
        </div>
      </section>

      {/* 5. FAQ */}
      <section id="faq" className="scroll-mt-32 bg-[#F6F8FA] py-14 md:py-20" aria-labelledby="h-faq">
        <div className="mx-auto max-w-4xl px-6 lg:px-12">
          <h2 id="h-faq" className={h2}>Preguntas frecuentes sobre shells para data center</h2>
          <p className={lead}>{sectionIntro.faq}</p>
          <div className="mt-8 border-t border-slate-300">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-slate-300">
                <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] [&::-webkit-details-marker]:hidden">
                  <h3 className="text-lg font-bold leading-snug text-[#111827] md:text-xl">{f.q}</h3>
                  <span aria-hidden="true" className="flex h-8 w-8 flex-none items-center justify-center rounded-full border-2 border-[#111827] text-xl font-bold text-[#111827] group-open:hidden">+</span>
                  <span aria-hidden="true" className="hidden h-8 w-8 flex-none items-center justify-center rounded-full border-2 border-[#111827] text-xl font-bold text-[#111827] group-open:flex">−</span>
                </summary>
                <div className="space-y-3 pb-5 text-base leading-relaxed text-[#334155]">
                  {f.a.split('\n\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </details>
            ))}
          </div>
          <p className="mt-6 text-base">
            ¿Quieres revisar tu caso?{' '}
            <a href="#solicitud" className={link} onClick={(e) => { e.preventDefault(); goToForm({ caso: 'faq' }, 'faq-final'); }}>Solicita ficha técnica, cotización o alianza EPC</a>.
          </p>
        </div>
      </section>

      {/* 6. Solicitud y cierre */}
      <section id="solicitud" className="scroll-mt-32 bg-white py-14 md:py-20" aria-labelledby="h-solicitud">
        <div className="mx-auto max-w-4xl px-6 lg:px-12">
          <h2 id="h-solicitud" className={h2}>Solicita ficha técnica, cotización o alianza EPC</h2>
          <p className={lead}>{sectionIntro.solicitud}</p>
          <div className="mt-8 rounded-sm border border-slate-300 bg-white p-5 shadow-sm md:p-8">
            <ShellsForm presetEvent={presetEvent} />
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-300 bg-[#F6F8FA] py-8">
        <p className="mx-auto max-w-4xl px-6 text-center text-sm text-slate-700 lg:px-12">
          Otras líneas de Creativos Espacios:{' '}
          <Link to="/compra-contenedores-cdmx/" className={link}>Compra de contenedores en CDMX</Link>
          {' · '}
          <Link to="/renta-contenedores-cdmx/" className={link}>Renta de contenedores en CDMX</Link>
          {' · '}
          <Link to="/soluciones/oficinas/" className={link}>Oficinas reubicables</Link>
        </p>
      </footer>

      {lightbox && <Lightbox state={lightbox} onClose={closeGallery} onIndex={(i) => setLightbox({ ...lightbox, index: i })} />}
    </div>
  );
};

const StageCard: React.FC<{ stage: (typeof stages)[number] }> = ({ stage }) => (
  <li className="rounded-sm border border-slate-300 bg-[#F6F8FA] p-4 text-justify [hyphens:auto]">
    <p className="text-sm font-bold uppercase tracking-[0.1em] text-slate-700">Etapa {stage.n}</p>
    <p className="mt-1 text-lg font-bold text-[#111827]">{stage.title}</p>
    <dl className="mt-3 space-y-2 text-base leading-relaxed">
      <div><dt className="font-semibold text-[#111827]">Entregable</dt><dd>{stage.deliverable}</dd></div>
      <div><dt className="font-semibold text-[#111827]">Quién revisa</dt><dd>{stage.reviewer}</dd></div>
      <div><dt className="font-semibold text-[#111827]">Para avanzar</dt><dd>{stage.condition}</dd></div>
    </dl>
  </li>
);

export default DataCenterShells;
