import type { ShellsFormState } from '../lib/shellsForm.mjs';

/**
 * Contenido de /soluciones/data-center-shells/. Fuente: especificación v0.2 (2026-12-11).
 * Los valores técnicos viven en `matrixRows[].values`; mientras una ficha esté pendiente
 * se muestra «Pendiente de validación de Arquitectura e Ingeniería» y se ofrece «Solicitar ficha técnica».
 */

export const SHELLS_PATH = '/soluciones/data-center-shells';
export const RENDER_CAPTION = 'Render conceptual. Equipos ilustrativos a cargo del cliente';
export const PENDING_LABEL = 'Pendiente de validación de Arquitectura e Ingeniería';

export type FormatId = '10ft' | '20ft';

export interface ShellImage {
  key: string;
  label: string;
  alt: string;
  /** Los renders con equipos llevan el pie obligatorio; el exterior no muestra equipos. */
  showsEquipment: boolean;
}

export const IMAGE_W = 1467;
export const IMAGE_H = 667;
export const shellImageSrc = (format: FormatId, key: string, width: 800 | 1467) => `/images/shells/${format}-${key}-${width}.webp`;

export const formatImages: Record<FormatId, ShellImage[]> = {
  '10ft': [
    { key: 'isometrico', label: 'Isométrico', showsEquipment: true, alt: 'Render isométrico del shell de 10 ft con el espacio interior visible: gabinetes, una unidad de climatización y un extintor, ilustrativos.' },
    { key: 'planta', label: 'Planta', showsEquipment: true, alt: 'Vista en planta del shell de 10 ft sin cotas, con la distribución ilustrativa de equipos.' },
    { key: 'exterior', label: 'Exterior', showsEquipment: false, alt: 'Render exterior del shell de 10 ft sobre base contenedor.' },
    { key: 'interior', label: 'Interior', showsEquipment: true, alt: 'Render interior del shell de 10 ft con equipos ilustrativos.' },
  ],
  '20ft': [
    { key: 'isometrico', label: 'Isométrico', showsEquipment: true, alt: 'Render isométrico del shell de 20 ft con el espacio interior visible: dos filas de gabinetes, unidades de climatización y un extintor, ilustrativos.' },
    { key: 'planta', label: 'Planta', showsEquipment: true, alt: 'Vista en planta del shell de 20 ft sin cotas, con dos filas ilustrativas de gabinetes y un pasillo central.' },
    { key: 'exterior', label: 'Exterior', showsEquipment: false, alt: 'Render exterior del shell de 20 ft sobre base contenedor, con puerta de acceso lateral.' },
    { key: 'interior', label: 'Interior', showsEquipment: true, alt: 'Render interior del shell de 20 ft con gabinetes y una unidad de climatización ilustrativos.' },
  ],
};

export const heroImage = { format: '20ft' as FormatId, key: 'isometrico' };

export interface MatrixRow {
  id: string;
  attribute: string;
  /** Dato exacto que la ficha aprobada debe aportar, con su unidad o condición. */
  detail: string;
  /** Mientras sea `undefined`, la celda muestra el estado pendiente. */
  values: Partial<Record<FormatId, string>>;
}

export const matrixRows: MatrixRow[] = [
  { id: 'dimensiones', attribute: 'Dimensiones y accesos', detail: 'Largo × ancho × alto exterior y útil (mm), área útil (m²), vano y paso libre (mm), puerta y recorrido.', values: {} },
  { id: 'piso', attribute: 'Piso y anclaje', detail: 'Carga distribuida (kN/m²), puntual (kN) con huella (mm), cargas móviles si aplican, tolerancias y reacciones por apoyo.', values: {} },
  { id: 'termico', attribute: 'Aislamiento térmico', detail: 'Material, espesor (mm) y U (W/m²·K) en muros, techo y piso, con condición de cálculo o ensayo.', values: {} },
  { id: 'acustico', attribute: 'Aislamiento acústico', detail: 'Índice Rw o STC (dB), con método, ensamble y alcance medido.', values: {} },
  { id: 'hermeticidad', attribute: 'Hermeticidad y agua', detail: 'Fuga de aire (m³/h a ΔPa definidos), método y criterio. Estanqueidad al agua como verificación separada.', values: {} },
  { id: 'hvac', attribute: 'Preparación HVAC', detail: 'Pasos y soportes, drenajes, sellos, carga térmica de diseño (kW) y condiciones interiores y exteriores. Interfaces para el equipo aportado por el cliente.', values: {} },
  { id: 'electrica', attribute: 'Preparación eléctrica y tierras', detail: 'Canalizaciones y acometida prevista (V, fases, A), punto de unión equipotencial y continuidad (Ω, método y límite).', values: {} },
  { id: 'izaje', attribute: 'Izaje y traslado', detail: 'Tara, masa máxima de manipulación (kg), condición de carga, centro de gravedad, puntos de izaje y límites aprobados.', values: {} },
];

export const formatConfig: Record<FormatId, { title: string; configuration: string }> = {
  '10ft': { title: 'Shell de 10 ft', configuration: 'Módulo compacto. Render disponible.' },
  '20ft': { title: 'Shell de 20 ft', configuration: 'Módulo longitudinal. Render disponible.' },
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
  { name: 'ANSI/TIA-942', href: 'https://tiaonline.org/our-work/certifications/tia-942-certification/' },
  { name: 'ICREA-Std-131', href: 'https://icrea-international.org/somos/' },
  { name: 'Uptime Institute', href: 'https://uptimeinstitute.com/tier-certification/' },
];

export const corridors = ['Querétaro', 'CDMX / Estado de México', 'Monterrey', 'Guadalajara', 'Bajío'];

export const faqs = [
  {
    q: '¿Qué es un shell para data center en contenedor y qué incluye?',
    a: 'Es una envolvente metálica prefabricada para alojar equipo técnico. La ficha y la cotización definen la estructura, los acabados y las preparaciones contratadas. El cliente suministra los racks, equipos TI, climatización, UPS y demás sistemas, incluidos detección y supresión si aplican. El cliente o su EPC se encarga de instalarlos, integrarlos y ponerlos en marcha.',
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
  homologacion: 'La revisión de un shell comienza con el Documento de Bases de Diseño. Allí se acuerdan interfaces, trazabilidad de materiales y pruebas de aceptación en fábrica. Creativos Espacios evalúa la logística para Querétaro, CDMX y Estado de México, Monterrey, Guadalajara y el Bajío según destino y maniobra.',
  faq: 'La selección de un shell para data center depende de las dimensiones y cargas de los equipos, de sus necesidades de enfriamiento y de las condiciones de acceso al sitio. La ficha y la cotización documentan la envolvente y las preparaciones. Los equipos y su integración corresponden al cliente.',
  solicitud: 'Creativos Espacios recibe solicitudes de ficha técnica, cotización y colaboración para shells en contenedor de 10 y 20 pies. Para revisar el proyecto, indica el uso, la ubicación, la etapa y los datos de contacto. El formato puede definirse durante la revisión con el equipo responsable.',
};
