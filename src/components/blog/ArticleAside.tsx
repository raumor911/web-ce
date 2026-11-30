import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, ListTree } from 'lucide-react';
import type { OutlineItem } from '../../lib/articleContext.mjs';

interface Props {
  outline: OutlineItem[];
  showToc: boolean;
}

/**
 * Columna contextual del post: tabla de contenidos.
 * Un solo <aside>: columna fija a la derecha en pantallas anchas; panel plegable en el resto.
 */
export const ArticleAside: React.FC<Props> = ({ outline, showToc }) => {
  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  // Sección activa: la última cuyo encabezado ya pasó bajo el header. Solo lee posiciones; no mueve foco ni scroll.
  useEffect(() => {
    if (!showToc) return;
    const els = outline.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    if (els.length === 0) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      let current: string | null = null;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= 170) current = el.id;
        else break;
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [outline, showToc]);

  // Escape cierra el panel móvil y devuelve el foco al botón.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <aside className="ce-aside" aria-label="Información del artículo" data-no-reveal>
      <button
        ref={toggleRef}
        type="button"
        className="ce-aside__toggle xl:hidden"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="inline-flex items-center gap-2">
          <ListTree className="h-4 w-4" aria-hidden="true" />
          Contenido del artículo
        </span>
        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      <div id={panelId} className={`ce-aside__panel ${open ? 'block' : 'hidden'} xl:block`}>
        {showToc && (
          <nav aria-label="Contenido del artículo" className="ce-aside__block">
            <h2 className="ce-aside__heading">En este post</h2>
            <ol className="ce-aside__toc">
              {outline.map((item) => {
                const current = activeId === item.id;
                return (
                  <li key={item.id} className={item.level === 3 ? 'ce-aside__toc-sub' : undefined}>
                    <a
                      href={`#${item.id}`}
                      aria-current={current ? 'location' : undefined}
                      className={current ? 'is-current' : undefined}
                    >
                      {item.text}
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

      </div>
    </aside>
  );
};
