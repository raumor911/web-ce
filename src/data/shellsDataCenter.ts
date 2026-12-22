import type { ShellsFormState } from '../lib/shellsForm.mjs';

/**
 * Contenido de /soluciones/data-center-shells/. Fuente: especificación v0.2 (2026-12-11).
 * Los valores técnicos viven en `matrixRows[].values`; el dato que no se tiene no se publica.
 * Mientras no haya ficha PDF aprobada se ofrece «Solicitar ficha técnica».
 */

export const SHELLS_PATH = '/soluciones/data-center-shells';
export const RENDER_CAPTION = 'Render conceptual. Equipos ilustrativos';

export type FormatId = '10ft' | '20ft';

export interface ShellImage {
  id: string;
  alt: string;
  /** Los renders con equipos llevan el pie obligatorio; el exterior no muestra equipos. */
  showsEquipment: boolean;
  kind: 'render' | 'esquema';
  src: string;
  srcSmall: string;
  width: number;
  height: number;
  smallWidth: number;
}

export const imageCaption = (image: ShellImage) => (image.showsEquipment ? RENDER_CAPTION : 'Render conceptual');

/** Renders generados (WebP optimizados, nombres y metadatos para SEO). Detalle en docs/shells-renders.md. */
const render = (slug: string, alt: string, showsEquipment: boolean, width = 1600, height = 728): ShellImage => ({
  id: slug, alt, showsEquipment, kind: 'render',
  src: `/images/shells/${slug}.webp`, srcSmall: `/images/shells/${slug}-800.webp`, width, height, smallWidth: 800,
});

/** Esquemas de línea (isométrico y planta) de la primera entrega. */
const sketch = (format: FormatId, key: string, alt: string): ShellImage => ({
  id: `${format}-${key}`, alt, showsEquipment: true, kind: 'esquema',
  src: `/images/shells/${format}-${key}-1467.webp`, srcSmall: `/images/shells/${format}-${key}-800.webp`, width: 1467, height: 667, smallWidth: 800,
});

export interface FormatGallery {
  featured: ShellImage;
  renders: ShellImage[];
  sketches: ShellImage[];
}

export const formatGallery: Record<FormatId, FormatGallery> = {
  '10ft': {
    featured: render('shell-data-center-10-pies-perspectiva-corte', 'Render conceptual en perspectiva aérea, con la cubierta retirada, de un shell de 10 pies: climatización en muros, gabinetes ilustrativos, extintor y puerta con barra antipánico.', true, 1536, 1024),
    renders: [
      render('shell-data-center-10-pies-exterior', 'Render conceptual del exterior de un shell metálico de 10 pies sobre base contenedor, con puertas de doble hoja y puerta de acceso lateral.', false),
      render('shell-data-center-10-pies-interior-climatizacion', 'Render conceptual del interior de un shell de 10 pies: unidad de climatización de pared, gabinetes ilustrativos, luminaria y puerta con barra antipánico.', true),
      render('shell-data-center-10-pies-vista-aerea-interior', 'Render conceptual en vista cenital, con la cubierta retirada, de un shell de 10 pies: gabinetes ilustrativos, luminarias, extintor y puerta de salida.', true),
    ],
    sketches: [
      sketch('10ft', 'isometrico', 'Esquema isométrico del shell de 10 ft con el espacio interior visible: gabinetes, una unidad de climatización y un extintor, ilustrativos.'),
      sketch('10ft', 'planta', 'Planta del shell de 10 ft sin cotas, con la distribución ilustrativa de equipos.'),
    ],
  },
  '20ft': {
    featured: render('shell-data-center-20-pies-vista-aerea-interior', 'Render conceptual en vista aérea de un shell de 20 pies con la cubierta retirada: dos filas de gabinetes ilustrativos, pasillo central y luminarias.', true),
    renders: [
      render('shell-data-center-20-pies-isometrico-corte', 'Render conceptual isométrico con corte de un shell de 20 pies: dos filas de gabinetes ilustrativos, unidades de climatización, luminarias y extintor.', true),
      render('shell-data-center-20-pies-interior-gabinetes', 'Render conceptual del interior de un shell de 20 pies: unidad de climatización de pared, hilera de gabinetes ilustrativos y luminaria lineal.', true),
      render('shell-data-center-20-pies-pasillo-gabinetes', 'Render conceptual del pasillo central de un shell de 20 pies, con gabinetes ilustrativos a ambos lados, luminaria y unidades de climatización.', true),
    ],
    sketches: [
      sketch('20ft', 'isometrico', 'Esquema isométrico del shell de 20 ft con el espacio interior visible: dos filas de gabinetes, unidades de climatización y un extintor, ilustrativos.'),
      sketch('20ft', 'planta', 'Planta del shell de 20 ft sin cotas, con dos filas ilustrativas de gabinetes y un pasillo central.'),
    ],
  },
};

