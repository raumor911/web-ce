import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getWhatsAppUrl } from '../../config/contact';
import { officeModelPath } from '../../lib/officeCatalog.mjs';
import type { OfficeModel } from '../../types/semantic';

const teamRanges = [
  { value: '1-4', label: '1–4', min: 1, max: 4 },
  { value: '5-10', label: '5–10', min: 5, max: 10 },
  { value: '11-18', label: '11–18', min: 11, max: 18 },
  { value: '18+', label: 'Más de 18', min: 19, max: Infinity },
] as const;

const areas = [
  { value: 'bathroom', label: 'Medio baño' },
  { value: 'private-office', label: 'Privado gerencial' },
  { value: 'meeting-room', label: 'Sala de juntas' },
] as const;

const modes = [
  { value: 'rental', label: 'Renta' },
  { value: 'sale', label: 'Venta' },
] as const;

interface Selection {
  team: (typeof teamRanges)[number];
  mode: (typeof modes)[number]['label'];
  areas: string[];
  location: string;
}

const inputClass = 'motion-focus mt-2 min-h-11 w-full rounded-sm border border-slate-400 bg-white px-3 py-2 text-base text-brand-petroleum';

export function OfficeConfigurationGuide({ models }: { models: readonly OfficeModel[] }) {
  const [selection, setSelection] = useState<Selection | null>(null);
  const [location, setLocation] = useState('');

  const updateResult = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const team = teamRanges.find(range => range.value === values.get('team'));
    const mode = modes.find(option => option.value === values.get('mode'));
    if (!team || !mode) return;

    const areaValues = values.getAll('areas');
    setSelection({
      team,
      mode: mode.label,
      areas: areas.filter(area => areaValues.includes(area.value)).map(area => area.label),
      location: location.trim(),
    });
  };

  const examples = selection ? models.filter(model =>
    model.people >= selection.team.min && model.people <= selection.team.max,
  ) : [];
  const quoteMessage = selection && [
    'Hola, quiero cotizar una oficina móvil en contenedor.',
    `Modalidad: ${selection.mode}.`,
    `Número de personas: ${selection.team.label}.`,
    `Áreas adicionales: ${selection.areas.join(', ') || 'sin seleccionar'}.`,
    `Ubicación: ${selection.location || 'por definir en CDMX o Zona Metropolitana'}.`,
    '¿Pueden revisar la distribución y viabilidad de entrega?',
  ].join('\n');

  return (
    <section id="orientador" aria-labelledby="orientador-titulo" className="scroll-mt-28 bg-slate-100 py-14 md:py-20">
      <div className="container mx-auto px-6 lg:px-12">
        <h2 id="orientador-titulo" className="section-title max-w-3xl">Calcula qué tamaño de oficina móvil podrías necesitar</h2>
        <p id="orientador-nota" className="mb-7 max-w-3xl text-slate-700">
          Consulta las capacidades que documenta el catálogo. El resultado es orientativo y requiere validación técnica para dimensionar el espacio y preparar una cotización.
        </p>

        <div className="grid items-start gap-6 lg:grid-cols-2" data-no-reveal>
          <form
            aria-labelledby="orientador-titulo"
            aria-describedby="orientador-nota"
            onSubmit={updateResult}
            onChange={() => setSelection(null)}
            className="min-w-0 space-y-6 rounded-sm border border-slate-200 bg-white p-5 sm:p-7"
          >
            <label className="block text-sm font-bold text-brand-petroleum">
              Número de personas
              <select name="team" className={inputClass} defaultValue="" required>
                <option value="" disabled>Selecciona un rango</option>
                {teamRanges.map(range => <option key={range.value} value={range.value}>{range.label}</option>)}
              </select>
            </label>

            <fieldset>
              <legend className="mb-2 text-sm font-bold text-brand-petroleum">Áreas adicionales <span className="font-normal text-slate-600">(opcional)</span></legend>
              {areas.map(area => (
                <label key={area.value} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-700">
                  <input className="motion-focus h-4 w-4 accent-brand-petroleum" type="checkbox" name="areas" value={area.value} />
                  {area.label}
                </label>
              ))}
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm font-bold text-brand-petroleum">Modalidad</legend>
              <div className="flex flex-wrap gap-x-8">
                {modes.map(mode => (
                  <label key={mode.value} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-700">
                    <input className="motion-focus h-4 w-4 accent-brand-petroleum" type="radio" name="mode" value={mode.value} required />
                    {mode.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="block text-sm font-bold text-brand-petroleum">
              Colonia, alcaldía o municipio <span className="font-normal text-slate-600">(opcional)</span>
              <input
                className={inputClass}
                type="text"
                maxLength={100}
                value={location}
                onChange={event => setLocation(event.target.value)}
              />
            </label>

            <button className="btn-outline w-full sm:w-auto" type="submit">Ver orientación</button>
          </form>

          <div className="min-w-0 rounded-sm border border-slate-200 bg-white p-5 sm:p-7">
            <div role="status" aria-atomic="true">
              <h3 className="mb-3 !text-2xl text-brand-petroleum">{selection ? 'Requiere evaluación técnica' : 'Orientación del catálogo'}</h3>
              {selection ? (
                <p className="break-words text-slate-700">
                  {selection.mode} · {selection.team.label} personas
                  {selection.areas.length ? ` · ${selection.areas.join(', ')}` : ''}
                  {selection.location ? ` · ${selection.location}` : ''}.
                  {' '}{examples.length ? 'Consulta las capacidades publicadas dentro del intervalo.' : 'El catálogo estándar no documenta una capacidad dentro de ese intervalo.'}
                </p>
              ) : (
                <p className="text-slate-700">Selecciona el tamaño del equipo y la modalidad para consultar referencias del catálogo.</p>
              )}
            </div>
            {selection && (
              <>
                {examples.length > 0 && (
                  <ul className="my-4 divide-y divide-slate-200 border-y border-slate-200">
                    {examples.map(model => (
                      <li key={model.id}>
                        <Link to={officeModelPath(model)} className="motion-focus block min-h-11 py-3 text-sm font-semibold text-brand-petroleum underline decoration-brand-orange underline-offset-4">
                          {model.name} · {model.people} personas · {model.areaM2.toFixed(2)} m²
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="my-5 text-sm leading-relaxed text-slate-700">
                  Resultado orientativo. El dimensionamiento de ingeniería y la cotización requieren revisar el sitio, la distribución y las áreas adicionales. CE confirma disponibilidad, precio y plazos al cotizar.
                </p>
                <a href={getWhatsAppUrl(quoteMessage || undefined)} target="_blank" rel="noopener noreferrer" className="btn-primary inline-flex max-w-full items-center justify-center gap-3 text-brand-petroleum hover:text-white">
                  Cotizar esta configuración <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
