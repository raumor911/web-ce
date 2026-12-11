import React from 'react';

/** Frontera comercial del producto, visible en hero, matriz, preguntas y formulario. */
export const ScopeNotice: React.FC<{ variant: 'hero' | 'matrix' | 'form' }> = ({ variant }) => {
  const dark = variant === 'hero';
  return (
    <div
      role="note"
      aria-label="Alcance del suministro"
      className={`rounded-sm border p-4 text-sm leading-relaxed ${dark ? 'border-white/25 bg-[#111827]/70 text-slate-100 backdrop-blur-sm' : 'border-slate-300 bg-white text-slate-800'}`}
    >
      <p className={`mb-2 text-xs font-bold uppercase tracking-[0.14em] ${dark ? 'text-[#fdba74]' : 'text-slate-700'}`}>Alcance del suministro</p>
      <ul className="space-y-1">
        <li><strong>Creativos Espacios suministra</strong> el cascarón metálico y las preparaciones acordadas {dark ? 'dentro del alcance' : 'en la cotización'}.</li>
        <li><strong>El cliente aporta</strong> los racks, equipos TI, unidades de climatización, UPS y demás sistemas.</li>
        <li><strong>El cliente o su integrador EPC</strong> instala, conecta, integra y pone en marcha esos equipos.</li>
        {variant !== 'hero' && (
          <li>Las preparaciones para HVAC, eléctrica y tierras se describen como <strong>interfaces del shell</strong>.</li>
        )}
      </ul>
    </div>
  );
};