export const galleryImages = (format: FormatId): ShellImage[] => {
  const g = formatGallery[format];
  return [g.featured, ...g.renders, ...g.sketches];
};

export const heroImage: ShellImage = formatGallery['20ft'].renders[0];

export interface MatrixRow {
  id: string;
  /** Grupo de la ficha al que pertenece el dato. */
  group: string;
  attribute: string;
  values: Record<FormatId, string>;
}

/** Solo se publican datos entregados por Ingeniería; lo que no se tiene no aparece en la tabla. */
export const matrixRows: MatrixRow[] = [
  { id: 'dim-exteriores', group: 'Dimensiones y accesos', attribute: 'Dimensiones exteriores', values: { '10ft': 'Largo: 3029 mm. Ancho: 2438 mm. Alto: 2591 mm', '20ft': 'Largo: 6058 mm. Ancho: 2438 mm. Alto: 2591 mm' } },
  { id: 'dim-interiores', group: 'Dimensiones y accesos', attribute: 'Dimensiones interiores', values: { '10ft': 'Largo: 2795.4 mm. Ancho: 2219.1 mm. Alto: 2343.1 mm', '20ft': 'Largo: 5841.8 mm. Ancho: 2219.1 mm. Alto: 2343.1 mm' } },
  { id: 'area-util', group: 'Dimensiones y accesos', attribute: 'Área útil', values: { '10ft': '4.5552 m²', '20ft': '7.6069 m²' } },
  { id: 'vano', group: 'Dimensiones y accesos', attribute: 'Vano y paso libre', values: { '10ft': 'Vano: 2100 mm × 900 mm. Paso libre: 2026.2 mm × 759.2 mm', '20ft': 'Vano: 2100 mm × 900 mm. Paso libre: 2026.2 mm × 759.2 mm' } },
  { id: 'puerta', group: 'Dimensiones y accesos', attribute: 'Puerta y recorrido', values: { '10ft': '0.81 m²', '20ft': '0.81 m²' } },
  { id: 'termico-material', group: 'Aislamiento térmico', attribute: 'Material', values: { '10ft': 'Acero galvanizado, aislante y placas de yeso laminado', '20ft': 'Acero galvanizado, aislante y placas de yeso laminado' } },
  { id: 'termico-espesor', group: 'Aislamiento térmico', attribute: 'Espesor', values: { '10ft': '50.8 mm', '20ft': '50.8 mm' } },
  { id: 'hvac-pasos', group: 'Preparación HVAC', attribute: 'Pasos, soportes y drenajes', values: { '10ft': "Paso de A.C. 1: ducto a 1805.8 mm de altura a nivel de piso terminado y a 1064.9 mm desde la esquina derecha posterior. Paso de A.C. 2: ducto a 1805.8 mm de altura a nivel de piso terminado y a 223.4 mm desde la esquina izquierda posterior. Drenaje hacia exterior de contenedor con pendiente del 2%. Dos soportes para aire acondicionado.", '20ft': "Paso de A.C. 1: ducto a 1805.8 mm de altura a nivel de piso terminado y a 1064.9 mm desde la esquina derecha posterior. Paso de A.C. 2: ducto a 1805.8 mm de altura a nivel de piso terminado y a 223.4 mm desde la esquina izquierda posterior. Drenaje hacia exterior de contenedor con pendiente del 2%. Dos soportes para aire acondicionado." } },
  { id: 'hvac-condiciones', group: 'Preparación HVAC', attribute: 'Condiciones interiores y exteriores', values: { '10ft': 'Condiciones interiores: contenedor con aislante térmico y sistema de aire acondicionado para correcto funcionamiento y enfriamiento de los racks', '20ft': 'Condiciones interiores: contenedor con aislante térmico y sistema de aire acondicionado para correcto funcionamiento y enfriamiento de los racks' } },
  { id: 'electrica-canalizaciones', group: 'Preparación eléctrica y tierras', attribute: 'Canalizaciones y acometida', values: { '10ft': '3.0196 m', '20ft': '5.9423 m' } },
  { id: 'izaje-tara', group: 'Izaje y traslado', attribute: 'Tara', values: { '10ft': '1,145 kg', '20ft': '2,250 kg' } },
  { id: 'izaje-masa', group: 'Izaje y traslado', attribute: 'Masa máxima de manipulación', values: { '10ft': '15,240 kg', '20ft': '28,240 kg' } },
];

