import React, { useEffect, useRef, useState } from 'react';
import type { ProjectChapter } from '../../data/proyectosRealizados';

/**
 * Índice horizontal de capítulos con indicador de capítulo activo.
 * Anclas reales (funciona sin JS); el estado activo solo observa el scroll, no lo controla.
 */
export const ChapterNav: React.FC<{ chapters: ProjectChapter[] }> = ({ chapters }) => {
  const [active, setActive] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) visible.set(e.target.id, e.intersectionRatio);
          else visible.delete(e.target.id);
        });
        if (visible.size === 0) {
          // Fuera de los capítulos (antes del primero o después del último): sin capítulo activo.
          setActive(null);
          return;
        }
        // El primer capítulo en orden de documento que sigue visible.
        const first = chapters.find((c) => visible.has(c.id));
        if (first) setActive(first.id);
      },
      { rootMargin: '-140px 0px -55% 0px', threshold: [0, 0.01] },
    );
    chapters.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [chapters]);

  // Mantiene visible el capítulo activo en la barra desplazable (móvil), sin mover la página.
  useEffect(() => {
    if (!active || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>('[aria-current="true"]');
    if (!el) return;
    const list = listRef.current;
    const target = el.offsetLeft - (list.clientWidth - el.clientWidth) / 2;
    list.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
  }, [active]);

  return (
    <nav
      aria-label="Capítulos de proyectos realizados"
      className="sticky top-[76px] z-30 border-b border-slate-200 bg-brand-white/95 backdrop-blur-sm"
    >
      <ul
        ref={listRef}
        className="container mx-auto flex gap-1 overflow-x-auto px-4 font-sans text-sm [scrollbar-width:none] lg:px-12 [&::-webkit-scrollbar]:hidden"
      >
        {chapters.map((ch, i) => {
          const isActive = active === ch.id;
          return (
            <li key={ch.id} className="shrink-0">
              <a
                href={`#${ch.id}`}
                aria-current={isActive ? 'true' : undefined}
                className={`motion-focus flex min-h-[44px] items-center gap-2 border-b-2 px-3 font-medium transition-colors duration-150 ${
                  isActive
                    ? 'border-brand-orange text-brand-petroleum'
                    : 'border-transparent text-slate-600 hover:text-brand-petroleum'
                }`}
              >
                <span className={`text-[11px] font-bold tabular-nums ${isActive ? 'text-brand-orange' : 'text-slate-400'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {ch.shortTitle}
                {isActive && <span className="sr-only"> (capítulo actual)</span>}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
