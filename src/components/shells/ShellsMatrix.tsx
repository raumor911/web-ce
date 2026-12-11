import React from 'react';
import { PENDING_LABEL, dataSheets, formatConfig, matrixRows, type FormatId } from '../../data/shellsDataCenter';
import { ScopeNotice } from './ScopeNotice';

const FORMATS: FormatId[] = ['10ft', '20ft'];

export const ShellsMatrix: React.FC<{ onConsult: (format: FormatId, location: string) => void }> = ({ onConsult }) => (
  <div>
    <p className="mb-2 text-sm font-semibold text-slate-800 md:hidden">Desliza la tabla en horizontal para ver ambos formatos.</p>
    <div className="overflow-x-auto rounded-sm border border-slate-300 bg-white" role="region" aria-label="Matriz comparativa de formatos, desplazable en horizontal" tabIndex={0}>
      <table className="w-full min-w-[640px] border-collapse text-left text-[15px] text-slate-900">
        <caption className="border-b border-slate-300 bg-slate-100 px-4 py-3 text-left text-base font-bold text-slate-900">
          Matriz comparativa de shells de 10 ft y 20 ft
        </caption>
        <thead>
          <tr className="bg-[#111827] text-white">
            <th scope="col" className="sticky left-0 z-[1] w-[34%] bg-[#111827] px-4 py-3 font-semibold md:static">Atributo</th>
            {FORMATS.map((f) => <th key={f} scope="col" className="px-4 py-3 font-semibold">{formatConfig[f].title}</th>)}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-slate-300">
            <th scope="row" className="sticky left-0 z-[1] bg-slate-50 px-4 py-3 align-top font-semibold md:static">Configuración y visual de referencia</th>
            {FORMATS.map((f) => <td key={f} className="px-4 py-3 align-top">{formatConfig[f].configuration}</td>)}
          </tr>
          {matrixRows.map((row) => (
            <tr key={row.id} className="border-t border-slate-300">
              <th scope="row" className="sticky left-0 z-[1] bg-slate-50 px-4 py-3 align-top font-semibold md:static">
                {row.attribute}
                <span className="mt-1 block text-sm font-normal text-slate-700">{row.detail}</span>
              </th>
              {FORMATS.map((f) => (
                <td key={f} className="px-4 py-3 align-top">
                  {row.values[f] ?? <span className="text-slate-700">{PENDING_LABEL}</span>}
                </td>
              ))}
            </tr>
          ))}
          <tr className="border-t border-slate-300">
            <th scope="row" className="sticky left-0 z-[1] bg-slate-50 px-4 py-3 align-top font-semibold md:static">Ficha técnica en PDF</th>
            {FORMATS.map((f) => {
              const sheet = dataSheets[f];
              return (
                <td key={f} className="px-4 py-3 align-top">
                  {sheet ? (
                    <a href={sheet.url} className="font-semibold text-[#1D4ED8] underline underline-offset-2">
                      Descargar ficha ({sheet.revision}, {sheet.fecha})
                    </a>
                  ) : (
                    <button type="button" onClick={() => onConsult(f, 'matriz-ficha')} className="inline-flex min-h-[44px] items-center rounded-sm border-2 border-slate-900 px-3 font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]">
                      Solicitar ficha técnica
                    </button>
                  )}
                </td>
              );
            })}
          </tr>
          <tr className="border-t border-slate-300">
            <th scope="row" className="sticky left-0 z-[1] bg-slate-50 px-4 py-3 align-top font-semibold md:static">Elegir formato</th>
            {FORMATS.map((f) => (
              <td key={f} className="px-4 py-3 align-top">
                <button type="button" onClick={() => onConsult(f, 'matriz-formato')} className="inline-flex min-h-[44px] items-center rounded-sm bg-[#F97316] px-4 font-bold text-[#111827] hover:bg-[#fb923c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]">
                  Consultar este formato
                </button>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
    <p className="mt-3 text-sm text-slate-700">
      Fuente de ingeniería, revisión, fecha y responsable de aprobación: pendientes. Los valores se publican desde la ficha aprobada de cada formato; mientras tanto, solicita la ficha técnica.
    </p>
    <div className="mt-5"><ScopeNotice variant="matrix" /></div>
  </div>
);