export const formatConfig: Record<FormatId, { title: string; configuration: string }> = {
  '10ft': { title: 'Shell de 10 ft', configuration: 'Módulo compacto.' },
  '20ft': { title: 'Shell de 20 ft', configuration: 'Módulo longitudinal.' },
};

/** Fichas PDF aprobadas por formato. `null` = en revisión: se ofrece «Solicitar ficha técnica». */
export const dataSheets: Record<FormatId, { url: string; revision: string; fecha: string; responsable: string } | null> = {
  '10ft': null,
  '20ft': null,
};

export const scopeSummary = {
  ce: 'Creativos Espacios suministra el cascarón metálico y las preparaciones acordadas en la cotización.',
  client: 'El cliente aporta los racks, equipos TI, unidades de climatización, UPS y demás sistemas. El cliente o su integrador EPC los instala, conecta, integra y pone en marcha.',
  interfaces: 'Las preparaciones para HVAC, eléctrica y tierras son interfaces del shell.',
};

export interface UseCase {
  id: 'epc' | 'relocalizacion' | 'planta';
  title: string;
  audience: string;
  message: string;
  scope: string[];
  minimum?: string;
  cta: string;
  preset: Partial<ShellsFormState> & { caso: string };
  contextual?: { label: string; href: string };
  diagram: 'epc' | 'relocalizacion' | 'planta';
}

export const useCases: UseCase[] = [
  {
    id: 'epc',
    title: 'Equipment-Ready Shell para integradores EPC y TI',
    audience: 'Integradores EPC y gerencias de infraestructura TI',
    message: 'Trabaja sobre tu Documento de Bases de Diseño. Acordamos qué entrega la fábrica, qué integra tu equipo y qué debe verificarse antes del embarque.',
    scope: [
      'El integrador parte de una envolvente sobre contenedor y define con Creativos Espacios los puntos de interfaz para racks o gabinetes, enfriamiento, canalizaciones, puesta a tierra y accesos de mantenimiento.',
    ],
    minimum: 'Entrada mínima para revisión comercial: tipo de equipo, formato preliminar y etapa del Documento de Bases de Diseño (DBD). En ingeniería se solicitan dimensiones y masa de equipos, disipación térmica y responsables de integración.',
    cta: 'Explorar alianza EPC',
    preset: { perfil: 'integrador', motivo: 'alianza', caso: 'epc' },
    diagram: 'epc',
  },
  {
    id: 'relocalizacion',
    title: 'Relocalización y expansión fuera de CDMX',
    audience: 'Direcciones de Operaciones que abren o relocalizan una sede',
    message: 'Coordina la oficina corporativa y el shell técnico dentro de un mismo plan de entrega. Confirma primero el destino, la maniobra y las conexiones de cada unidad.',
    scope: [
      'La oficina corporativa modular y el shell técnico se consideran en un solo despliegue coordinado, con alcances y servicios diferenciados. Se identifican sitio de origen si aplica, destino, fecha objetivo, recepción, maniobras y servicios requeridos para cada módulo.',
      'La oferta se califica con ciudad de destino, necesidad administrativa y uso técnico. Logística confirma ruta, permisos de traslado cuando correspondan y factibilidad de maniobra.',
    ],
    cta: 'Evaluar una relocalización',
    preset: { perfil: 'relocalizacion', caso: 'relocalizacion' },
    contextual: { label: 'Ver oficinas reubicables', href: '/soluciones/oficinas/' },
    diagram: 'relocalizacion',
  },
  {
    id: 'planta',
    title: 'Expansión on-site y salas duales en plantas activas',
    audience: 'Direcciones de Planta que amplían con la operación en marcha',
    message: 'Evalúa un shell para monitoreo, equipo productivo o respaldo. Define con tu equipo de planta los accesos, las conexiones y la ventana de intervención.',
    scope: [
      'La solución estudia una sala de monitoreo junto a un recinto para equipo productivo o de respaldo para un plan de recuperación ante desastres (DRP). Se confirma si se requieren segregación, accesos independientes, servicios separados y ventanas de intervención.',
      'La premisa de «sin obra civil» aplica como objetivo de prefabricación, sin edificar una sala convencional. Bases, anclajes, acometidas, protecciones y adecuaciones se determinan con el sitio. Planta valida restricciones de continuidad y seguridad industrial antes de acordar una maniobra.',
    ],
    cta: 'Revisar expansión en planta',
    preset: { perfil: 'planta', caso: 'planta' },
    diagram: 'planta',
  },
];

