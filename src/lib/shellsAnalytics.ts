import { sanitizeAttribution } from './shellsForm.mjs';

type Dims = Record<string, string | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

/**
 * Eventos de la landing: clic de CTA, vista de ficha, inicio de formulario y envío confirmado.
 * Solo viajan dimensiones enumeradas (perfil, caso, formato, ubicación del CTA, UTM saneadas):
 * nunca datos personales ni texto libre. Sin capa de datos en la página, no hace nada.
 */
export function trackShellsEvent(event: string, dims: Dims = {}): void {
  if (typeof window === 'undefined' || !Array.isArray(window.dataLayer)) return;
  const safe = sanitizeAttribution({
    cta: dims.ubicacion_cta,
    caso: dims.caso,
  });
  const enumerated: Record<string, string> = {};
  for (const key of ['perfil', 'formato'] as const) {
    const v = dims[key];
    if (v && /^[a-z0-9_-]{1,30}$/.test(v)) enumerated[key] = v;
  }
  window.dataLayer.push({ event, ...enumerated, ...(safe.caso ? { caso: safe.caso } : {}), ...(safe.cta ? { ubicacion_cta: safe.cta } : {}) });
}
