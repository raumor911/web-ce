export const priceUnitLabel = price => (price.unit === 'month' ? 'por mes' : 'por unidad');
export const priceTaxLabel = price => (price.taxIncluded ? 'IVA incluido' : 'más IVA');
export const rentalBillingNote = knowledge =>
  knowledge.commercial?.find(policy => policy.id === 'commercial:rental')?.billingNote;

/** Precios de renta vigentes para llms.txt. */
export function rentalSection(knowledge) {
  const prices = (knowledge.pricebook || []).filter(p => p.status === 'active' && p.serviceId === 'service:container-rental');
  if (!prices.length) return '';
  const lines = prices.map(p => {
    const product = knowledge.products.find(item => item.id === p.productId);
    return `- ${product?.name || p.productId}: ${p.currency} ${p.amount} ${priceUnitLabel(p)}, ${priceTaxLabel(p)}`;
  });
  const note = rentalBillingNote(knowledge);
  return `## Renta de contenedores\n\n${lines.join('\n')}\n\n${note ? `${note}\n` : ''}Los precios de venta se expresan en USD.\n\n`;
}
