import { SemanticSelectors } from '../semantic/selectors';

/**
 * Única fuente del CTA de WhatsApp. El número vive en src/knowledge/organization.json;
 * ningún componente debe escribir un número propio.
 */
export const getWhatsAppUrl = (prefilledText?: string): string => {
  const base = SemanticSelectors.getOrganization().contact.whatsapp;
  if (!prefilledText) return base;
  return `${base}${base.includes('?') ? '&' : '?'}text=${encodeURIComponent(prefilledText)}`;
};
