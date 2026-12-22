import { canonicalPath } from '../../../src/lib/canonicalUrl.mjs';
import { formatOfficePrice, officeModelPath, OFFICE_PRICE_NOTE, OFFICE_SERVICE_ID } from '../../../src/lib/officeCatalog.mjs';
import { formatOfficeExclusions } from '../../../src/lib/officePrices.mjs';

/** Precios de oficina terminada para llms.txt y pricebook.md; todo sale de office-prices.json. */
export function officePriceLines(models) {
  if (!models.length) return [];
  const { exclusions, lastReviewedAt: updatedAt } = models[0].price;
  return [
    ...models.map(model => `- ${model.name}: ${formatOfficePrice(model.price)} (IVA incluido)`),
    '',
    `Precio de catálogo de referencia con IVA incluido, actualizado el ${updatedAt}. No incluye ${formatOfficeExclusions(exclusions)}: se cotizan por separado. Son precios de oficina acondicionada, no la tarifa del contenedor sin acondicionar.`,
  ];
}

export function officeModelSummary(model) {
  return `[${model.name}](${officeModelPath(model)}) · ${model.people} personas · ${model.areaM2.toFixed(2)} m² · ${formatOfficePrice(model.price)} de referencia`;
}

export function renderOfficeModels(models) {
  const familyName = {
    'compact-office': 'Oficina compacta',
    'executive-operational-office': 'Oficina ejecutiva u operativa',
  };
  return [
    '# Catálogo de oficinas móviles y modulares',
    OFFICE_PRICE_NOTE,
    'Confirma disponibilidad, transporte, maniobras, instalación, mobiliario y personalización antes de contratar. Las oficinas estándar son espacios acondicionados. Los proyectos multi-contenedor se evalúan y cotizan a medida.',
    ...models.map(model => [
      `## ${model.name}`,
      model.use,
      `- Familia: ${familyName[model.family]}`,
      `- Tamaño: ${model.size} (${model.dimensions})`,
      `- Capacidad: ${model.people} personas`,
      `- Superficie: ${model.areaM2.toFixed(2)} m²`,
      `- Ventanas: ${model.windows}`,
      `- Contactos: ${model.outlets}`,
      `- Iluminación: ${model.lights}`,
      `- Climatización: ${model.climate}`,
      `- Sanitario: ${model.sanitary ?? 'No incluido'}`,
      ...(model.circuits ? [`- Circuitos: ${model.circuits}`] : []),
      ...(model.desks ? [`- Escritorios: ${model.desks}`] : []),
      ...(model.doors ? [`- Puertas: ${model.doors}`] : []),
      `- Características: ${model.features.join(', ')}`,
      `- Precio de referencia: ${formatOfficePrice(model.price)}. Confirmación comercial pendiente.`,
      `- [Sketch](${model.images.sketch}) y [ficha](${model.images.sheet}) (catálogo de Creativos Espacios, págs. ${model.pdfPages.join(' y ')})`,
      `- [Modelo en la página detallada](${officeModelPath(model)}) · [Consulta local en CDMX](${canonicalPath(model.localIntentPath)})`,
    ].join('\n')),
  ].join('\n\n') + '\n';
}

export function officeSection(knowledge, includeModels = false) {
  const service = knowledge.services.find(item => item.id === OFFICE_SERVICE_ID);
  const models = knowledge['office-models'];
  if (!service || !models.length) return '';

  const corporate = knowledge.intents.find(intent => intent.id === 'intent:corporate-office-custom');
  const scope = knowledge['canonical-answers'].find(answer => answer.id === 'answer:office-base-vs-finished');
  return [
    '## Oficinas móviles y oficinas modulares',
    service.description,
    scope.answer,
    `- [Venta y renta de oficinas móviles en CDMX](${canonicalPath(service.localIntentPath)})`,
    `- [Catálogo detallado de oficinas](${canonicalPath(service.canonicalPath)})`,
    '- [Modelos, capacidades, equipamiento y fichas](/ai/office-models.md) ([JSON](/ai/office-models.json))',
    `- [Proyectos corporativos a medida](${canonicalPath(corporate.canonicalPath)}): integran varios módulos o distribuciones especiales y requieren evaluación propia.`,
    ...(includeModels ? models.map(model => '- ' + officeModelSummary(model)) : []),
    OFFICE_PRICE_NOTE,
    '### Precios de oficinas terminadas\n\n' + officePriceLines(models).join('\n'),
  ].join('\n\n') + '\n\n';
}
