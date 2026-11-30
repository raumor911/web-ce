import { formatOfficePrice, OFFICE_SERVICE_ID } from '../lib/officeCatalog.mjs';
import { SemanticSelectors } from '../semantic/selectors';
import type { OfficeModel as SemanticOfficeModel } from '../types/semantic';

export interface CatalogImage {
  /** Versión de 1600 px para tarjetas y página. */
  src: string;
  /** Original de 3600 px (legible en la ampliación). */
  full: string;
  width: number;
  height: number;
  alt: string;
}

export interface OfficeModel extends Omit<SemanticOfficeModel, 'price'> {
  priceLabel: string;
  extras: string[];
  sketch: CatalogImage;
  sheet: CatalogImage;
}

export const semanticOfficeModels = SemanticSelectors.getOfficeModelsForService(OFFICE_SERVICE_ID);

const modelImage = (full: string, alt: string): CatalogImage => ({
  src: full.replace(/\.webp$/, '-1600.webp'),
  full,
  width: 1600,
  height: 900,
  alt,
});

export const officeModels: OfficeModel[] = semanticOfficeModels.map(({ price, ...model }) => ({
  ...model,
  extras: model.features,
  priceLabel: formatOfficePrice(price),
  sketch: modelImage(model.images.sketch, model.imageAlt.sketch),
  sheet: modelImage(model.images.sheet, model.imageAlt.sheet),
}));

export const catalogSummary = {
  peopleMin: Math.min(...officeModels.map(model => model.people)),
  peopleMax: Math.max(...officeModels.map(model => model.people)),
  areaMin: Math.min(...officeModels.map(model => model.areaM2)),
  areaMax: Math.max(...officeModels.map(model => model.areaM2)),
  priceMinLabel: formatOfficePrice(semanticOfficeModels.reduce(
    (lowest, model) => model.price.amount < lowest.amount ? model.price : lowest,
    semanticOfficeModels[0].price,
  )),
};

/** Notas generales del catálogo (PDF págs. 2, 4–9). Solo afirmaciones que el PDF hace. */
export const catalogMeasures = {
  '20 FT': { width: '2.44 m', height: '2.59 m', length: '6 m' },
  '40 FT': { width: '2.44 m', height: '2.60 m', length: '12 m' },
};

export const engineeringBlocks: { title: string; text: string }[] = [
  { title: 'Estructura de acero sellada', text: 'Módulos de acero con procesos de soldadura que buscan conservar la integridad de la estructura, y sellado para evitar filtraciones.' },
  { title: 'Aislamiento térmico', text: 'Aislamiento térmico en techo para estabilizar la temperatura interior. El alcance de aislamiento en muros cambia por modelo.' },
  { title: 'Pintura de alto rendimiento y anticorrosiva', text: 'Recubrimiento exterior para proteger el acero frente a la intemperie.' },
  { title: 'Ventilación y climatización', text: 'El catálogo describe ventilación y equipo minisplit según la ficha de cada modelo.' },
  { title: 'Accesos y ventanas aseguradas', text: 'Puertas y ventanas con refuerzos en sus bastidores; los modelos de 40 FT incluyen protecciones de herrería.' },
  { title: 'Piso de SPC o vinílico', text: 'Piso de alta resistencia para tráfico intenso, según el concepto de cada modelo.' },
  { title: 'Instalación eléctrica', text: 'Conexiones y pasacables para equipo de oficina, iluminación interior y preparación para minisplit. Contactos, circuitos y voltaje cambian por modelo.' },
  { title: 'Red hidrosanitaria según modelo', text: 'Tarja o sanitario con preparaciones para toma de agua y drenaje en los modelos que lo indican.' },
];

/** Condiciones para instalar (PDF pág. 7 y spec §7, sección 9). */
export const installConditions: string[] = [
  'El terreno donde se entregará la oficina debe estar nivelado y compactado al momento de recibirla.',
  'Se debe validar el acceso para el transporte y el espacio de maniobra de descarga.',
  'Confirma la toma eléctrica.',
  'Si el modelo tiene sanitario o tarja, se revisan la toma de agua y el drenaje disponibles.',
  'Transporte, maniobra, instalación y posicionamiento se cotizan y confirman según la ubicación.',
];

export const deliverySteps: { title: string; text: string }[] = [
  { title: 'Preparación del terreno', text: 'Superficie nivelada y compactada, con la acometida eléctrica que corresponda al modelo.' },
  { title: 'Traslado especializado', text: 'Antes del envío se validan ubicación, acceso, cables, árboles y radios de maniobra.' },
  { title: 'Descarga y posicionamiento', text: 'Se confirma previamente el equipo de maniobra disponible para descargar y colocar la oficina.' },
];

export interface NeedOption {
  label: string;
  /** Ancla dentro de la página o ruta del sitio. */
  href: string;
  hint: string;
}

const modelNeed = (label: string, anchor: string, describe: (model: OfficeModel) => string): NeedOption => {
  const model = officeModels.find(item => item.anchor === anchor)!;
  return { label, href: '#' + model.anchor, hint: describe(model) };
};

const capacityHint = (model: OfficeModel) => `${model.name.replace('Oficina ', '')} · ${model.people} personas`;

export const needOptions: NeedOption[] = [
  modelNeed('Residencia y supervisión de obra', 'oficina-20ft-tipo-01', capacityHint),
  { label: 'Patios logísticos y puntos de control', href: '#familia-20ft', hint: 'Oficinas compactas de 20 FT' },
  modelNeed('Coordinación de contratistas', 'oficina-40ft-tipo-01', capacityHint),
  modelNeed('Administración temporal', 'oficina-40ft-tipo-01', model => model.desks ?? capacityHint(model)),
  { label: 'Continuidad durante remodelaciones o mudanzas', href: '#familia-40ft', hint: 'Oficinas de 40 FT' },
  { label: 'Ampliación temporal de personal', href: '#familia-40ft', hint: 'Comparar capacidad de los modelos de 40 FT' },
  { label: 'Sala de juntas o espacio ejecutivo', href: '#oficina-40ft-tipo-03', hint: '40 FT tipo 03 · con privado' },
  modelNeed('Centro de operaciones', 'oficina-40ft-tipo-04', capacityHint),
  { label: 'Showroom o sala de ventas', href: '#familia-multicontenedor', hint: 'Configuración a medida' },
  { label: 'Sala de capacitación', href: '/proyectos-realizados-contenedores-modulares/#capacitacion', hint: 'Ver el aula móvil realizada' },
  { label: 'Comedor o área de consumo', href: '#oficina-40ft-tipo-02', hint: '40 FT con barra de consumo' },
  { label: 'Oficina con sanitario', href: '#oficina-20ft-tipo-02', hint: officeModels.filter(model => model.sanitary).map(model => model.name.replace('Oficina ', '')).join(' · ') },
  { label: 'Configuración multi-contenedor', href: '#familia-multicontenedor', hint: 'Plantas libres y edificios modulares' },
];

export const officeFaq = SemanticSelectors.getFaqByCategory('oficinas');
