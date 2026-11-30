import React from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Se conservan por compatibilidad: el revelado progresivo lo hace useScrollReveal por bloque. */
  delay?: number;
  section?: boolean;
  as?: 'div' | 'section' | 'li' | 'article';
}

/**
 * Contenedor semántico. La animación de entrada ya no vive aquí: useScrollReveal revela cada bloque
 * interno (títulos, texto, fotos, tarjetas) conforme el usuario avanza, sin animar el contenedor
 * completo ni duplicar efectos.
 */
export const Reveal: React.FC<RevealProps> = ({ children, className = '', as = 'div' }) => {
  const Tag = as as React.ElementType;
  return <Tag className={className}>{children}</Tag>;
};
