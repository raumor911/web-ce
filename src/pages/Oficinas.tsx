import React, { useCallback, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDown, Check, Maximize2, Ruler, Users, Wallet, LayoutGrid } from 'lucide-react';
import { SEO } from '../components/SEO';
import { Lightbox, type LightboxState } from '../components/Lightbox';
import { ProjectsBridge } from '../components/proyectos/ProjectsBridge';
import { getHeroMotionConfig } from '../lib/heroMotion';
import { getWhatsAppUrl } from '../config/contact';
import { OFFICE_PRICE_NOTE, OFFICE_SERVICE_ID, officeModelListSchema, officeServiceSchema } from '../lib/officeCatalog.mjs';
import { SemanticSelectors } from '../semantic/selectors';
import { getCanonicalUrl, getWebPageId, getEntityId, WEBSITE_ID } from '../lib/canonical';
import { allCases, imageSrc as projectImageSrc } from '../data/proyectosRealizados';
import {
  officeModels,
  semanticOfficeModels,
  catalogSummary as S,
  catalogMeasures,
  engineeringBlocks,
  installConditions,
  deliverySteps,
  needOptions,
  officeFaq,
  type OfficeModel,
  type CatalogImage,
} from '../data/oficinasCatalogo';

const officeService = SemanticSelectors.getServiceById(OFFICE_SERVICE_ID)!;
const officeCoverage = SemanticSelectors.getCoverageForService(OFFICE_SERVICE_ID);
const PATH = officeService.canonicalPath;
const SITE = 'https://creativosespacios.mx';
const TITLE = 'Oficinas Móviles y Modulares en CDMX | Venta y Renta | Creativos Espacios';
const DESCRIPTION =
  'Diseñamos oficinas móviles en contenedores marítimos de 20 y 40 pies para obra, industria y proyectos temporales. Consulta modelos, precios y cotización.';

const fmtArea = (n: number) => `${n.toFixed(2)} m²`;

const formatRange = (values: number[], format: (value: number) => string = String) => {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? format(min) : `${format(min)} a ${format(max)}`;
};
/** Fotografías reales de proyectos realizados que mejor representan cada tipo de operación. */
const projectPhoto = (file: string) => {
  const image = allCases.flatMap((c) => c.images).find((i) => i.file === file);
  if (!image) throw new Error(`Imagen de proyecto no encontrada: ${file}`);
  return { src: projectImageSrc(image.file), alt: image.alt, width: image.width, height: image.height };
};

const heroImage = officeModels.find((m) => m.anchor === 'oficina-40ft-tipo-01')!.sketch;
const ogModel = officeModels.find((m) => m.anchor === 'oficina-40ft-tipo-04')!;

const quoteUrl = (m?: OfficeModel) =>
  getWhatsAppUrl(
    m
      ? `Hola, me interesa la ${m.name} (${m.people} personas, ${fmtArea(m.areaM2)}). Quisiera validar transporte, instalación y alcance.`
      : 'Hola, quiero cotizar una oficina modular.',
  );

/* ------------------------------------------------------------------ */
/* Imagen ampliable (sketch / ficha)                                   */
/* ------------------------------------------------------------------ */

const ZoomFigure: React.FC<{
  image: CatalogImage;
  caption: string;
  onOpen: () => void;
  priority?: boolean;
  crop?: boolean;
  label: string;
}> = ({ image, caption, onOpen, priority, crop, label }) => (
  <figure className="m-0">
    <button
      type="button"
      onClick={onOpen}
      aria-label={label}
      className="motion-focus group relative block w-full cursor-zoom-in overflow-hidden rounded-sm border border-slate-200 bg-slate-100"
    >
      <img
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        {...(priority ? ({ fetchpriority: 'high' } as Record<string, string>) : {})}
        className={`block w-full transition-transform duration-[420ms] ease-out group-hover:scale-[1.02] ${
          crop ? 'aspect-[4/3] object-cover' : 'h-auto'
        }`}
      />
      <span className="pointer-events-none absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-brand-petroleum shadow">
        <Maximize2 className="h-4 w-4" aria-hidden="true" />
      </span>
    </button>
    <figcaption className="mt-2 text-xs leading-snug text-slate-500">{caption}</figcaption>
  </figure>
);

/* ------------------------------------------------------------------ */
/* Ficha de modelo                                                     */
/* ------------------------------------------------------------------ */

