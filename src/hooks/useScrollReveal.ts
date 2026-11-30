import { useEffect } from 'react';

/** Rutas de lectura continua donde animar cada párrafo estorbaría. */
const NO_REVEAL_PATHS = ['/privacidad', '/terminos'];

/** Bloques que aparecen por separado conforme el usuario avanza. Los descendientes de un bloque elegido no se animan aparte. */
const TARGETS = [
  '.grid > *',
  '.section-subtitle',
  'h1', 'h2', 'h3', 'h4',
  'p', 'ul', 'ol',
  'figure', 'img', 'table', 'blockquote', 'form', 'details',
  '.btn-primary', '.btn-outline',
].join(',');

const EXCLUDED = 'nav, header, dialog, [role="dialog"], [data-lightbox], [data-no-reveal], .article-body, .fixed, .sr-only';

/**
 * Revelado progresivo: cada bloque de contenido (títulos, texto, listas, fotografías, tarjetas)
 * entra una sola vez con opacity + transform al llegar a la pantalla; los bloques que aparecen
 * juntos se escalonan 70 ms. Opera sobre el DOM de <main> y el pie para cubrir cada ruta.
 * Lo que ya está visible al cargar no se oculta. Con movimiento reducido, o sin JS, todo se ve completo.
 * También asigna la insignia premium a los íconos decorativos grandes.
 */
export const useScrollReveal = (pathname: string) => {
  useEffect(() => {
    const canAnimate =
      typeof IntersectionObserver !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !NO_REVEAL_PATHS.some((p) => pathname.startsWith(p));

    const seen = new WeakSet<Element>();
    const pending = new Set<HTMLElement>();

    const show = (el: HTMLElement, delay: number) => {
      pending.delete(el);
      observer?.unobserve(el);
      el.style.setProperty('--reveal-delay', `${delay}ms`);
      el.classList.remove('reveal-pending');
      el.classList.add('reveal-in');
      // Al terminar se retiran clase y retraso, para que el elemento recupere sus propias transiciones (hover, sombras).
      window.setTimeout(() => {
        el.style.removeProperty('--reveal-delay');
        el.classList.remove('reveal-in');
      }, 1400);
    };

    const observer: IntersectionObserver | null = canAnimate
      ? new IntersectionObserver(
          (entries) => {
            const ready = entries
              .filter(
                (e) =>
                  e.isIntersecting &&
                  (e.intersectionRatio >= 0.15 || e.intersectionRect.height >= window.innerHeight * 0.15),
              )
              .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
            ready.forEach((e, i) => show(e.target as HTMLElement, Math.min(i, 5) * 70));
          },
          { threshold: [0, 0.05, 0.15], rootMargin: '0px 0px -6% 0px' },
        )
      : null;

    const tagIcons = (root: ParentNode) => {
      root.querySelectorAll<SVGElement>('svg.lucide').forEach((svg) => {
        if (svg.classList.contains('icon-badge')) return;
        const host = svg.closest('a, button');
        if (host && host.getBoundingClientRect().width < 160) return;
        const w = svg.getBoundingClientRect().width;
        if (w >= 32 && w <= 72) svg.classList.add('icon-badge');
      });
    };

    const scan = () => {
      const roots = document.querySelectorAll<HTMLElement>('main, footer');
      tagIcons(document);
      if (!observer) return;
      roots.forEach((root) => {
        root.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
          if (seen.has(el)) return;
          seen.add(el);
          if (el.closest(EXCLUDED)) return;
          if (el.parentElement?.closest('[data-rt]')) return; // ya cubierto por un bloque mayor
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          el.setAttribute('data-rt', '');
          if (rect.top < window.innerHeight * 0.9) return; // ya visible (o ya pasó): no se oculta
          el.classList.add('reveal-pending');
          pending.add(el);
          observer.observe(el);
        });
      });
    };

    // Si el usuario salta (ancla, Fin) y deja bloques por encima de la pantalla, se muestran sin animar.
    let last = 0;
    const flushPassed = () => {
      const now = performance.now();
      if (now - last < 150 || pending.size === 0) return;
      last = now;
      pending.forEach((el) => {
        if (el.getBoundingClientRect().bottom < 0) show(el, 0);
      });
    };
    window.addEventListener('scroll', flushPassed, { passive: true });

    // Pase tras el render de la ruta y pases posteriores para contenido que llega después (blog, imágenes).
    const timers = [60, 700, 1800].map((ms) => window.setTimeout(scan, ms));
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('scroll', flushPassed);
      observer?.disconnect();
    };
  }, [pathname]);
};
