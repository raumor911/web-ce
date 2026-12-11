import React, { useId } from 'react';
import { corridors } from '../../data/shellsDataCenter';

/**
 * Esquemas conceptuales (no a escala). Cada uno lleva <title>/<desc>, etiquetas visibles y una lista
 * de texto equivalente debajo, para que el contenido no dependa de la imagen.
 */

const INK = '#111827';
const STEEL = '#334155';
const ORANGE = '#F97316';
const PALE = '#F6F8FA';

const Svg: React.FC<{ title: string; desc: string; children: React.ReactNode; height?: number }> = ({ title, desc, children, height = 200 }) => {
  const id = useId();
  return (
    <svg
      role="img"
      aria-labelledby={`${id}-t ${id}-d`}
      viewBox={`0 0 320 ${height}`}
      className="h-auto w-full"
      fontFamily="Inter, system-ui, sans-serif"
    >
      <title id={`${id}-t`}>{title}</title>
      <desc id={`${id}-d`}>{desc}</desc>
      <rect width="320" height={height} fill={PALE} />
      {children}
    </svg>
  );
};

const Legend: React.FC<{ items: string[] }> = ({ items }) => (
  <ul className="mt-3 space-y-1 text-sm text-slate-700">
    {items.map((item) => (
      <li key={item} className="flex gap-2">
        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-[#F97316]" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

export const EpcDiagram: React.FC = () => (
  <figure>
    <Svg
      title="Vista explotada del shell para integradores EPC"
      desc="Tres capas apiladas: la envolvente del shell, las preparaciones acordadas y, con línea punteada, los equipos ilustrativos a cargo del cliente."
    >
      <rect x="40" y="132" width="240" height="44" fill="#fff" stroke={INK} strokeWidth="2" />
      <text x="160" y="159" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK}>Envolvente</text>
      <path d="M60 120 V102 M160 120 V102 M260 120 V102" stroke={STEEL} strokeWidth="1.5" strokeDasharray="3 3" />
      <rect x="40" y="76" width="240" height="26" fill="#fff" stroke={ORANGE} strokeWidth="2" />
      <text x="160" y="94" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>Preparaciones acordadas</text>
      <path d="M60 66 V48 M160 66 V48 M260 66 V48" stroke={STEEL} strokeWidth="1.5" strokeDasharray="3 3" />
      <rect x="40" y="14" width="240" height="34" fill="none" stroke={STEEL} strokeWidth="2" strokeDasharray="6 4" />
      <text x="160" y="35" textAnchor="middle" fontSize="12.5" fill={INK}>Equipos ilustrativos a cargo del cliente</text>
    </Svg>
    <Legend items={['Envolvente: cascarón metálico sobre base contenedor.', 'Preparaciones acordadas: interfaces del shell, según la cotización.', 'Equipos ilustrativos a cargo del cliente o de su integrador.']} />
    <figcaption className="mt-2 text-xs text-slate-600">Esquema conceptual, no a escala.</figcaption>
  </figure>
);

export const RelocationDiagram: React.FC = () => {
  const steps = ['Origen', 'Destino', 'Recepción', 'Maniobras', 'Servicios'];
  return (
    <figure>
      <Svg
        title="Oficina reubicable y shell técnico en un despliegue coordinado"
        desc="Dos módulos con alcances diferenciados, una oficina reubicable y un shell técnico, sobre una línea de tiempo sin duraciones: origen, destino, recepción, maniobras y servicios."
      >
        <rect x="28" y="22" width="120" height="64" fill="#fff" stroke={INK} strokeWidth="2" />
        <text x="88" y="52" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>Oficina</text>
        <text x="88" y="70" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>reubicable</text>
        <rect x="172" y="22" width="120" height="64" fill="#fff" stroke={ORANGE} strokeWidth="2" />
        <text x="232" y="52" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>Shell</text>
        <text x="232" y="70" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>técnico</text>
        <path d="M24 134 H296" stroke={STEEL} strokeWidth="2" />
        {steps.map((label, i) => {
          const x = 36 + i * 62;
          return (
            <g key={label}>
              <circle cx={x} cy="134" r="6" fill={i === 1 ? ORANGE : INK} />
              <text x={x} y="160" textAnchor="middle" fontSize="11.5" fill={INK}>{label}</text>
            </g>
          );
        })}
        <text x="160" y="190" textAnchor="middle" fontSize="11.5" fill={STEEL}>Línea de tiempo sin duraciones</text>
      </Svg>
      <Legend items={['Dos módulos con alcances y servicios diferenciados.', 'Secuencia por módulo: origen (si aplica), destino, recepción, maniobras y servicios.']} />
      <figcaption className="mt-2 text-xs text-slate-600">Esquema conceptual, sin duraciones ni plazos.</figcaption>
    </figure>
  );
};

export const PlantDiagram: React.FC = () => (
  <figure>
    <Svg
      title="Shell técnico junto a un recinto existente en una planta activa"
      desc="Un recinto existente de la planta, un shell técnico de 10 o 20 ft contiguo a él y, con línea punteada, una partición interior sujeta a validación."
    >
      <rect x="20" y="24" width="190" height="150" fill="#fff" stroke={INK} strokeWidth="2" />
      <text x="115" y="50" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>Recinto existente</text>
      <text x="115" y="68" textAnchor="middle" fontSize="12" fill={INK}>de la planta</text>
      <path d="M115 90 V174" stroke={STEEL} strokeWidth="1.5" strokeDasharray="5 4" />
      <text x="62" y="136" textAnchor="middle" fontSize="11.5" fill={STEEL}>Zona A</text>
      <text x="168" y="136" textAnchor="middle" fontSize="11.5" fill={STEEL}>Zona B</text>
      <text x="115" y="160" textAnchor="middle" fontSize="11" fill={STEEL}>Partición sujeta a validación</text>
      <rect x="222" y="62" width="78" height="74" fill="#fff" stroke={ORANGE} strokeWidth="2.5" />
      <text x="261" y="94" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>Shell</text>
      <text x="261" y="112" textAnchor="middle" fontSize="12" fill={INK}>10 o 20 ft</text>
    </Svg>
    <Legend items={['Shell técnico de 10 o 20 ft en relación con el recinto existente.', 'Si se evalúa una partición interior, el esquema de zonas queda sujeto a validación.']} />
    <figcaption className="mt-2 text-xs text-slate-600">Esquema conceptual, no a escala.</figcaption>
  </figure>
);

export const CorridorsDiagram: React.FC = () => {
  const hub = { x: 160, y: 96 };
  const nodes = [
    { label: 'Querétaro', x: 160, y: 28 },
    { label: 'Bajío', x: 262, y: 70 },
    { label: 'Monterrey', x: 262, y: 150 },
    { label: 'Guadalajara', x: 58, y: 150 },
  ];
  return (
    <figure>
      <Svg
        title="Corredores para evaluación logística"
        desc="Esquema no geográfico con CDMX y Estado de México al centro y cuatro corredores: Querétaro, Bajío, Monterrey y Guadalajara."
        height={190}
      >
        {nodes.map((n) => (
          <path key={n.label} d={`M${hub.x} ${hub.y} L${n.x} ${n.y}`} stroke={STEEL} strokeWidth="1.5" />
        ))}
        <rect x="100" y="78" width="120" height="36" fill="#fff" stroke={ORANGE} strokeWidth="2" />
        <text x="160" y="94" textAnchor="middle" fontSize="12" fontWeight="700" fill={INK}>CDMX / Estado</text>
        <text x="160" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill={INK}>de México</text>
        {nodes.map((n) => (
          <g key={`n-${n.label}`}>
            <rect x={n.x - 44} y={n.y - 14} width="88" height="28" fill="#fff" stroke={INK} strokeWidth="1.5" />
            <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="12" fill={INK}>{n.label}</text>
          </g>
        ))}
      </Svg>
      <ul className="mt-3 grid grid-cols-1 gap-1 text-sm text-slate-700 sm:grid-cols-2">
        {corridors.map((c) => (
          <li key={c} className="flex gap-2">
            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-[#F97316]" />
            <span>{c}</span>
          </li>
        ))}
      </ul>
      <figcaption className="mt-2 text-xs text-slate-600">
        Esquema no geográfico de corredores para evaluación logística. No representa plantas, sucursales ni despliegues.
      </figcaption>
    </figure>
  );
};
