import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { OfficeComparisonTable } from '../components/oficinas/OfficeComparisonTable';
import { OfficeConfigurationGuide } from '../components/oficinas/OfficeConfigurationGuide';
import { getWhatsAppUrl } from '../config/contact';
import { allCases, imageSrc } from '../data/proyectosRealizados';
import { getCanonicalPath, getCanonicalUrl, getWebPageId, WEBSITE_ID } from '../lib/canonical';
import { OFFICE_SERVICE_ID, officeServiceSchema } from '../lib/officeCatalog.mjs';
import { SemanticSelectors } from '../semantic/selectors';

const title = 'Oficinas Móviles en CDMX | Renta y Venta en Contenedores';
const description = 'Renta y venta de oficinas móviles en CDMX basadas en contenedores marítimos de 20 y 40 pies. Soluciones para obra, patios logísticos, industria y proyectos temporales.';
const socialDescription = 'Oficinas móviles para obra, industria, patios logísticos y proyectos temporales. Venta y renta de unidades de 20 y 40 pies.';

const officeService = SemanticSelectors.getServiceById(OFFICE_SERVICE_ID)!;
const officeCoverage = SemanticSelectors.getCoverageForService(OFFICE_SERVICE_ID);
const officeModels = SemanticSelectors.getOfficeModelsForService(OFFICE_SERVICE_ID);
const localPath = SemanticSelectors.getIntentById('intent:need-mobile-office')?.canonicalPath ?? officeService.localIntentPath!;
const catalogPath = getCanonicalPath(officeService.canonicalPath);
const supervisionPath = getCanonicalPath(SemanticSelectors.getUseCaseById('usecase:site-supervision')!.canonicalPath!);
const corporatePath = getCanonicalPath(SemanticSelectors.getIntentById('intent:corporate-office-custom')!.canonicalPath!);
const projectsPath = '/proyectos-realizados-contenedores-modulares/#oficinas';
const geoTopics = ['rent', 'condition', 'insulation', 'delivery', 'site', 'multiple', 'price', 'adaptation'] as const;
type AnswerTopic = (typeof geoTopics)[number];

const regionalFaq = SemanticSelectors.getFaqByCategory('oficina-movil-geo');
const geoAnswers = new Map(geoTopics.map(topic => [
  topic,
  regionalFaq.find(faq => faq.id === `faq:oficina-cdmx-${topic}`)!,
] as const));
const faqs = SemanticSelectors.getFaqByCategory('oficina-movil');

const projectImages = allCases.flatMap(item => item.images);
const hero = projectImages.find(image => image.file === 'oficina-contenedor-20-dc-azul-exterior')!;
const evidence = projectImages.find(image => image.file === 'oficina-contenedor-40-hc-ventanas-proyectables-exterior')!;
const heroSrc = imageSrc(hero.file);
const baseLocation = SemanticSelectors.getOrganizationLocation()?.name;

const rentUrl = getWhatsAppUrl('Hola, quiero consultar la renta de una oficina móvil. ¿Qué información necesitan para revisar el modelo, el plazo y la entrega?');
const saleUrl = getWhatsAppUrl('Hola, quiero cotizar la compra de una oficina móvil. ¿Qué información necesitan para evaluar el sitio y el acondicionamiento?');
const quoteUrl = getWhatsAppUrl('Hola, quiero cotizar una oficina móvil. Puedo compartir la ubicación, el uso, el número de personas y la duración del proyecto.');
const logisticsUrl = getWhatsAppUrl('Hola, quiero revisar el acceso para entregar una oficina móvil. Puedo compartir la ubicación y fotografías del sitio.');

const pageUrl = getCanonicalUrl(localPath);
const serviceSchema = officeServiceSchema(officeService, officeCoverage);
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': getWebPageId(localPath),
      url: pageUrl,
      name: title,
      description,
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': serviceSchema['@id'] },
      primaryImageOfPage: getCanonicalUrl(heroSrc),
    },
    serviceSchema,
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: getCanonicalUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Oficinas móviles en CDMX', item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: [...geoAnswers.values(), ...faqs].map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    },
  ],
};

