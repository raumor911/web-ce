import { withOfficePrices } from '../../../src/lib/officePrices.mjs';

export function normalizeKnowledge(knowledge) {
  // Ensure arrays exist
  const collections = ['intents', 'services', 'products', 'office-models', 'configurations', 'use-cases', 'faq', 'claims', 'sources', 'commercial', 'coverage', 'industries', 'cases', 'terminology', 'canonical-answers'];
  collections.forEach(c => {
    if (!knowledge[c]) knowledge[c] = [];
  });
  // Los importes viven solo en office-prices.json; aquí se unen a cada modelo.
  knowledge['office-models'] = withOfficePrices(knowledge['office-models'], knowledge['office-prices'] ?? []);
  return knowledge;
}