export interface Stage {
  n: number;
  title: string;
  deliverable: string;
  reviewer: string;
  condition: string;
}

export const stages: Stage[] = [
  {
    n: 1, title: 'Alcance y DBD',
    deliverable: 'Cliente/EPC entrega requisitos, edición normativa, layout, cargas, ambiente, interfaces, exclusiones y criterios de aceptación. Creativos Espacios declara alcance, supuestos y datos pendientes.',
    reviewer: 'Cliente/EPC y Creativos Espacios',
    condition: 'Las partes aprueban la revisión del DBD.',
  },
  {
    n: 2, title: 'Ingeniería de interfaces',
    deliverable: 'Planos e interfaces congelados en una matriz de responsabilidades para suministro, instalación, conexión, prueba y aceptación.',
    reviewer: 'Cliente/EPC y Creativos Espacios',
    condition: 'Los cambios se gestionan por revisión, con su impacto en costo, plazo y pruebas.',
  },
  {
    n: 3, title: 'Manufactura y trazabilidad',
    deliverable: 'Número de serie del módulo vinculado con lista de materiales, lotes, documentos de proveedor, registros de inspección y cambios.',
    reviewer: 'Calidad de Creativos Espacios',
    condition: 'La trazabilidad del módulo queda registrada.',
  },
  {
    n: 4, title: 'FAT',
    deliverable: 'Protocolo de pruebas de aceptación en fábrica (FAT), con criterios, testigos y evidencia. Según alcance: dimensiones, puertas y acabados, estanqueidad y continuidad o verificaciones funcionales aplicables.',
    reviewer: 'Testigos acordados entre las partes',
    condition: 'Resultados, desviaciones y cierre registrados antes de liberar.',
  },
  {
    n: 5, title: 'Entrega e integración',
    deliverable: 'Liberación de fábrica y expediente con planos finales, lista de pendientes y alcance de entrega.',
    reviewer: 'Cliente/EPC (aceptación en sitio, SAT)',
    condition: 'Cliente/EPC coordina la aceptación en sitio y la puesta en marcha según contrato.',
  },
];

export const references = [
  { name: 'ANSI/TIA-942', href: 'https://tiaonline.org/our-work/certifications/tia-942-certification/', note: 'Describe esquemas específicos de certificación, incluido Ready para centros de datos modulares prefabricados.' },
  { name: 'ICREA-Std-131', href: 'https://icrea-international.org/somos/', note: 'Distingue alcances para ambientes y para productos.' },
  { name: 'Uptime Institute', href: 'https://uptimeinstitute.com/tier-certification/', note: 'Distingue evaluaciones de diseño, de instalación y de operación.' },
];

