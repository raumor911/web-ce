import { canonicalPath, canonicalUrl } from './canonicalUrl.mjs';

export const OFFICE_SERVICE_ID = 'service:relocatable-offices';
export const OFFICE_PRICE_NOTE = 'Precio de catálogo de referencia con IVA incluido. Vigencia, alcance final y logística se confirman en la cotización.';

export const officeModelPath = model => canonicalPath(model.canonicalPath) + '#' + model.anchor;

export function formatOfficePrice({ amount, currency }) {
  const amountLabel = new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return '$' + amountLabel + ' ' + currency;
}

export function resolveOfficeFaq(faq, models) {
  let answer;
  switch (faq.officeFacts) {
    case 'models':
      answer = models.map(model => model.name).join('; ') + '. Las fichas permiten comparar distribución y equipamiento.';
      break;
    case 'capacity':
      answer = models.map(model => `${model.name}: ${model.people} personas`).join('; ') + '. Capacidad según la distribución de catálogo.';
      break;
    case 'sanitary':
      answer = models.filter(model => model.sanitary).map(model => `${model.name}: ${model.sanitary}`).join('; ') + '.';
      break;
    case 'climate':
      answer = models.map(model => `${model.name}: ${model.climate}`).join('; ') + '.';
      break;
    default:
      return faq;
  }
  return { ...faq, answer };
}

export function officeServiceSchema(service, coverage) {
  const url = canonicalUrl(service.canonicalPath);
  return {
    '@type': 'Service',
    '@id': url + '#service',
    url,
    name: service.name,
    description: service.description,
    serviceType: 'Venta y renta de oficinas móviles y modulares',
    provider: { '@id': canonicalUrl('/') + '#organization' },
    areaServed: coverage.map(area => ({
      '@type': area.type === 'local' ? 'City' : 'AdministrativeArea',
      name: area.name,
    })),
  };
}

export function officeModelListSchema(service, models, brand) {
  const origin = new URL(canonicalUrl('/')).origin;
  return {
    '@type': 'ItemList',
    '@id': canonicalUrl(service.canonicalPath) + '#modelos',
    name: 'Modelos de oficina modular de 20 y 40 pies',
    numberOfItems: models.length,
    itemListElement: models.map((model, index) => {
      const url = origin + officeModelPath(model);
      const properties = [
        ['Tamaño', model.size],
        ['Capacidad (personas)', model.people],
        ['Superficie', model.areaM2, 'm²'],
        ['Dimensiones', model.dimensions],
        ['Ventanas', model.windows],
        ['Contactos', model.outlets],
        ['Iluminación', model.lights],
        ['Climatización', model.climate],
        ['Sanitario', model.sanitary ?? 'No incluido'],
        ['Circuitos', model.circuits],
        ['Escritorios', model.desks],
        ['Puertas', model.doors],
        ...model.features.map(feature => ['Característica', feature]),
      ];
      return {
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Product',
          '@id': url,
          url,
          name: model.name,
          description: model.use,
          image: [origin + model.images.sketch, origin + model.images.sheet],
          brand: { '@type': 'Brand', name: brand },
          category: 'Oficina modular reubicable',
          additionalProperty: properties.filter(([, value]) => value !== null).map(([name, value, unitText]) => ({
            '@type': 'PropertyValue', name, value, ...(unitText ? { unitText } : {}),
          })),
        },
      };
    }),
  };
}
