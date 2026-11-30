import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ProjectChapter } from '../../data/proyectosRealizados';
import { getWhatsAppUrl } from '../../config/contact';

/** Puente entre un capítulo y las soluciones existentes: qué se resolvió, qué solución se relaciona, siguiente paso. */
export const ChapterBridge: React.FC<{ chapter: ProjectChapter }> = ({ chapter }) => {
  const { bridge } = chapter;
  // Texto prellenado provisional: pendiente de aprobación comercial (spec §8.4).
  const href = getWhatsAppUrl(`${bridge.cta} (${chapter.title})`);
  return (
    <aside
      aria-label={`De este capítulo a una solución: ${chapter.title}`}
      className="mt-4 grid gap-8 border-l-4 border-brand-orange bg-white p-6 shadow-sm md:grid-cols-3 md:p-8"
    >
      <div>
        <h3 className="mb-2 !font-sans !text-[11px] !font-bold uppercase tracking-[0.2em] text-slate-500">Lo que se resolvió</h3>
        <p className="font-sans text-sm leading-relaxed text-slate-800">{bridge.resolved}</p>
      </div>
      <div>
        <h3 className="mb-2 !font-sans !text-[11px] !font-bold uppercase tracking-[0.2em] text-slate-500">Solución relacionada</h3>
        <ul className="space-y-1 font-sans text-sm">
          {bridge.solutions.map((s) => (
            <li key={s.to}>
              <Link
                to={s.to}
                className="motion-focus inline-flex min-h-[44px] items-center gap-2 font-medium text-brand-petroleum underline decoration-brand-orange decoration-2 underline-offset-4 transition-colors duration-150 hover:text-brand-orange md:min-h-0 md:py-1"
              >
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="mb-2 !font-sans !text-[11px] !font-bold uppercase tracking-[0.2em] text-slate-500">Siguiente paso</h3>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="motion-focus inline-flex min-h-[44px] items-center gap-3 rounded-sm bg-brand-petroleum px-5 py-3 text-left font-sans text-sm font-bold leading-snug text-white transition-colors duration-150 hover:bg-brand-orange active:scale-[0.98]"
        >
          {bridge.cta}
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
};
