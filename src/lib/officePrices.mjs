// Fuente única de los precios de oficina: src/knowledge/office-prices.json.
// Todo lo que muestra un precio de oficina (página, JSON-LD, llms.txt, llms-full.txt,
// pricebook.md, /ai/*.md) debe pasar por las funciones de este archivo; no se escriben cifras a mano.

export const OFFICE_PRICE_EXCLUSIONS_LABEL = 'transporte, maniobras, instalación en sitio, personalización y mobiliario';

/** Número con dos decimales y comas de millar. Determinista (sin Intl). */
function groupedAmount(amount) {
  const [whole, decimals] = amount.toFixed(2).split('.');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + decimals;
}

/** Único formato legible de un precio de oficina: "$ 000,000.00 MXN". */
export function formatOfficePrice({ amount, currency }) {
  return '$ ' + groupedAmount(amount) + ' ' + currency;
}

/** Valor para JSON-LD: solo el número, con dos decimales y sin comas ni "$". */
export function officePriceNumber({ amount }) {
  return amount.toFixed(2);
}

/** Lista de exclusiones en texto: "transporte, maniobras, ... y mobiliario". */
export function formatOfficeExclusions(exclusions) {
  return exclusions.length < 2
    ? exclusions.join('')
    : exclusions.slice(0, -1).join(', ') + ' y ' + exclusions[exclusions.length - 1];
}

/** Une cada modelo con su registro de precio; el resultado conserva la forma `model.price` que ya usan UI y generadores. */
export function withOfficePrices(models, prices) {
  const byId = new Map(prices.map(record => [record.modelId, record]));
  return models.map(model => {
    const record = byId.get(model.id);
    if (!record) throw new Error(`Falta el precio de ${model.id} en src/knowledge/office-prices.json`);
    const { id, modelId, name, updatedAt, ...price } = record;
    return { ...model, price: { ...model.price, ...price, lastReviewedAt: updatedAt } };
  });
}

/** Errores de integridad de office-prices.json frente a los modelos. Lista vacía = correcto. */
export function officePriceErrors(prices, models) {
  const errors = [];
  if (!Array.isArray(prices)) return ['office-prices.json debe ser una lista'];
  const ids = new Set();
  for (const record of prices) {
    const label = record?.modelId ?? record?.id ?? '(sin id)';
    if (ids.has(record.modelId)) errors.push(`Precio duplicado: ${label}`);
    ids.add(record.modelId);
    if (!models.some(model => model.id === record.modelId)) errors.push(`Precio sin modelo: ${label}`);
    if (typeof record.name !== 'string' || !record.name) errors.push(`Falta el nombre en ${label}`);
    if (typeof record.amount !== 'number' || !Number.isFinite(record.amount) || record.amount <= 0 ||
        Math.abs(record.amount * 100 - Math.round(record.amount * 100)) > 1e-6) {
      errors.push(`El precio de ${label} debe ser un número positivo con máximo dos decimales`);
    }
    if (record.currency !== 'MXN') errors.push(`La moneda de ${label} debe ser MXN`);
    if (record.taxIncluded !== true) errors.push(`${label} debe declarar taxIncluded: true`);
    if (!Array.isArray(record.exclusions) || !record.exclusions.length || record.exclusions.some(item => typeof item !== 'string' || !item)) {
      errors.push(`Faltan las exclusiones de ${label}`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(record.updatedAt ?? '')) errors.push(`updatedAt de ${label} debe ser AAAA-MM-DD`);
  }
  for (const model of models) {
    if (!ids.has(model.id)) errors.push(`Modelo sin precio: ${model.id}`);
    if (model.price && ('amount' in model.price || 'currency' in model.price || 'taxIncluded' in model.price)) {
      errors.push(`${model.id} repite cifras de precio: deben vivir solo en office-prices.json`);
    }
  }
  return errors;
}

/** Offer de schema.org para un modelo; solo datos confirmados (sin availability, validez ni reseñas). */
export function officeOffer(model, { url, sellerId }) {
  const price = officePriceNumber(model.price);
  return {
    '@type': 'Offer',
    price,
    priceCurrency: model.price.currency,
    url,
    seller: { '@id': sellerId },
    priceSpecification: {
      '@type': 'PriceSpecification',
      price,
      priceCurrency: model.price.currency,
      valueAddedTaxIncluded: true,
    },
  };
}
