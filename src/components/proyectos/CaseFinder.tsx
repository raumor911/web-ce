import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDown } from 'lucide-react';
import { caseFinderOptions } from '../../data/proyectosRealizados';

/** «Encuentra un caso parecido»: tarjetas con fotografía real de fondo que llevan a casos y capítulos existentes. */
export const CaseFinder: React.FC = () => (
  <section aria-labelledby="finder-title" className="border-y border-slate-200 bg-slate-50 py-14 md:py-20">
    <div className="container mx-auto px-6 lg:px-12">
      <div className="mb-8 max-w-2xl">
        <h2 id="finder-title" className="mb-3 !text-2xl leading-tight text-brand-petroleum md:!text-3xl lg:!text-4xl">
          Encuentra un caso parecido
        </h2>
        <p className="font-sans text-base leading-relaxed text-slate-600">
          Elige el tipo de necesidad que más se acerca a la tuya y te llevamos al proyecto.
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {caseFinderOptions.map((o) => {
          const isRoute = o.target.type === 'route';
          const body = (
            <>
              <img
                src={o.image.src}
                alt={o.image.alt}
                width={o.image.width}
                height={o.image.height}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[420ms] ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
              />
              {/* Capa plana para legibilidad del texto sobre la fotografía */}
              <span aria-hidden="true" className="absolute inset-0 bg-brand-petroleum/55 transition-colors duration-[240ms] group-hover:bg-brand-petroleum/70" />
              <span className="relative z-10 flex h-full flex-col justify-end p-5 text-white">
                <span className="mb-2 block font-sans text-lg font-bold leading-snug">{o.label}</span>
                <span className="block font-sans text-sm leading-relaxed text-white/90">
                  {isRoute ? `${o.hint} ${o.target.type === 'route' ? o.target.note : ''}.` : o.hint}
                </span>
                <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                  {isRoute ? 'Ver solución' : 'Ver proyecto'}
                  {isRoute ? (
                    <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
                  ) : (
                    <ArrowDown className="h-4 w-4 transition-transform duration-150 group-hover:translate-y-1" aria-hidden="true" />
                  )}
                </span>
              </span>
            </>
          );
          const cls =
            'motion-focus group relative block min-h-[320px] h-full overflow-hidden rounded-sm bg-brand-petroleum';
          return (
            <li key={o.id}>
              {o.target.type === 'anchor' ? (
                <a href={`#${o.target.id}`} className={cls}>
                  {body}
                </a>
              ) : (
                <Link to={o.target.to} className={cls}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  </section>
);
