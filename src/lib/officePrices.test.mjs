import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatOfficePrice, officePriceErrors, officePriceNumber, withOfficePrices, formatOfficeExclusions } from './officePrices.mjs';
import { officeModelListSchema } from './officeCatalog.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const readText = file => fs.readFileSync(path.join(root, file), 'utf8');
const prices = readJson('src/knowledge/office-prices.json');
const models = readJson('src/knowledge/office-models.json');
const labels = prices.map(formatOfficePrice);

test('formato único: "$ 261,252.00 MXN", sin redondear (.69 se conserva)', () => {
  assert.equal(formatOfficePrice({ amount: 261252, currency: 'MXN' }), '$ 261,252.00 MXN');
  assert.equal(formatOfficePrice({ amount: 464786.69, currency: 'MXN' }), '$ 464,786.69 MXN');
  assert.equal(officePriceNumber({ amount: 261252 }), '261252.00');
  assert.equal(officePriceNumber({ amount: 464786.69 }), '464786.69');
  assert.equal(formatOfficeExclusions(['a', 'b', 'c']), 'a, b y c');
});

test('la fuente única es válida y cubre los 6 modelos sin repetir cifras en office-models.json', () => {
  assert.equal(prices.length, 6);
  assert.deepEqual(officePriceErrors(prices, models), []);
  assert.deepEqual(withOfficePrices(models, prices).map(model => model.price.amount), prices.map(record => record.amount));
});

test('la validación rechaza duplicados, huérfanos, cifras repetidas y datos incompletos', () => {
  const bad = (edit) => officePriceErrors(edit(structuredClone(prices)), models);
  assert.ok(bad(list => { list.pop(); return list; }).some(e => /Modelo sin precio/.test(e)));
  assert.ok(bad(list => { list[0].modelId = 'office-model:99ft-type-09'; return list; }).some(e => /sin modelo/.test(e)));
  assert.ok(bad(list => { list[1].modelId = list[0].modelId; return list; }).some(e => /duplicado/.test(e)));
  assert.ok(bad(list => { list[0].amount = '261252'; return list; }).some(e => /número positivo/.test(e)));
  assert.ok(bad(list => { list[0].amount = 261252.123; return list; }).some(e => /dos decimales/.test(e)));
  assert.ok(bad(list => { list[0].currency = 'USD'; return list; }).some(e => /MXN/.test(e)));
  assert.ok(bad(list => { list[0].taxIncluded = false; return list; }).some(e => /taxIncluded/.test(e)));
  assert.ok(bad(list => { list[0].exclusions = []; return list; }).some(e => /exclusiones/.test(e)));
  assert.ok(bad(list => { list[0].updatedAt = '30/11/2026'; return list; }).some(e => /updatedAt/.test(e)));
  const repeated = structuredClone(models); repeated[0].price.amount = 1;
  assert.ok(officePriceErrors(prices, repeated).some(e => /repite cifras/.test(e)));
  assert.throws(() => withOfficePrices(models, prices.slice(1)), /Falta el precio/);
});

test('JSON-LD generado: Offer por producto con price, MXN, url, seller e IVA incluido, sin campos inventados', () => {
  const merged = withOfficePrices(models, prices);
  const schema = officeModelListSchema({ canonicalPath: '/soluciones/oficinas' }, merged, 'Creativos Espacios');
  assert.equal(schema.itemListElement.length, 6);
  schema.itemListElement.forEach((entry, i) => {
    const offer = entry.item.offers;
    assert.equal(offer['@type'], 'Offer');
    assert.equal(offer.price, officePriceNumber(prices[i]));
    assert.equal(offer.priceCurrency, 'MXN');
    assert.equal(offer.url, entry.item.url);
    assert.deepEqual(offer.seller, { '@id': 'https://creativosespacios.mx/#organization' });
    assert.deepEqual(offer.priceSpecification, { '@type': 'PriceSpecification', price: offer.price, priceCurrency: 'MXN', valueAddedTaxIncluded: true });
  });
  assert.doesNotMatch(JSON.stringify(schema), /availability|priceValidUntil|aggregateRating|"review"|\$|,\d{3}/);
});

// Los artefactos generados (public/) deben reflejar la fuente única: si alguien edita una cifra a mano, fallan.
const priceLike = /\$\s?\d[\d,]*\.\d{2}\s?MXN/g;
for (const file of ['public/llms.txt', 'public/llms-full.txt', 'public/ai/pricebook.md', 'public/ai/office-models.md', 'public/ai/services.md', 'public/ai/use-cases.md']) {
  test(`${file}: todo precio de oficina usa el formato único y coincide con la fuente`, { skip: !fs.existsSync(path.join(root, file)) }, () => {
    const text = readText(file);
    const found = [...new Set(text.match(priceLike) ?? [])];
    assert.ok(found.length > 0 || file.endsWith('use-cases.md') === false, 'sin precios');
    for (const price of found) assert.ok(labels.includes(price), `${file}: "${price}" no coincide con office-prices.json`);
    assert.doesNotMatch(text, /\$\d[\d,]*\.\d{2}\s?MXN/, `${file}: precio sin espacio tras "$"`);
  });
}
for (const file of ['public/llms.txt', 'public/ai/pricebook.md', 'public/llms-full.txt']) {
  test(`${file}: trae los 6 precios, IVA incluido y sus exclusiones`, () => {
    const text = readText(file);
    for (const label of labels) assert.ok(text.includes(label), `${file}: falta ${label}`);
    assert.match(text, /IVA incluido/);
    assert.match(text, /No incluye transporte, maniobras, instalación en sitio, personalización y mobiliario/);
    assert.match(text, /no la tarifa del contenedor sin acondicionar/);
  });
}

test('public/ai/schema/office-models.jsonld y JSON de /ai/ coinciden con la fuente', () => {
  const ld = readJson('public/ai/schema/office-models.jsonld');
  const offers = ld['@graph'].find(node => node['@type'] === 'ItemList').itemListElement.map(entry => entry.item.offers);
  assert.deepEqual(offers.map(offer => offer.price), prices.map(officePriceNumber));
  assert.ok(offers.every(offer => offer.priceSpecification.valueAddedTaxIncluded === true && offer.priceCurrency === 'MXN'));
  for (const file of ['public/ai/office-models.json']) {
    assert.deepEqual(readJson(file).map(model => [model.id, model.price.amount, model.price.currency]), prices.map(record => [record.modelId, record.amount, record.currency]));
  }
});

test('ningún archivo fuente fuera de office-prices.json repite las cifras de oficina', () => {
  const needles = prices.flatMap(record => [String(record.amount), formatOfficePrice(record).replace(/^\$ /, '').replace(' MXN', '')]);
  const walk = dir => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
  const offenders = walk('src').concat(walk('scripts')).filter(file => /\.(ts|tsx|mjs|js|json)$/.test(file) && !file.endsWith('office-prices.json') && !file.endsWith('officePrices.test.mjs'))
    .filter(file => needles.some(needle => readText(file).includes(needle)));
  assert.deepEqual(offenders, []);
});