const applications = [
  ['Residencia y supervisión', 'Control de obra, coordinación de contratistas y seguimiento administrativo en sitio.'],
  ['Patios logísticos', 'Puntos de control para personal que coordina entradas, salidas y operación del patio.'],
  ['Oficinas temporales', 'Espacio de trabajo durante una mudanza o remodelación de planta.'],
  ['Equipos remotos', 'Puntos de operación donde la viabilidad depende del acceso y los servicios del predio.'],
  ['Ampliaciones', 'Capacidad administrativa adicional durante un pico de contratación.'],
  ['Atención provisional', 'Espacios para recepción, reuniones o seguimiento durante una operación temporal.'],
];

const siteChecklist = [
  ['Acceso y giro', 'Ancho libre de la calle y del portón, radios de giro y obstáculos de entrada.'],
  ['Vehículo y posicionamiento', 'Longitud del transporte y espacio disponible para alinearlo y colocar la unidad.'],
  ['Altura libre', 'Cables, árboles, puentes y otros obstáculos en la ruta y la entrada.'],
  ['Área de descarga', 'Superficie de apoyo, nivelación, compactación y puntos previstos de descarga.'],
  ['Equipo de izaje', 'Acceso y superficie de apoyo para el equipo de maniobra y sus estabilizadores.'],
  ['Tránsito y horarios', 'Restricciones de circulación de vehículos pesados y horarios aplicables al sitio.'],
  ['Acceso limitado', 'Revisar si una configuración modular alternativa cabe en la ruta y puede instalarse en el proyecto.'],
];

const tableSizes = (['20 FT', '40 FT'] as const).map(size => {
  const group = officeModels.filter(model => model.size === size);
  return {
    area: [...new Set(group.map(model => model.areaM2))].sort((a, b) => a - b).map(area => area.toFixed(2)).join(' y ') + ' m²',
    people: [...new Set(group.map(model => model.people))].sort((a, b) => a - b).join(' y ') + ' personas',
    sanitary: `${group.filter(model => model.sanitary).length} de ${group.length} modelos`,
    climate: [...new Set(group.map(model => model.climate))].join(' · '),
  };
});
const [compact, larger] = tableSizes;

function Answer({ topic }: { topic: AnswerTopic }) {
  const entry = geoAnswers.get(topic)!;
  return (
    <>
      <h2 className="section-title mb-4 max-w-4xl">{entry.question}</h2>
      <p className="max-w-3xl leading-relaxed text-slate-700">{entry.answer}</p>
    </>
  );
}

const section = 'scroll-mt-28 py-14 md:py-20';
const container = 'container mx-auto px-6 lg:px-12';
const textLink = 'motion-focus inline-flex min-h-11 items-center gap-2 font-bold text-brand-petroleum underline decoration-brand-orange decoration-2 underline-offset-4';
const whatsappProps = { target: '_blank', rel: 'noopener noreferrer' };

