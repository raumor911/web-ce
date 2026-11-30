import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '../Reveal';

/** Enlace de continuidad hacia la página de proyectos realizados (evidencia), sin duplicar su contenido. */
export const ProjectsBridge: React.FC<{
  to?: string;
  title: string;
  text: string;
  linkLabel: string;
}> = ({ to = '/proyectos-realizados-contenedores-modulares/', title, text, linkLabel }) => (
  <Reveal as="section" className="border-y border-brand-gray bg-brand-gray/20 py-14 md:py-20">
    <div className="container mx-auto grid items-center gap-8 px-6 md:grid-cols-[1fr_auto] lg:px-12">
      <div className="max-w-3xl">
        <p className="mb-3 font-sans text-xs font-bold uppercase tracking-[0.25em] text-brand-orange">Evidencia</p>
        <h2 className="mb-4 !text-2xl leading-tight text-brand-petroleum md:!text-3xl lg:!text-4xl">{title}</h2>
        <p className="font-sans text-base leading-relaxed text-brand-graphite md:text-lg">{text}</p>
      </div>
      <Link
        to={to}
        className="btn-outline motion-focus inline-flex items-center justify-center gap-3 whitespace-nowrap"
      >
        {linkLabel}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  </Reveal>
);
