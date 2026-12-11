/**
 * Normalizes HTML coming from WordPress so it can receive editorial styling.
 * Regex based on purpose: it must also run in Node (prerender) without a DOM.
 */
import { canonicalPath } from './canonicalUrl.mjs';

const companyName = 'Creativos Espacios';
const companyTitleSuffix = /\s*\|\s*CE\s*$/;

// Estas entradas de WordPress usan «CE» como abreviatura editorial de la marca.
const postsWithCompanyInitials = new Set([
  'como-se-entrega-un-contenedor',
  'contenedor-nuevo-o-usado',
  'contenedor-proteccion-lluvia-clima',
  'cuanto-cuesta-rentar-un-contenedor',
  'cuanto-tarda-entrega-reubicacion-retiro-contenedor',
  'mantenimiento-vida-util-contenedor-usado',
  'oficina-reubicable-numero-personas-uso',
  'por-cuanto-tiempo-rentar-contenedor',
  'que-debe-incluir-cotizacion-oficina-reubicable',
  'que-necesita-sitio-instalar-oficina-reubicable',
  'que-revisar-antes-recibir-contenedor',
  'que-se-puede-modificar-en-un-contenedor',
  'terreno-base-para-instalar-un-contenedor',
]);

export function formatArticleTitle(title: string) {
  return {
    content: title.replace(companyTitleSuffix, ` | ${companyName}`),
    seo: title.replace(companyTitleSuffix, ''),
  };
}

export function expandArticleBrandText(text: string, slug: string): string {
  return postsWithCompanyInitials.has(slug)
    ? text.replace(/(?<![\p{L}\p{N}_./-])CE(?![\p{L}\p{N}_/-])/gu, companyName)
    : text;
}

export function expandArticleBrandHtml(html: string, slug: string): string {
  if (!postsWithCompanyInitials.has(slug) || !/\bCE\b/.test(html)) return html;

  const template = document.createElement('template');
  template.innerHTML = html;
  const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement?.closest('pre, code, kbd, samp, script, style, svg')) {
      node.textContent = expandArticleBrandText(node.textContent ?? '', slug);
    }
  }
  return template.innerHTML;
}

/** Enlaces internos del CMS a páginas: ruta con barra final (regla de canonicalUrl.mjs). */
function normalizeInternalHref(href: string): string {
  const m = href.match(/^(?:https?:\/\/(?:www\.)?creativosespacios\.mx)?(\/[^?#]*)([?#].*)?$/i);
  if (!m) return href;
  const [, path, rest = ''] = m;
  if (/^\/(?:blog-admin|wp-|cgi-bin)/i.test(path)) return href;
  const prefix = /^https?:/i.test(href) ? href.slice(0, href.length - path.length - rest.length) : '';
  return prefix + canonicalPath(path) + rest;
}

export function formatArticleHtml(html: string): string {
  if (!html) return '';

  let out = html
    // strip scripts/styles/inline styles & legacy attributes from the editor
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/\s(style|class|align|width|height)="[^"]*"(?=[^>]*>)/gi, (m, attr) =>
      attr.toLowerCase() === 'width' || attr.toLowerCase() === 'height' ? '' : ''
    )
    // wp comments
    .replace(/<!--[\s\S]*?-->/g, '')
    // nbsp and empty paragraphs
    .replace(/&nbsp;|\u00a0/g, ' ')
    .replace(/<p>\s*(<br\s*\/?>)?\s*<\/p>/gi, '')
    // headings h1 inside body -> h2 (page already has an h1)
    .replace(/<h1(\s[^>]*)?>/gi, '<h2>')
    .replace(/<\/h1>/gi, '</h2>');

  // Lazy images
  out = out.replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy" decoding="async"');

  // External links open safely in a new tab
  out = out.replace(/(<a\b[^>]*\bhref=")([^"]+)(")/gi, (_m, a, href, z) => a + normalizeInternalHref(href) + z);
  out = out.replace(/<a\s+([^>]*href="https?:\/\/(?!(?:www\.)?creativosespacios\.mx)[^"]*"[^>]*)>/gi, (m, attrs) =>
    /target=/.test(attrs) ? m : `<a ${attrs} target="_blank" rel="noopener noreferrer">`
  );

  // Wrap tables for horizontal scroll on mobile
  out = out
    .replace(/<table/gi, '<div class="article-table"><table')
    .replace(/<\/table>/gi, '</table></div>');

  // Standalone "Publicado por ..." line -> byline style
  out = out.replace(/<p>\s*(Publicado por[\s\S]*?)<\/p>/i, '<p class="article-byline">$1</p>');

  // "Respuesta rápida" section -> callout (heading + following block until next heading)
  out = out.replace(
    /<h2>\s*(Respuesta r(?:á|a)pida)\s*<\/h2>([\s\S]*?)(?=<h[23]>|$)/i,
    '<aside class="article-callout"><span class="article-callout-label">$1</span>$2</aside>'
  );

  return out.trim();
}