export default function OficinasMovilesCDMX() {
  const reducedMotion = useReducedMotion();

  return (
    <div className="bg-brand-white">
      <SEO title={title} fullTitle={title} description={description} ogTitle={title} ogDescription={socialDescription} ogImage={heroSrc} jsonLd={jsonLd} />

      <header className="bg-brand-petroleum text-white">
        <div className={`${container} grid items-center gap-10 py-12 md:py-16 lg:grid-cols-2 lg:gap-12`}>
          <div>
            <h1 className="mb-6 !text-4xl leading-[1.08] text-white sm:!text-5xl xl:!text-6xl">
              Oficinas móviles en CDMX: venta y renta para obra e industria
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-white/85">
              Creativos Espacios diseña, adapta, vende y renta oficinas móviles en contenedores marítimos para obra, industria, patios logísticos y proyectos temporales en Ciudad de México.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a {...whatsappProps} href={rentUrl} className="btn-primary text-brand-petroleum hover:text-white">Consultar renta</a>
              <a {...whatsappProps} href={saleUrl} className="btn-brand inline-flex items-center border border-white/45 text-white hover:bg-white/10">Cotizar compra</a>
            </div>
          </div>
          <motion.figure
            className="min-w-0"
            initial={reducedMotion ? false : { y: 4 }}
            animate={{ y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.4 }}
          >
            <img
              src={heroSrc}
              srcSet={`/images/oficinas-modulares/oficina-cdmx-exterior-480.webp 480w, ${heroSrc} 800w`}
              sizes="(min-width: 1280px) 590px, (min-width: 1024px) 43vw, calc(100vw - 3rem)"
              width={hero.width}
              height={hero.height}
              alt={hero.alt}
              loading="eager"
              decoding="async"
              {...({ fetchpriority: 'high' } as Record<string, string>)}
              className="aspect-[800/553] w-full rounded-sm object-cover"
            />
            <figcaption className="mt-2 text-sm text-white/75">Oficina de 20 pies de un proyecto realizado por Creativos Espacios.</figcaption>
          </motion.figure>
        </div>
      </header>

      <nav aria-label="En esta página" className="border-b border-slate-200">
        <div className={`${container} flex flex-wrap gap-x-6 gap-y-1 py-3 text-sm font-semibold text-brand-petroleum`}>
          {[['#modalidades', 'Renta y venta'], ['#tamanos', '20 y 40 pies'], ['#orientador', 'Orientador'], ['#maniobras', 'Entrega y maniobras'], ['#inversion', 'Cotización']].map(([href, label]) => (
            <a key={href} href={href} className="motion-focus flex min-h-11 items-center underline decoration-brand-orange underline-offset-4">{label}</a>
          ))}
        </div>
      </nav>

      <section id="modalidades" className={section}>
        <div className={container}>
          <Answer topic="rent" />
          <OfficeComparisonTable
            caption="Comparativo de modalidades para oficinas móviles"
            columns={['Criterio', 'Renta', 'Venta']}
            rows={[
              ['Horizonte de uso', 'Proyectos temporales o con duración definida.', 'Uso recurrente o adquisición de un activo reubicable.'],
              ['Configuración', 'Revisar si hay una distribución apta para el plazo y uso.', 'Definir modelo y acondicionamiento según el proyecto.'],
              ['Logística', 'Acordar entrega, maniobra y retiro.', 'Acordar entrega, posicionamiento y alcance final.'],
              ['Contacto', <a {...whatsappProps} href={rentUrl} className={textLink}>Consultar disponibilidad de renta</a>, <a {...whatsappProps} href={saleUrl} className={textLink}>Cotizar compra</a>],
            ]}
          />
          <p className="mt-4 max-w-3xl text-slate-700">Si el espacio necesita varios módulos, acabados corporativos o una distribución especial, evalúa un proyecto a medida.</p>
          <Link to={corporatePath} className={textLink}>Explorar proyectos corporativos y soluciones modulares a medida <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link>
        </div>
      </section>

      <section id="tamanos" className={`${section} border-t border-slate-200`}>
        <div className={container}>
          <h2 className="section-title mb-4">Oficinas administrativas reubicables de 20 y 40 pies</h2>
          <p className="max-w-3xl text-slate-700">Compara el número de personas, privacidad, escritorios, sanitario, climatización e instalación eléctrica. La superficie disponible y el acceso del sitio también influyen en la elección.</p>
          <OfficeComparisonTable
            caption="Capacidades y superficies documentadas de oficinas de 20 y 40 pies"
            columns={['Criterio', '20 pies', '40 pies']}
            rows={[
              ['Uso habitual', 'Supervisión, control o un equipo compacto.', 'Administración, coordinación o equipos más grandes.'],
              ['Superficie de catálogo', compact.area, larger.area],
              ['Capacidad de catálogo', compact.people, larger.people],
              ['Sanitario documentado', compact.sanitary, larger.sanitary],
              ['Climatización documentada', compact.climate, larger.climate],
            ]}
          />
          <div className="mt-7 max-w-3xl">
            <h3 className="mb-3 text-brand-petroleum">Casetas de oficina con baño y aire acondicionado</h3>
            <p className="text-slate-700">Hay modelos con sanitario o instalación de WC y lavabo, además de minisplit. Revisa en cada ficha el equipamiento y confirma las conexiones de agua, drenaje y electricidad que requiere el sitio.</p>
            <Link to={catalogPath} className={`${textLink} mt-3`}>Ver modelos, planos, características y precios de oficinas modulares <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <OfficeConfigurationGuide models={officeModels} />

      <section id="usos" className={section}>
        <div className={container}>
          <h2 className="section-title mb-4">Oficinas móviles para obra y construcción en CDMX</h2>
          <p className="max-w-3xl text-slate-700">Organiza reuniones, documentación y supervisión cerca del frente de trabajo. Si la operación cambia de sitio, Creativos Espacios puede evaluar el traslado y las condiciones de la nueva ubicación.</p>
          <Link to={supervisionPath} className={`${textLink} mt-3`}>Ver solución para supervisión de obra <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link>
          <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {applications.map(([name, detail]) => (
              <li key={name} className="rounded-sm border border-slate-200 bg-slate-50 p-5">
                <h3 className="mb-2 !text-xl text-brand-petroleum">{name}</h3>
                <p className="text-sm leading-relaxed text-slate-700">{detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${section} border-y border-slate-200 bg-slate-50`}>
        <div className={`${container} space-y-10`}>
          <div><Answer topic="condition" /></div>
          <div><Answer topic="insulation" /></div>
        </div>
      </section>

      <section id="alternativas" className={section}>
        <div className={container}>
          <h2 className="section-title mb-4">Oficina en contenedor, caseta prefabricada o remolque</h2>
          <p className="max-w-3xl text-slate-700">Pide esta información a cada proveedor. Los cerramientos, el confort y las condiciones de instalación se comparan por modelo y por sitio.</p>
          <OfficeComparisonTable
            caption="Qué verificar antes de elegir entre una oficina en contenedor, una caseta prefabricada y un remolque"
            columns={['Criterio', 'Contenedor marítimo', 'Caseta prefabricada', 'Remolque de oficina']}
            rows={[
              ['Cerramientos y seguridad', 'Revisar puertas, ventanas, cerraduras y refuerzos por modelo.', 'Pedir especificaciones de cerramientos, accesos y anclajes.', 'Revisar cerraduras, ventanas y accesos al estacionarlo.'],
              ['Huella y crecimiento', 'Medir superficie de apoyo y revisar la viabilidad de añadir módulos.', 'Confirmar superficie de montaje y opciones de ampliación.', 'Medir la huella estacionada, el acceso y la zona de enganche.'],
              ['Mantenimiento', 'Consultar revisión de sellos, acabados e instalaciones.', 'Solicitar el plan de mantenimiento de uniones e instalaciones.', 'Pedir el plan de mantenimiento de la unidad y su tren rodante.'],
              ['Aislamiento y confort', 'Confirmar aislamiento, ventilación y climatización según ficha.', 'Pedir la ficha de aislamiento y ventilación de la configuración.', 'Revisar aislamiento, ventilación y condiciones de confort en el sitio.'],
            ]}
          />
        </div>
      </section>

      <section id="maniobras" className={`${section} border-y border-slate-200 bg-slate-50`}>
        <div className={container}>
          <h2 className="section-title mb-4">Logística de entrega y maniobras en CDMX y Área Metropolitana</h2>
          <p className="max-w-3xl text-slate-700">Atendemos solicitudes en Ciudad de México y evaluamos entregas en la Zona Metropolitana del Valle de México según el modelo, el transporte, el acceso y la descarga.</p>
          <ul className="my-7 grid gap-3 sm:grid-cols-2">
            {siteChecklist.map(([name, detail]) => (
              <li key={name} className="flex min-w-0 gap-3 rounded-sm border border-slate-200 bg-white p-4">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" aria-hidden="true" />
                <div><strong className="text-brand-petroleum">{name}</strong><p className="mt-1 text-sm leading-relaxed text-slate-700">{detail}</p></div>
              </li>
            ))}
          </ul>
          <div className="rounded-sm border-l-4 border-brand-orange bg-white p-5">
            <p className="text-slate-700">¿Tienes dudas sobre el acceso? Envíanos la ubicación y fotografías del sitio para revisar la viabilidad de la maniobra.</p>
            <a {...whatsappProps} href={logisticsUrl} className={`${textLink} mt-2`}>Consultar acceso por WhatsApp <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></a>
          </div>
          <div className="mt-10 space-y-9">
            <div><Answer topic="delivery" /></div>
            <div><Answer topic="site" /></div>
          </div>
        </div>
      </section>

      <section id="proyectos" className={section}>
        <div className={`${container} grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)]`}>
          <div className="space-y-8">
            <div>
              <h2 className="section-title mb-4">Oficinas en contenedores ya realizadas</h2>
              <p className="max-w-3xl text-slate-700">Revisa los casos de Creativos Espacios para ver cómo cambian la distribución, el equipamiento y los accesos según el uso de cada oficina.</p>
              <Link to={projectsPath} className={`${textLink} mt-3`}>Ver oficinas y espacios modulares realizados por Creativos Espacios <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link>
            </div>
            <div><Answer topic="multiple" /></div>
            <p className="text-slate-700">Nuestro centro operativo está en {baseLocation}, Ciudad de México. <Link to="/contacto/" className={textLink}>Ver dirección y horario de atención</Link></p>
          </div>
          <figure className="min-w-0">
            <img src={imageSrc(evidence.file)} width={evidence.width} height={evidence.height} alt={evidence.alt} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-sm object-cover" />
            <figcaption className="mt-2 text-sm text-slate-600">Registro de una oficina de 40 pies en un patio de contenedores.</figcaption>
          </figure>
        </div>
      </section>

      <section id="inversion" className={`${section} border-y border-slate-200 bg-slate-50`}>
        <div className={container}>
          <Answer topic="price" />
          <ul className="my-6 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
            {['Tamaño, modelo y duración del proyecto.', 'Aislamiento, acabados e instalación eléctrica.', 'Sanitario, climatización, mobiliario y divisiones.', 'Distancia, acceso, transporte, descarga e instalación.'].map(factor => (
              <li key={factor} className="flex items-start gap-2"><Check className="h-5 w-5 shrink-0 text-brand-orange" aria-hidden="true" />{factor}</li>
            ))}
          </ul>
          <a {...whatsappProps} href={quoteUrl} className="btn-primary text-brand-petroleum hover:text-white">Solicitar cotización</a>
          <div className="mt-9"><Answer topic="adaptation" /></div>
        </div>
      </section>

      <section id="preguntas" className={section}>
        <div className={container}>
          <h2 className="section-title">Preguntas frecuentes sobre oficinas móviles</h2>
          <div className="max-w-3xl divide-y divide-slate-200 border-y border-slate-200" data-no-reveal>
            {faqs.map(faq => (
              <details key={faq.id} className="group">
                <summary className="motion-focus flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold text-brand-petroleum [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
                </summary>
                <p className="pb-5 leading-relaxed text-slate-700">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className={`${section} bg-brand-petroleum text-white`}>
        <div className={container}>
          <h2 className="mb-4 text-white">¿Dónde necesitas instalar tu oficina?</h2>
          <p className="mb-6 max-w-2xl text-white/85">Comparte la ubicación, cuántas personas trabajarán ahí, el uso del espacio y el tiempo que lo necesitas. Creativos Espacios revisará el modelo, el equipamiento y la entrega contigo.</p>
          <a {...whatsappProps} href={quoteUrl} className="btn-primary text-brand-petroleum hover:text-white">Cotizar una oficina móvil</a>
        </div>
      </section>
    </div>
  );
}