const ModelSheet: React.FC<{ model: OfficeModel; onOpen: (m: OfficeModel, i: number) => void }> = ({ model, onOpen }) => {
  const rows: [string, string | null][] = [
    ['Capacidad', `${model.people} personas`],
    ['Superficie', fmtArea(model.areaM2)],
    ['Dimensiones', model.dimensions],
    ['Ventanas', model.windows],
    ['Puertas', model.doors],
    ['Escritorios', model.desks],
    ['Contactos', model.outlets],
    ['Circuitos', model.circuits],
    ['Iluminación', model.lights],
    ['Climatización', model.climate],
    ['Sanitario', model.sanitary ?? 'No'],
  ];
  return (
    <article id={model.anchor} aria-labelledby={`${model.anchor}-title`} className="scroll-mt-28 border-t border-brand-gray py-14 md:py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="space-y-5 lg:col-span-7">
          <ZoomFigure
            image={model.sketch}
            crop
            onOpen={() => onOpen(model, 0)}
            label={`Ampliar sketch de ${model.name}`}
            caption={`${model.name} · sketch axonométrico de la distribución (${model.size}, ${model.people} personas).`}
          />
          <ZoomFigure
            image={model.sheet}
            onOpen={() => onOpen(model, 1)}
            label={`Ampliar ficha con planta y fachadas de ${model.name}`}
            caption={`${model.name} · planta, fachadas, medidas y precio de catálogo.`}
          />
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.25em] text-brand-orange">
              Contenedor de {model.size === '20 FT' ? '20 pies' : '40 pies'}
            </p>
            <h3 id={`${model.anchor}-title`} className="mb-4 !text-3xl leading-tight text-brand-petroleum md:!text-4xl">
              {model.name}
            </h3>
            <p className="mb-6 font-sans text-base leading-relaxed text-slate-700">
              <strong className="font-semibold text-brand-petroleum">Uso sugerido:</strong> {model.use}
            </p>

            <div className="mb-6 rounded-sm border border-brand-petroleum/15 bg-white p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Precio de catálogo</p>
              <p className="mt-1 font-sans text-3xl font-bold tabular-nums tracking-tight text-brand-petroleum md:text-[2rem]">
                {model.priceLabel}
              </p>
              <p className="mt-2 font-sans text-xs leading-relaxed text-slate-500">{OFFICE_PRICE_NOTE}</p>
            </div>

            <dl className="divide-y divide-slate-100 border-y border-slate-100 font-sans text-sm">
              {rows
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 py-2.5">
                    <dt className="font-semibold text-slate-600">{k}</dt>
                    <dd className="text-slate-900">{v}</dd>
                  </div>
                ))}
            </dl>

            {model.extras.length > 0 && (
              <ul className="mt-5 space-y-2 font-sans text-sm text-slate-700">
                {model.extras.map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            )}

            <a
              href={quoteUrl(model)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary motion-focus mt-8 inline-flex w-full items-center justify-center gap-3 sm:w-auto"
            >
              Cotizar {model.name}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
};

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */

const Oficinas: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const heroMotion = getHeroMotionConfig(Boolean(reducedMotion));
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const openModel = (m: OfficeModel, index: number) => {
    openerRef.current = document.activeElement as HTMLElement;
    setLightbox({
      title: m.name,
      index,
      images: [
        { src: m.sketch.full, alt: m.sketch.alt, width: 3600, height: 2025, caption: `${m.name} · sketch axonométrico` },
        { src: m.sheet.full, alt: m.sheet.alt, width: 3600, height: 2025, caption: `${m.name} · planta, fachadas y precio de catálogo` },
      ],
    });
  };
  const openSingle = (image: CatalogImage, title: string) => {
    openerRef.current = document.activeElement as HTMLElement;
    setLightbox({ title, index: 0, images: [{ src: image.full, alt: image.alt, width: 3600, height: 2025 }] });
  };
  const closeLightbox = useCallback(() => {
    setLightbox(null);
    openerRef.current?.focus();
  }, []);

  const pageUrl = getCanonicalUrl(PATH);
  const models20 = officeModels.filter((m) => m.size === '20 FT');
  const models40 = officeModels.filter((m) => m.size === '40 FT');

  /* Schema.org derivado de la misma fuente que el HTML visible. Sin Offer/availability hasta que Creativos Espacios confirme vigencia. */
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': getWebPageId(PATH),
        url: pageUrl,
        name: TITLE,
        description: DESCRIPTION,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': getEntityId(PATH, 'service') },
        primaryImageOfPage: { '@type': 'ImageObject', contentUrl: `${SITE}${heroImage.src}`, description: heroImage.alt },
      },
      officeServiceSchema(officeService, officeCoverage),
      officeModelListSchema(officeService, semanticOfficeModels, SemanticSelectors.getOrganization().name),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: getCanonicalUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'Oficinas móviles y modulares', item: pageUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': getEntityId(PATH, 'faq'),
        mainEntity: officeFaq.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  };

  const summaryItems = [
    { icon: Ruler, label: 'Tamaños', value: '20 y 40 FT', href: '#modelos', more: 'Ver modelos de oficina modular de 20 y 40 pies' },
    { icon: Users, label: 'Capacidad', value: `${S.peopleMin} a ${S.peopleMax} personas`, href: '#comparativo', more: 'Comparar capacidades' },
    { icon: LayoutGrid, label: 'Superficie', value: `${S.areaMin.toFixed(2)} a ${S.areaMax.toFixed(2)} m²`, href: '#comparativo', more: 'Comparar superficies' },
    { icon: Wallet, label: 'Desde', value: S.priceMinLabel, href: '#comparativo', more: 'Comparar modelos y precios' },
  ];

  return (
    <div className="min-h-screen bg-brand-white">
      <SEO
        title={TITLE}
        fullTitle={TITLE}
        description={DESCRIPTION}
        ogTitle="Oficinas Modulares 20 y 40 Pies | Creativos Espacios"
        ogDescription="Modelos de oficina modular con planos, sketches, equipamiento, capacidades y precios de catálogo."
        ogImage={ogModel.sketch.src}
        jsonLd={jsonLd}
      />

      {/* 1. HERO — mismo look & feel del hero anterior (fondo fotográfico en gris, velos claros, brillo de entrada) */}
      <header className="group relative flex min-h-[60vh] items-center overflow-hidden bg-brand-gray/20 py-16 md:min-h-[70vh] md:py-20">
        <div className="pointer-events-none absolute inset-0 z-0">
          <motion.img
            src="/images/oficinas-hero.png"
            alt=""
            aria-hidden="true"
            loading="eager"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = '/images/oficinas-hero.svg';
            }}
            className="h-full w-full object-cover grayscale will-change-transform transition-transform duration-[1400ms] ease-out motion-reduce:transition-none md:group-hover:scale-[1.02]"
            variants={heroMotion.background}
            initial="hidden"
            animate="visible"
          />
          <div className="absolute inset-0 bg-[rgba(255,255,255,0.72)]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[rgba(253,253,253,0.94)] via-[rgba(253,253,253,0.84)] to-[rgba(253,253,253,0.52)]" />
          <motion.div
            aria-hidden="true"
            className="absolute inset-y-0 left-[-12%] w-[34%] bg-gradient-to-r from-white/0 via-white/25 to-white/0 will-change-transform"
            variants={heroMotion.shimmer}
            initial="hidden"
            animate="visible"
          />
        </div>
        <div className="container relative z-10 mx-auto grid items-center gap-10 px-6 lg:grid-cols-12 lg:gap-14 lg:px-12">
          <motion.div className="lg:col-span-9 xl:col-span-8" variants={heroMotion.container} initial="hidden" animate="visible">
            <motion.h1 variants={heroMotion.title} className="mb-8 !text-4xl uppercase leading-[1.05] tracking-tight text-brand-graphite sm:!text-5xl md:!text-6xl xl:!text-[4.5rem]">
              Oficinas móviles en contenedores marítimos
            </motion.h1>
            <motion.p variants={heroMotion.body} className="mb-10 max-w-3xl font-sans text-lg leading-relaxed text-brand-graphite md:text-2xl">
              Espacios de trabajo climatizados, seguros y listos para operar, diseñados para obra, industria y proyectos temporales.
            </motion.p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href={getWhatsAppUrl('Hola, quiero cotizar una oficina modular a medida (venta).')} target="_blank" rel="noopener noreferrer" className="btn-primary motion-focus inline-flex items-center justify-center gap-3">
                Cotizar proyecto a medida
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href={getWhatsAppUrl('Hola, quiero consultar la disponibilidad de oficinas modulares en renta.')} target="_blank" rel="noopener noreferrer" className="btn-outline motion-focus inline-flex items-center justify-center gap-3 bg-white/70">
                Consultar disponibilidad inmediata
              </a>
            </div>
            <a href="#comparativo" className="motion-focus mt-6 inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-semibold text-brand-petroleum underline decoration-brand-orange decoration-2 underline-offset-4 hover:text-brand-orange">
              Comparar modelos y precios <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </motion.div>
        </div>
      </header>

      {/* 2. RESUMEN DE COMPRA */}
      <section aria-label="Resumen del catálogo" className="container mx-auto px-6 py-14 md:py-20 lg:px-12">
        {/* Resumen de compra: cada dato lleva a donde se explica */}
        <ul className="mx-auto grid max-w-6xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {summaryItems.map(({ icon: Icon, label, value, href, more }) => (
            <li key={label}>
              <a href={href} className="motion-focus card-industrial group flex h-full flex-col gap-3 !p-6">
                <Icon className="h-10 w-10 text-brand-orange" aria-hidden="true" />
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">{label}</span>
                <span className="font-sans text-lg font-bold leading-snug text-brand-petroleum">{value}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-brand-orange">
                  {more} <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. FAMILIAS Y MODELOS */}
      <section id="modelos" aria-labelledby="modelos-title" className="scroll-mt-28 border-y border-brand-gray bg-brand-gray/10 py-16 md:py-24">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="mb-10 max-w-3xl">
            <span className="section-subtitle">Modelos y configuraciones</span>
            <h2 id="modelos-title" className="section-title">Tres familias de oficina, seis modelos de catálogo</h2>
            <p className="font-sans text-lg leading-relaxed text-brand-graphite">
              Los modelos estándar se construyen en contenedores de 20 y 40 pies. Cuando la operación necesita más superficie, se diseña una configuración de varios contenedores.
            </p>
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            <div id="familia-20ft" className="card-industrial scroll-mt-28 !p-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-orange">Contenedor de 20 pies</p>
              <h3 className="mb-3 mt-2 !text-2xl text-brand-petroleum">Oficina compacta</h3>
              <p className="mb-5 font-sans text-sm leading-relaxed text-slate-700">
                Para supervisión en campo, puntos de control operativo, patios logísticos y espacios reducidos. {catalogMeasures['20 FT'].length} de largo × {catalogMeasures['20 FT'].width} de ancho.
              </p>
              <ul className="space-y-2 font-sans text-sm">
                {models20.map((m) => (
                  <li key={m.anchor}>
                    <a href={`#${m.anchor}`} className="motion-focus flex min-h-[44px] items-center justify-between gap-3 border-t border-slate-100 pt-2 font-semibold text-brand-petroleum hover:text-brand-orange">
                      <span>{m.name.replace('Oficina ', '')} · {m.people} personas · {fmtArea(m.areaM2)}{m.sanitary ? ' · con sanitario' : ''}</span>
                      <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div id="familia-40ft" className="card-industrial scroll-mt-28 !p-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-orange">Contenedor de 40 pies</p>
              <h3 className="mb-3 mt-2 !text-2xl text-brand-petroleum">Oficina ejecutiva u operativa</h3>
              <p className="mb-5 font-sans text-sm leading-relaxed text-slate-700">
                Más superficie para equipos administrativos, coordinación, operación temporal o ampliación de planta. {catalogMeasures['40 FT'].length} de largo × {catalogMeasures['40 FT'].width} de ancho.
              </p>
              <ul className="space-y-2 font-sans text-sm">
                {models40.map((m) => (
                  <li key={m.anchor}>
                    <a href={`#${m.anchor}`} className="motion-focus flex min-h-[44px] items-center justify-between gap-3 border-t border-slate-100 pt-2 font-semibold text-brand-petroleum hover:text-brand-orange">
                      <span>{m.name.replace('Oficina ', '')} · {m.people} personas{m.sanitary ? ' · con sanitario' : ''}</span>
                      <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div id="familia-multicontenedor" className="card-industrial scroll-mt-28 !p-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-orange">A medida</p>
              <h3 className="mb-3 mt-2 !text-2xl text-brand-petroleum">Configuraciones multi-contenedor</h3>
              <p className="mb-5 font-sans text-sm leading-relaxed text-slate-700">
                Para plantas libres, oficinas corporativas temporales, showrooms, centros de atención, salas de capacitación y edificios modulares de mayor escala. Se diseñan por proyecto y no forman parte de los seis modelos estándar.
              </p>
              <Link to="/proyectos-realizados-contenedores-modulares/" className="motion-focus inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-semibold text-brand-petroleum underline decoration-brand-orange decoration-2 underline-offset-4 hover:text-brand-orange">
                Conocer proyectos de oficinas y espacios modulares realizados <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ¿PARA QUÉ OPERACIÓN? */}
      <section aria-labelledby="operacion-title" className="container mx-auto px-6 py-16 md:py-24 lg:px-12">
        <div className="mb-8 max-w-3xl">
          <span className="section-subtitle">Orientación</span>
          <h2 id="operacion-title" className="section-title">¿Para qué situación necesitas la oficina?</h2>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {needOptions.map((n) => {
            const cls = 'motion-focus group flex h-full min-h-[44px] flex-col justify-between gap-2 rounded-sm border border-slate-200 bg-white p-4 transition-[border-color,transform] duration-[240ms] hover:-translate-y-0.5 hover:border-brand-orange';
            const body = (
              <>
                <span className="font-sans text-sm font-bold leading-snug text-brand-petroleum">{n.label}</span>
                <span className="inline-flex items-center gap-1.5 font-sans text-xs text-slate-600">
                  {n.hint}
                  <ArrowRight className="h-3.5 w-3.5 text-brand-orange transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </>
            );
            return (
              <li key={n.label}>
                {n.href.startsWith('#') ? <a href={n.href} className={cls}>{body}</a> : <Link to={n.href} className={cls}>{body}</Link>}
              </li>
            );
          })}
        </ul>
      </section>

      {/* 5. COMPARATIVO */}
      <section id="comparativo" aria-labelledby="comparativo-title" className="scroll-mt-28 border-y border-brand-gray bg-white py-16 md:py-24">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="mb-8 max-w-3xl">
            <span className="section-subtitle">Comparativo rápido</span>
            <h2 id="comparativo-title" className="section-title">Compara modelos, capacidad y precio de catálogo</h2>
            <p className="font-sans text-base leading-relaxed text-slate-600">{OFFICE_PRICE_NOTE}</p>
          </div>
          <div className="relative overflow-x-auto rounded-sm border border-slate-200" role="region" aria-labelledby="comparativo-title" tabIndex={0}>
            <table className="w-full min-w-[56rem] border-collapse text-left font-sans text-sm">
              <caption className="sr-only">Comparativo de los seis modelos de oficina modular del catálogo de Creativos Espacios</caption>
              <thead className="bg-brand-petroleum text-white">
                <tr>
                  {['Modelo', 'Tamaño', 'Personas', 'Superficie', 'Sanitario', 'Minisplit', 'Contactos', 'Luminarias', 'Precio de catálogo', 'Ficha'].map((h, i) => (
                    <th key={h} scope="col" className={`px-4 py-3 text-[11px] font-bold uppercase tracking-[0.12em] ${i === 0 ? 'sticky left-0 z-10 bg-brand-petroleum' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {officeModels.map((m, i) => (
                  <tr key={m.anchor} className={i % 2 ? 'bg-slate-50' : 'bg-white'}>
                    <th scope="row" className={`sticky left-0 z-10 px-4 py-3 font-semibold text-brand-petroleum ${i % 2 ? 'bg-slate-50' : 'bg-white'}`}>{m.name.replace('Oficina ', '')}</th>
                    <td className="px-4 py-3">{m.size}</td>
                    <td className="px-4 py-3 tabular-nums">{m.people}</td>
                    <td className="px-4 py-3 tabular-nums">{fmtArea(m.areaM2)}</td>
                    <td className="px-4 py-3">{m.sanitary?.replace(/^(Sanitario|Instalación) de /, '').split(' con ')[0] ?? 'No'}</td>
                    <td className="px-4 py-3">{m.climateShort}</td>
                    <td className="px-4 py-3 tabular-nums">{m.outletsCount}</td>
                    <td className="px-4 py-3 tabular-nums">{m.lightsCount}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold tabular-nums text-brand-petroleum">{m.priceLabel}</td>
                    <td className="px-4 py-3">
                      <a href={`#${m.anchor}`} className="motion-focus inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-brand-orange hover:underline">
                        Ver ficha<span className="sr-only"> de {m.name}</span> <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 font-sans text-xs text-slate-500 md:hidden">Desliza la tabla horizontalmente para ver todas las columnas.</p>
        </div>
      </section>

      {/* 6. FICHAS */}
      <section aria-labelledby="fichas-title" className="container mx-auto px-6 pt-16 md:pt-24 lg:px-12">
        <div className="max-w-3xl">
          <span className="section-subtitle">Fichas de modelos</span>
          <h2 id="fichas-title" className="section-title">Conoce el equipamiento de cada oficina</h2>
          <p className="font-sans text-lg leading-relaxed text-brand-graphite">
            Cada ficha muestra la distribución en sketch, la planta con fachadas y medidas, y las características del catálogo en texto. Toca una imagen para ampliarla.
          </p>
        </div>
        <div className="mt-6">
          {officeModels.map((m) => (
            <ModelSheet key={m.anchor} model={m} onOpen={openModel} />
          ))}
        </div>
      </section>

      {/* 7. 20 FT o 40 FT */}
      <section aria-labelledby="tamanos-title" className="border-y border-brand-gray bg-brand-gray/10 py-16 md:py-24">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="mb-8 max-w-3xl">
            <span className="section-subtitle">Cómo elegir</span>
            <h2 id="tamanos-title" className="section-title">¿20 FT o 40 FT?</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {[
              {
                t: 'Oficina de 20 FT',
                d: `${catalogMeasures['20 FT'].length} × ${catalogMeasures['20 FT'].width}`,
                items: [
                  `Superficie: ${formatRange(models20.map(model => model.areaM2), area => area.toFixed(2))} m².`,
                  'Adecuada para equipos pequeños, supervisión o administración compacta.',
                  `Capacidad: ${formatRange(models20.map(model => model.people))} personas.`,
                  'Consulta las fichas para elegir una opción con sanitario.',
                ],
                href: '#familia-20ft',
              },
              {
                t: 'Oficina de 40 FT',
                d: `${catalogMeasures['40 FT'].length} × ${catalogMeasures['40 FT'].width}`,
                items: [
                  `Superficie: ${formatRange(models40.map(model => model.areaM2), area => area.toFixed(2))} m².`,
                  `Capacidad: ${formatRange(models40.map(model => model.people))} personas.`,
                  'Escritorios flotantes, barra de consumo y mayor capacidad eléctrica según modelo.',
                  'Opciones con sanitario y protecciones de herrería.',
                ],
                href: '#familia-40ft',
              },
            ].map((c) => (
              <div key={c.t} className="card-industrial !p-7">
                <h3 className="!text-2xl text-brand-petroleum">{c.t}</h3>
                <p className="mb-4 mt-1 font-sans text-sm text-slate-500">{c.d}</p>
                <ul className="space-y-2 font-sans text-sm text-slate-700">
                  {c.items.map((x) => (
                    <li key={x} className="flex gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
                <a href={c.href} className="motion-focus mt-5 inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-semibold text-brand-orange hover:underline">
                  Ver modelos <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. VENTA VS RENTA */}
      <section aria-labelledby="venta-renta-title" className="container mx-auto px-6 py-16 md:py-24 lg:px-12">
        <div className="mb-8 max-w-3xl">
          <span className="section-subtitle">Esquema</span>
          <h2 id="venta-renta-title" className="section-title">¿Venta o renta? Qué conviene a tu proyecto</h2>
        </div>
        <div className="overflow-x-auto rounded-sm border border-slate-200" role="region" aria-labelledby="venta-renta-title" tabIndex={0}>
          <table className="w-full min-w-[40rem] border-collapse text-left font-sans text-sm">
            <thead className="bg-brand-petroleum text-white">
              <tr>
                <th scope="col" className="px-4 py-3 text-[11px] font-bold uppercase tracking-[0.12em]">Característica</th>
                <th scope="col" className="px-4 py-3 text-[11px] font-bold uppercase tracking-[0.12em]">Renta de oficinas móviles</th>
                <th scope="col" className="px-4 py-3 text-[11px] font-bold uppercase tracking-[0.12em]">Venta de oficinas a la medida</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Horizonte de uso', 'Proyectos temporales', 'Proyectos permanentes o activos reubicables'],
                ['Disponibilidad', 'Sujeta a inventario de modelos estándar', 'Fabricación según alcance'],
                ['Personalización', 'Distribuciones funcionales disponibles', 'Diseño y acabados a medida'],
                ['Transporte y maniobra', 'Se cotizan según ubicación y acceso', 'Se cotizan según ubicación y acceso'],
                ['Enfoque', 'Espacio de trabajo por el tiempo del proyecto', 'Activo reubicable para varios proyectos'],
              ].map(([k, a, b], i) => (
                <tr key={k} className={i % 2 ? 'bg-slate-50' : 'bg-white'}>
                  <th scope="row" className="px-4 py-3 font-semibold text-brand-petroleum">{k}</th>
                  <td className="px-4 py-3">{a}</td>
                  <td className="px-4 py-3">{b}</td>
                </tr>
              ))}
              <tr className="bg-white">
                <th scope="row" className="px-4 py-3 font-semibold text-brand-petroleum">Siguiente paso</th>
                <td className="px-4 py-3">
                  <a href={getWhatsAppUrl('Hola, quiero consultar la disponibilidad de oficinas modulares en renta.')} target="_blank" rel="noopener noreferrer" className="motion-focus inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-brand-orange hover:underline">
                    Consultar disponibilidad <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </td>
                <td className="px-4 py-3">
                  <a href={getWhatsAppUrl('Hola, quiero cotizar una oficina modular a medida (venta).')} target="_blank" rel="noopener noreferrer" className="motion-focus inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-brand-orange hover:underline">
                    Cotizar proyecto a medida <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 font-sans text-sm text-slate-600">
          ¿Solo necesitas el contenedor base para tu propio proyecto?{' '}
          <Link to="/soluciones/venta-renta/" className="font-semibold text-brand-petroleum underline decoration-brand-orange decoration-2 underline-offset-4 hover:text-brand-orange">
            Revisa la venta y renta de contenedores de 20 y 40 pies
          </Link>
          .
        </p>
      </section>

      {/* 9. INGENIERÍA Y EQUIPAMIENTO */}
      <section aria-labelledby="ingenieria-title" className="border-y border-brand-gray bg-white py-16 md:py-24">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="mb-10 max-w-3xl">
            <span className="section-subtitle">Ingeniería y equipamiento</span>
            <h2 id="ingenieria-title" className="section-title">Cómo se construye una oficina en contenedor</h2>
            <p className="font-sans text-lg leading-relaxed text-brand-graphite">
              El equipamiento cambia por modelo; la ficha de cada oficina indica qué incluye.
            </p>
          </div>
          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {engineeringBlocks.map((b) => (
              <li key={b.title} className="border-l-2 border-brand-orange pl-4">
                <h3 className="mb-2 !font-sans !text-sm !font-bold uppercase tracking-[0.12em] text-brand-petroleum">{b.title}</h3>
                <p className="font-sans text-sm leading-relaxed text-slate-600">{b.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { file: 'oficinas-anatomia-sellado-soldadura-aislamiento', alt: 'Detalles de instalación eléctrica con minisplit, sellado de juntas y soldadura de una oficina en contenedor.', cap: 'Instalación eléctrica, sellado y soldadura.' },
              { file: 'oficinas-componentes-pintura-ventilacion-accesos', alt: 'Despiece de una oficina de 20 pies con pintura anticorrosiva, ventilación, accesos, barra, ventanas aseguradas y piso de SPC.', cap: 'Componentes de una oficina de 20 FT.' },
              { file: 'oficinas-texturas-muros-ventanas-piso-spc', alt: 'Acabados de muro mate, ventanas con iluminación natural y piso de SPC para tráfico intenso.', cap: 'Muros, ventanas y piso de SPC.' },
            ].map((x) => {
              const image: CatalogImage = {
                src: `/images/oficinas-modulares/${x.file}-1600.webp`,
                full: `/images/oficinas-modulares/${x.file}.webp`,
                width: 1600,
                height: 900,
                alt: x.alt,
              };
              return <ZoomFigure key={x.file} image={image} caption={x.cap} label={`Ampliar imagen: ${x.cap}`} onOpen={() => openSingle(image, x.cap)} />;
            })}
          </div>
        </div>
      </section>

      {/* 10. CONDICIONES Y ENTREGA */}
      <section aria-labelledby="instalar-title" className="container mx-auto px-6 py-16 md:py-24 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <span className="section-subtitle">Antes de instalar</span>
            <h2 id="instalar-title" className="section-title">Condiciones para recibir tu oficina</h2>
            <ul className="space-y-3 font-sans text-base text-slate-700">
              {installConditions.map((c) => (
                <li key={c} className="flex gap-3">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className="section-subtitle">Entrega y maniobra</span>
            <h2 className="section-title">Tres pasos para poner la oficina en sitio</h2>
            <ol className="space-y-6">
              {deliverySteps.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[3rem_1fr] gap-4">
                  <span className="font-serif text-4xl leading-none text-brand-orange/40" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="mb-1 !font-sans !text-base !font-bold text-brand-petroleum">
                      <span className="sr-only">Paso {i + 1}: </span>
                      {s.title}
                    </h3>
                    <p className="font-sans text-sm leading-relaxed text-slate-600">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 11. INDUSTRIAS */}
      <section aria-labelledby="industrias-title" className="border-y border-brand-gray bg-brand-gray/10 py-16 md:py-24">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="mb-8 max-w-3xl">
            <span className="section-subtitle">Por industria</span>
            <h2 id="industrias-title" className="section-title">Soluciones por tipo de operación</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { t: 'Construcción e infraestructura', d: 'Residencia de obra, supervisión y espacios reubicables que pueden trasladarse al siguiente frente de trabajo.', href: '#oficina-20ft-tipo-01', l: 'Ver oficina para supervisión', photo: projectPhoto('oficina-contenedor-40-hc-ventanas-proyectables-exterior'), cap: 'Oficina de 40 pies maniobrada con grúa.' },
              { t: 'Corporativo e industria', d: 'Continuidad operativa durante remodelaciones, mudanzas de planta o picos de contratación, en estacionamientos o patios industriales.', href: '#familia-40ft', l: 'Ver oficinas de 40 FT', photo: projectPhoto('oficinas-40-dc-proveedor-gas-natural-exterior'), cap: 'Oficinas para un proveedor de gas natural industrial.' },
              { t: 'Desarrollos inmobiliarios', d: 'Salas de venta y showrooms modulares con la configuración y los acabados que defina cada proyecto.', href: '#familia-multicontenedor', l: 'Ver configuraciones a medida', photo: projectPhoto('makerspace-santa-cruz-meyehualco-edificio-terminado'), cap: 'Edificio modular de tres niveles, MakerSpace.' },
            ].map((c) => (
              <div key={c.t} className="card-industrial flex flex-col overflow-hidden !p-0">
                <figure className="m-0">
                  <img
                    src={c.photo.src}
                    alt={c.photo.alt}
                    width={c.photo.width}
                    height={c.photo.height}
                    loading="lazy"
                    decoding="async"
                    className="block aspect-[4/3] w-full object-cover"
                  />
                  <figcaption className="sr-only">{c.cap}</figcaption>
                </figure>
                <div className="flex flex-1 flex-col p-7">
                  <h3 className="mb-3 !text-2xl text-brand-petroleum">{c.t}</h3>
                  <p className="font-sans text-sm leading-relaxed text-slate-700">{c.d}</p>
                  <a href={c.href} className="motion-focus mt-auto inline-flex min-h-[44px] items-center gap-2 pt-5 font-sans text-sm font-semibold text-brand-orange hover:underline">
                    {c.l} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 font-sans text-sm text-slate-600">
            ¿Buscas una oficina para supervisar obra en la Ciudad de México?{' '}
            <Link to="/oficina-para-supervision-de-obra-cdmx/" className="font-semibold text-brand-petroleum underline decoration-brand-orange decoration-2 underline-offset-4 hover:text-brand-orange">
              Oficina para supervisión de obra en CDMX
            </Link>{' '}
            ·{' '}
            <Link to="/oficinas-moviles-cdmx/" className="font-semibold text-brand-petroleum underline decoration-brand-orange decoration-2 underline-offset-4 hover:text-brand-orange">
              Oficinas móviles en CDMX
            </Link>
          </p>
        </div>
      </section>

      {/* 12. EVIDENCIA */}
      <ProjectsBridge
        to="/proyectos-realizados-contenedores-modulares/#oficinas"
        title="¿Tu necesidad se parece a uno de estos proyectos?"
        text="Revisa cómo Creativos Espacios ha resuelto espacios de trabajo, módulos técnicos y configuraciones especiales."
        linkLabel="Revisar proyectos realizados"
      />

      {/* 13. FAQ (visible sin JavaScript: <details>) */}
      <section aria-labelledby="faq-title" className="container mx-auto px-6 py-16 md:py-24 lg:px-12">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <span className="section-subtitle">Preguntas frecuentes</span>
          <h2 id="faq-title" className="section-title">Dudas sobre oficinas modulares</h2>
        </div>
        <div className="mx-auto max-w-4xl border-t border-brand-gray">
          {officeFaq.map((f) => (
            <details key={f.question} className="ce-faq group border-b border-brand-gray">
              <summary className="motion-focus flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-5 font-serif text-lg text-brand-petroleum md:text-xl [&::-webkit-details-marker]:hidden">
                <span>{f.question}</span>
                <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-gray/40 text-lg text-brand-orange transition-transform duration-[240ms] group-open:rotate-45">+</span>
              </summary>
              <p className="pb-6 pr-10 font-sans text-base leading-relaxed text-brand-graphite">{f.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 14. CTA FINAL */}
      <section aria-labelledby="cta-title" className="bg-brand-petroleum py-16 text-white md:py-24">
        <div className="container mx-auto px-6 text-center lg:px-12">
          <h2 id="cta-title" className="mx-auto mb-5 max-w-3xl !text-3xl leading-tight md:!text-4xl lg:!text-5xl">
            Cuéntanos dónde necesitas instalar la oficina y qué operación debe soportar.
          </h2>
          <p className="mx-auto mb-10 max-w-2xl font-sans text-lg leading-relaxed text-white/80">
            Te ayudaremos a comparar el modelo, el equipamiento y las condiciones de instalación.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a href={quoteUrl()} target="_blank" rel="noopener noreferrer" className="btn-primary motion-focus inline-flex items-center gap-3">
              Solicitar cotización de oficina modular <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link to="/contacto/" className="motion-focus inline-flex min-h-[44px] items-center rounded-sm border border-white/30 px-8 py-4 text-sm font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-white/10">
              Ir a contacto
            </Link>
          </div>
        </div>
      </section>

      {lightbox && <Lightbox state={lightbox} onClose={closeLightbox} onIndex={(i) => setLightbox({ ...lightbox, index: i })} />}
    </div>
  );
};

export default Oficinas;
