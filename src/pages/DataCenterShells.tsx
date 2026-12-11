import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { Lightbox, type LightboxState } from '../components/Lightbox';
import { ShellsForm, type PresetEvent } from '../components/shells/ShellsForm';
import { ShellsMatrix } from '../components/shells/ShellsMatrix';
import { ScopeNotice } from '../components/shells/ScopeNotice';
import { CorridorsDiagram, EpcDiagram, PlantDiagram, RelocationDiagram } from '../components/shells/ShellsDiagrams';
import {
  IMAGE_H, IMAGE_W, RENDER_CAPTION, SHELLS_PATH, corridors, faqs, formatConfig, formatImages, heroImage,
  references, sectionIntro, seo, shellImageSrc, stages, useCases, type FormatId, type UseCase,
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
const lead = 'mt-4 max-w-3xl text-base leading-relaxed text-[#334155] md:text-lg';

const Render: React.FC<{ format: FormatId; k: string; alt: string; caption: string; eager?: boolean; onOpen?: () => void; sizes: string; dark?: boolean }> = ({ format, k, alt, caption, eager, onOpen, sizes, dark }) => {
  const img = (
    <img
      src={shellImageSrc(format, k, 1467)}
      srcSet={`${shellImageSrc(format, k, 800)} 800w, ${shellImageSrc(format, k, 1467)} 1467w`}
      sizes={sizes}
      width={IMAGE_W}
      height={IMAGE_H}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      {...(eager ? ({ fetchpriority: 'high' } as Record<string, string>) : {})}
      className="h-auto w-full bg-slate-200"
    />
  );
  return (
    <figure>
      {onOpen ? (
        <button type="button" onClick={onOpen} aria-label={`Ampliar: ${alt}`} className="block w-full cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]">
          {img}
        </button>
      ) : img}
      <figcaption className={`mt-1.5 text-sm ${dark ? 'text-slate-300' : 'text-slate-700'}`}>{caption}</figcaption>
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
    const images = formatImages[format].map((im) => ({
      src: shellImageSrc(format, im.key, 1467), alt: im.alt, width: IMAGE_W, height: IMAGE_H,
      caption: im.showsEquipment ? RENDER_CAPTION : 'Render conceptual',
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
        areaServed: corridors.map((name) => ({ '@type': 'Place', name })),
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

      {/* 1. Hero */}
      <header className="bg-[#111827] pb-12 pt-28 text-white md:pb-16 md:pt-36">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-2 lg:items-center lg:gap-14 lg:px-12">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-[#fdba74]">Línea 2027 · Manufactura en México</p>
            <h1 className="font-serif text-[30px] leading-[1.12] text-white sm:text-[36px] lg:text-[48px] xl:text-[52px]">{seo.h1}</h1>
            <p className="mt-5 text-base leading-relaxed text-slate-100 md:text-lg">
              Fabricamos el cascarón metálico de 10 o 20 ft y lo preparamos según los requerimientos del proyecto. Tu equipo aporta e integra los equipos de TI, monitoreo o producción.
            </p>
            <p className="mt-3 text-base leading-relaxed text-slate-200 md:text-lg">
              Coordina la fabricación del shell en paralelo con la preparación del sitio. Revisa los puntos de conexión en fábrica y acuerda el calendario de entrega con base en tu proyecto.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#solicitud" onClick={(e) => { e.preventDefault(); goToForm({ caso: 'hero' }, 'hero-principal', '#shells-motivo input'); }} className={btnPrimary}>
                Solicitar Ficha Técnica / Cotizar
              </a>
              <a href="#solicitud" onClick={(e) => { e.preventDefault(); goToForm({ perfil: 'integrador', motivo: 'alianza', caso: 'epc' }, 'hero-alianzas'); }} className={btnSecondaryDark}>
                Alianzas Integradores EPC
              </a>
            </div>
            <div className="mt-6"><ScopeNotice variant="hero" /></div>
          </div>
          <div>
            <Render format={heroImage.format} k={heroImage.key} eager dark sizes="(min-width: 1024px) 560px, 100vw"
              alt={formatImages[heroImage.format][0].alt} caption={RENDER_CAPTION} />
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
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#334155]">
            El shell es la envolvente prefabricada. Las preparaciones de HVAC, eléctrica y tierras se definen en la ficha y en el alcance de cada proyecto. Los equipos mostrados son ilustrativos y corresponden al alcance del cliente o de su integrador.
          </p>

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            {(['10ft', '20ft'] as FormatId[]).map((format) => (
              <article key={format} aria-labelledby={`h-${format}`} className="rounded-sm border border-slate-300 bg-[#F6F8FA] p-4 md:p-5">
                <h3 id={`h-${format}`} className="text-xl font-bold text-[#111827] md:text-2xl">{formatConfig[format].title}</h3>
                <p className="mt-1 text-base text-slate-800">{formatConfig[format].configuration}</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {formatImages[format].map((im, i) => (
                    <Render key={im.key} format={format} k={im.key} alt={im.alt} sizes="(min-width: 1024px) 280px, 45vw"
                      caption={im.showsEquipment ? RENDER_CAPTION : 'Render conceptual'}
                      onOpen={() => openGallery(format, i, document.activeElement as HTMLElement)} />
                  ))}
                </div>
                <button type="button" onClick={() => goToForm({ formato: format, caso: 'formato' }, `formato-${format}`)} className={`${btnSecondaryLight} mt-5`}>
                  Consultar este formato
                </button>
              </article>
            ))}
          </div>

          <div className="mt-12">
            <ShellsMatrix onConsult={(format, location) => goToForm({ formato: format, motivo: 'ficha', caso: 'formato' }, location)} />
          </div>

          <aside className="mt-10 rounded-sm border-l-4 border-[#F97316] bg-[#F6F8FA] p-5">
            <p className="text-sm font-bold uppercase tracking-[0.12em] text-slate-700">Gerencia o Dirección de Infraestructura TI</p>
            <p className="mt-2 max-w-3xl text-base leading-relaxed text-[#111827]">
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
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {useCases.map((c) => (
              <article key={c.id} aria-labelledby={`h-${c.id}`} className="flex flex-col rounded-sm border border-slate-300 bg-white p-5">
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
          <p className="mt-6 max-w-4xl text-base leading-relaxed">
            En la matriz de responsabilidad, Creativos Espacios responde por la envolvente y las preparaciones contratadas. El cliente aporta el equipo y se encarga de su instalación, integración y puesta en marcha, directamente o mediante su EPC. También aporta criterios operativos, condiciones de sitio y responsables de aceptación. Para alta de proveedor o revisión de DBD, se activa el flujo EPC y se acuerda un canal privado y un NDA cuando corresponda.
          </p>

          <h3 className="mt-12 text-xl font-bold text-[#111827] md:text-2xl">Referencias normativas y corredores</h3>
          <div className="mt-4 grid gap-10 lg:grid-cols-2">
            <div>
              <p className="text-base leading-relaxed">
                {references.map((r, i) => (
                  <React.Fragment key={r.name}>
                    <a href={r.href} target="_blank" rel="noopener noreferrer" className={link}>{r.name}</a>
                    {i < references.length - 2 ? ', ' : i === references.length - 2 ? ' y ' : ''}
                  </React.Fragment>
                ))}{' '}
                son referencias de proyecto. Se mapean en el DBD con su edición, cláusula aplicable, responsable, evidencia y exclusiones.
              </p>
              <p className="mt-3 text-base leading-relaxed">
                TIA describe esquemas específicos de certificación, incluido Ready para centros de datos modulares prefabricados. ICREA distingue alcances para ambientes y productos. Uptime distingue evaluaciones de diseño, instalación y operación.
              </p>
              <p className="mt-3 text-base leading-relaxed">
                Cualquier reclamo de certificación exige documento vigente, emisor, alcance y configuración acreditada. Un acta FAT registra las pruebas contratadas del módulo.
              </p>
              <p className="mt-3 text-base leading-relaxed">
                Los corredores {corridors.slice(0, -1).join(', ')} y {corridors[corridors.length - 1]} son zonas de evaluación logística. La cobertura efectiva, los tiempos, el flete, el acceso, la descarga y el izaje se validan por municipio, ruta y sitio.
              </p>
            </div>
            <CorridorsDiagram />
          </div>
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
                <p className="pb-5 text-base leading-relaxed text-[#334155]">{f.a}</p>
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
  <li className="rounded-sm border border-slate-300 bg-[#F6F8FA] p-4">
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
