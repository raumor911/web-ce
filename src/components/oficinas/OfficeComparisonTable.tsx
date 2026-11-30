import { useId, type ReactNode } from 'react';

interface OfficeComparisonTableProps {
  caption: string;
  columns: readonly [string, ...string[]];
  rows: readonly (readonly [string, ...ReactNode[]])[];
}

export function OfficeComparisonTable({ caption, columns, rows }: OfficeComparisonTableProps) {
  const captionId = useId();
  return (
    <div className="mt-7">
      <p className="mb-2 text-sm text-slate-600 md:hidden">Desplaza la tabla para ver todas las columnas.</p>
      <div
        role="region"
        aria-labelledby={captionId}
        tabIndex={0}
        className="motion-focus overflow-x-auto rounded-sm border border-slate-200 bg-white"
      >
        <table className="w-full min-w-[37rem] border-collapse text-left text-sm">
          <caption id={captionId} className="sr-only">{caption}</caption>
          <thead className="bg-brand-petroleum text-white">
            <tr>
              {columns.map(column => <th key={column} scope="col" className="px-4 py-4">{column}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(([criterion, ...cells]) => (
              <tr key={criterion} className="border-t border-slate-200 odd:bg-slate-50/70">
                <th scope="row" className="w-1/5 px-4 py-4 align-top font-bold text-brand-petroleum">{criterion}</th>
                {cells.map((cell, index) => (
                  <td key={columns[index + 1]} className="px-4 py-4 align-top leading-relaxed text-slate-700">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