export const faqs = [
  {
    q: '¿En qué casos me conviene un shell de 10 o 20 pies y qué incluye?',
    a: [
      'Si vas a abrir una sede, ampliar una planta o equipar un patio logístico y necesitas un cuarto para tus equipos de red, videovigilancia o cómputo local, un shell puede servirte. Por ejemplo, puedes alojar los switches y grabadores que dan servicio a las cámaras de un patio, o los equipos que conectan y monitorean una línea de producción.',
      'Creativos Espacios fabrica el módulo con la estructura, los acabados y las preparaciones que se acuerden en la ficha y la cotización. Tú aportas los racks, los equipos de TI, la climatización, el respaldo eléctrico y los sistemas de detección o supresión que requiera tu proyecto. Tú o tu integrador se encargan de instalarlos y ponerlos en marcha.',
    ].join('\n\n'),
  },
  {
    q: '¿Cómo elijo entre un shell de 10 ft y uno de 20 ft?',
    a: 'Compara la huella de equipos, pasillos de servicio, vanos, cargas, disipación térmica, traslado y acceso al sitio. El módulo de 10 ft permite estudiar una huella compacta y el de 20 ft una distribución longitudinal. La decisión se confirma con un layout y una ficha aprobados.',
  },
  {
    q: '¿Cuánto tarda la fabricación y la entrega?',
    a: 'El calendario se define al aprobar el alcance y revisar equipos, materiales y destino. La fabricación en taller puede avanzar en paralelo con la preparación del sitio. La cotización distingue fabricación, liberación en fábrica, traslado y posicionamiento cuando se contraten. El cliente programa la integración de sus equipos.',
  },
  {
    q: '¿Qué se verifica en la prueba de aceptación en fábrica?',
    a: 'La prueba de aceptación en fábrica (FAT) confirma los criterios que se acuerden para el suministro, como dimensiones, operación de puertas y verificaciones de estanqueidad, continuidad de las preparaciones, cuando apliquen. El reporte documenta resultados y desviaciones. La aceptación en sitio se acuerda por separado.',
  },
  {
    q: '¿El shell cuenta con certificación ANSI/TIA-942, ICREA o Uptime?',
    a: 'El integrador puede definir los requisitos aplicables en el Documento de Bases de Diseño y asignar evidencias por responsable. Cualquier certificación se confirma con el documento vigente y el alcance exacto que cubre. El expediente de fábrica aporta evidencia de los componentes y pruebas contratados.',
  },
  {
    q: '¿Pueden instalar un shell en una planta activa sin obra civil?',
    a: 'La prefabricación permite evaluar una instalación sin construir una sala desde cero. En la visita técnica se determinan bases, anclajes, acometidas, permisos y accesos para maniobras. El plan de ejecución define la ventana de intervención según las restricciones operativas de planta.',
  },
];

export const seo = {
  title: 'Shells para data center en contenedor | Creativos Espacios',
  description: 'Shells en contenedor de 10 y 20 ft fabricados en México para data center e infraestructura crítica. Solicita ficha técnica o cotiza tu proyecto.',
  h1: 'Shells para data center en contenedor fabricados en México',
};

export const sectionIntro = {
  formatos: 'Creativos Espacios fabrica en México shells sobre base contenedor de 10 y 20 pies para alojar equipos técnicos. El cliente aporta e integra los equipos, directamente o mediante su EPC. Las cargas de piso, el aislamiento y las preparaciones se definen con los requisitos del proyecto.',
  aplicaciones: 'Los shells en contenedor de 10 y 20 pies pueden formar parte de proyectos de integración EPC, relocalización corporativa o ampliación en una planta activa. Cada aplicación parte del equipo que alojará, los accesos disponibles y las conexiones que debe coordinar el responsable de la instalación.',
  homologacion: 'La revisión de un shell comienza con el Documento de Bases de Diseño. Allí se acuerdan interfaces, trazabilidad de materiales y pruebas de aceptación en fábrica.',
  faq: 'La selección de un shell para data center depende de las dimensiones y cargas de los equipos, de sus necesidades de enfriamiento y de las condiciones de acceso al sitio. La ficha y la cotización documentan la envolvente y las preparaciones. Los equipos y su integración corresponden al cliente.',
  solicitud: 'Creativos Espacios recibe solicitudes de ficha técnica, cotización y colaboración para shells en contenedor de 10 y 20 pies. Para revisar el proyecto, indica el uso, la ubicación, la etapa y los datos de contacto. El formato puede definirse durante la revisión con el equipo responsable.',
};
