import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ESTADOS, OPTIONS, SUMMARY_MAX, applyPreset, buildPayload, changeMotivo, contentFingerprint, emptyForm,
  interpretResponse, newRequestId, planAttempt, resolveRoute, validateContact, validateProject,
  type FieldErrors, type Option, type ShellsFormState,
} from '../../lib/shellsForm.mjs';
import { trackShellsEvent } from '../../lib/shellsAnalytics';
import { ScopeNotice } from './ScopeNotice';

export interface PresetEvent {
  seq: number;
  preset: Partial<ShellsFormState> & { caso?: string };
  location: string;
}

// Mismo receptor PHP que Contacto: el script reconoce el contrato shells-v1 y responde con un folio.
const ENDPOINT = (import.meta.env.VITE_SHELLS_ENDPOINT as string | undefined) ?? '/formulario-creativosespacios.php';
const STEP1_FIELDS = ['perfil', 'motivo', 'sector', 'estado', 'municipio', 'formato', 'cantidad', 'uso', 'etapa', 'fecha', 'alcance', 'resumen', 'ventana'];

const inputCls =
  'min-h-[44px] w-full rounded-sm border border-slate-400 bg-white px-3 py-2 text-base text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] aria-[invalid=true]:border-red-700';
const labelCls = 'mb-1.5 block text-sm font-semibold text-slate-900';
const hintCls = 'mb-1.5 text-sm text-slate-700';
const errCls = 'mt-1.5 text-sm font-medium text-red-800';

const fid = (name: string) => `shells-${name}`;

const Field: React.FC<{ name: string; label: string; required?: boolean; hint?: string; error?: string; children: (p: { id: string; describedBy?: string; invalid: boolean }) => React.ReactNode }> = ({ name, label, required, hint, error, children }) => {
  const id = fid(name);
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div>
      <label htmlFor={id} className={labelCls}>
        {label} <span className="font-normal text-slate-700">({required ? 'obligatorio' : 'opcional'})</span>
      </label>
      {hint && <p id={`${id}-hint`} className={hintCls}>{hint}</p>}
      {children({ id, describedBy, invalid: Boolean(error) })}
      {error && <p id={`${id}-err`} className={errCls}>{error}</p>}
    </div>
  );
};

const Select: React.FC<{ name: string; label: string; options: Option[] | string[]; value: string; onChange: (v: string) => void; required?: boolean; error?: string; hint?: string; placeholder?: string }> = ({ name, label, options, value, onChange, required, error, hint, placeholder = 'Selecciona una opción' }) => (
  <Field name={name} label={label} required={required} error={error} hint={hint}>
    {({ id, describedBy, invalid }) => (
      <select id={id} name={name} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} aria-describedby={describedBy} aria-required={required} className={inputCls}>
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const opt = typeof o === 'string' ? { value: o, label: o } : o;
          return <option key={opt.value} value={opt.value}>{opt.label}</option>;
        })}
      </select>
    )}
  </Field>
);

const TextInput: React.FC<{ name: string; label: string; value: string; onChange: (v: string) => void; required?: boolean; error?: string; hint?: string; type?: string; autoComplete?: string; maxLength?: number; inputMode?: 'numeric' | 'tel' | 'email' | 'text'; placeholder?: string }> = ({ name, label, value, onChange, required, error, hint, type = 'text', autoComplete, maxLength, inputMode, placeholder }) => (
  <Field name={name} label={label} required={required} error={error} hint={hint}>
    {({ id, describedBy, invalid }) => (
      <input id={id} name={name} type={type} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} aria-describedby={describedBy} aria-required={required} autoComplete={autoComplete} maxLength={maxLength} inputMode={inputMode} placeholder={placeholder} className={inputCls} />
    )}
  </Field>
);

const Choice: React.FC<{ name: string; legend: string; options: Option[]; value: string; onChange: (v: string) => void; required?: boolean; error?: string; hint?: string }> = ({ name, legend, options, value, onChange, required, error, hint }) => {
  const id = fid(name);
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset aria-describedby={describedBy} id={id} tabIndex={-1}>
      <legend className={labelCls}>{legend} <span className="font-normal text-slate-700">({required ? 'obligatorio' : 'opcional'})</span></legend>
      {hint && <p id={`${id}-hint`} className={hintCls}>{hint}</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((o) => (
          <label key={o.value} className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-sm border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 has-[:checked]:border-slate-900 has-[:checked]:bg-slate-100">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="h-5 w-5 accent-[#111827]" aria-invalid={Boolean(error)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      {error && <p id={`${id}-err`} className={errCls}>{error}</p>}
    </fieldset>
  );
};

export const ShellsForm: React.FC<{ presetEvent: PresetEvent | null }> = ({ presetEvent }) => {
  const [form, setForm] = useState<ShellsFormState>(emptyForm);
  const [step, setStep] = useState<1 | 2>(1);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notices, setNotices] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false); // evita envíos repetidos aunque el estado aún no se haya pintado
  const [banner, setBanner] = useState<{ tone: 'error' | 'warn'; text: string } | null>(null);
  const [confirmed, setConfirmed] = useState<{ folio: string; ficha: boolean } | null>(null);
  const [localReview, setLocalReview] = useState<{ payload: unknown; route: ReturnType<typeof resolveRoute> } | null>(null);
  const attempt = useRef<{ id: string; fingerprint: string; uncertain: boolean } | null>(null);
  const started = useRef(false);
  const ctaLocation = useRef('formulario');
  const summaryRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const wasApplied = useRef(0);

  const clearError = (key: string) =>
    setErrors((e) => (key in e ? Object.fromEntries(Object.entries(e).filter(([k]) => k !== key)) : e));

  const set = <K extends keyof ShellsFormState>(key: K, value: ShellsFormState[K]) => {
    if (!started.current) {
      started.current = true;
      trackShellsEvent('shells_form_start', { perfil: form.perfil, caso: form.caso, formato: form.formato, ubicacion_cta: ctaLocation.current });
    }
    setForm((f) => ({ ...f, [key]: value }));
    clearError(key as string);
  };

  // Un CTA propone valores; todo sigue editable y lo ya capturado se conserva.
  useEffect(() => {
    if (!presetEvent || presetEvent.seq === wasApplied.current) return;
    wasApplied.current = presetEvent.seq;
    ctaLocation.current = presetEvent.location;
    const result = applyPreset(form, presetEvent.preset);
    setForm(result.form);
    setNotices(result.notices);
    setStep(1);
    setErrors({});
    setConfirmed(null);
    setLocalReview(null);
    setBanner(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetEvent]);

  useEffect(() => {
    if (confirmed) statusRef.current?.focus();
  }, [confirmed]);

  const showErrors = (errs: FieldErrors) => {
    setErrors(errs);
    requestAnimationFrame(() => summaryRef.current?.focus());
  };

  const goNext = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateProject(form);
    if (Object.keys(errs).length) return showErrors(errs);
    setErrors({});
    setStep(2);
    requestAnimationFrame(() => document.getElementById(fid('nombre'))?.focus());
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingRef.current) return;
    const projectErrors = validateProject(form);
    const contactErrors = validateContact(form);
    if (Object.keys(projectErrors).length) {
      setStep(1);
      return showErrors({ ...projectErrors, ...contactErrors });
    }
    if (Object.keys(contactErrors).length) return showErrors(contactErrors);

    const draft = buildPayload(form, { solicitudId: 'pendiente', atribucion: { cta: ctaLocation.current } });
    const fingerprint = contentFingerprint(draft);
    const plan = planAttempt(attempt.current, fingerprint, newRequestId());
    const payload = { ...draft, solicitud_id: plan.id };
    setBanner(plan.mayDuplicate ? { tone: 'warn', text: 'Cambiaste tus datos después de un envío que no pudimos confirmar. Es posible que ya exista una solicitud anterior; esta se registrará por separado.' } : null);
    attempt.current = { id: plan.id, fingerprint, uncertain: false };

    if (!ENDPOINT) {
      // Sin receptor aprobado no hay registro persistente: no se genera folio ni se confirma nada.
      setLocalReview({ payload, route: resolveRoute(form) });
      return;
    }

    sendingRef.current = true;
    setSending(true);
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 20000);
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      let body: unknown = null;
      try { body = await response.json(); } catch { body = null; }
      const result = interpretResponse(response.status, body);
      if (result.kind === 'confirmado') {
        trackShellsEvent('shells_form_submit_confirmed', { perfil: form.perfil, caso: form.caso, formato: form.formato, ubicacion_cta: ctaLocation.current });
        setConfirmed({ folio: result.folio, ficha: form.motivo === 'ficha' });
        attempt.current = null;
        started.current = false;
        setForm(emptyForm());
        setStep(1);
        setErrors({});
        setBanner(null);
      } else if (result.kind === 'campos') {
        const fieldErrors = Object.fromEntries(Object.entries(result.errors).map(([k, v]) => [k, String(v)]));
        if (Object.keys(fieldErrors).some((k) => STEP1_FIELDS.includes(k))) setStep(1);
        showErrors(fieldErrors);
      } else {
        attempt.current = { id: plan.id, fingerprint, uncertain: result.kind === 'incierto' };
        setBanner({ tone: 'error', text: result.mensaje });
      }
    } catch {
      attempt.current = { id: plan.id, fingerprint, uncertain: true };
      setBanner({ tone: 'error', text: 'No pudimos confirmar la recepción. Tus datos siguen aquí: puedes reintentar sin generar otra solicitud.' });
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  if (confirmed) {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="rounded-sm border-2 border-emerald-700 bg-emerald-50 p-6 text-slate-900">
        <h3 className="text-xl font-bold">Solicitud recibida</h3>
        <p className="mt-3 text-base">Recibimos tu solicitud con el folio <strong className="font-mono text-lg">{confirmed.folio}</strong>. Revisaremos el alcance y te contactaremos al correo indicado.</p>
        {confirmed.ficha && <p className="mt-2 text-base">Te contactaremos sobre la ficha solicitada.</p>}
        <button type="button" onClick={() => setConfirmed(null)} className="mt-5 inline-flex min-h-[44px] items-center rounded-sm border border-slate-900 px-4 text-base font-semibold text-slate-900 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]">
          Enviar otra solicitud
        </button>
      </div>
    );
  }

  const errorEntries = Object.entries(errors);
  const showConditional = form.perfil !== '' && form.perfil !== 'indefinido';

  return (
    <form onSubmit={step === 1 ? goNext : submit} noValidate aria-label="Solicitud de ficha técnica, cotización o alianza EPC" className="space-y-8">
      <div>
        <p className="text-base text-slate-800">
          Envíanos el uso previsto, la ubicación y la etapa de tu proyecto. Con esos datos podemos revisar qué formato y qué grado de preparación conviene cotizar.
        </p>
        <ol className="mt-5 flex gap-3" aria-label="Progreso del formulario">
          {['Proyecto', 'Datos de contacto'].map((label, i) => (
            <li key={label} aria-current={step === i + 1 ? 'step' : undefined} className={`flex-1 border-t-4 pt-2 text-sm font-semibold ${step >= i + 1 ? 'border-[#F97316] text-slate-900' : 'border-slate-300 text-slate-600'}`}>
              Paso {i + 1} de 2: {label}
            </li>
          ))}
        </ol>
      </div>

      {notices.map((n) => (
        <p key={n} role="status" className="rounded-sm border border-sky-700 bg-sky-50 p-3 text-sm text-slate-900">{n}</p>
      ))}

      <div ref={summaryRef} tabIndex={-1} role={errorEntries.length ? 'alert' : undefined} className={errorEntries.length ? 'rounded-sm border-2 border-red-700 bg-red-50 p-4 text-slate-900' : 'sr-only'}>
        {errorEntries.length > 0 && (
          <>
            <p className="font-bold">Revisa {errorEntries.length === 1 ? 'este campo' : `estos ${errorEntries.length} campos`}:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {errorEntries.map(([name, msg]) => (
                <li key={name}><a href={`#${fid(name)}`} className="underline underline-offset-2" onClick={(ev) => { ev.preventDefault(); document.getElementById(fid(name))?.focus(); }}>{msg}</a></li>
              ))}
            </ul>
          </>
        )}
      </div>

      {banner && (
        <p role="alert" className={`rounded-sm border-2 p-4 text-base ${banner.tone === 'warn' ? 'border-amber-700 bg-amber-50' : 'border-red-700 bg-red-50'} text-slate-900`}>{banner.text}</p>
      )}

      {step === 1 && (
        <section aria-labelledby="shells-paso-1" className="space-y-6">
          <h3 id="shells-paso-1" className="text-2xl font-bold text-slate-900">Proyecto</h3>
          <Choice name="perfil" legend="Perfil del proyecto" options={OPTIONS.perfil} value={form.perfil} onChange={(v) => set('perfil', v)} required error={errors.perfil} />
          <Choice name="motivo" legend="Qué necesitas" options={OPTIONS.motivo} value={form.motivo} required error={errors.motivo}
            hint="Si eliges Alianza / homologación EPC, propondremos el perfil Integrador; podrás cambiarlo."
            onChange={(v) => { const r = changeMotivo(form, v); setForm(r.form); setNotices(r.notices); clearError('motivo'); }} />

          <div className="grid gap-6 md:grid-cols-2">
            <Select name="sector" label="Sector" options={OPTIONS.sector} value={form.sector} onChange={(v) => set('sector', v)} error={errors.sector} />
            <Select name="estado" label="Estado" options={ESTADOS} value={form.estado} onChange={(v) => set('estado', v)} required error={errors.estado} />
            <TextInput name="municipio" label="Municipio o alcaldía" value={form.municipio} onChange={(v) => set('municipio', v)} error={errors.municipio} autoComplete="address-level2" maxLength={120}
              required={form.motivo === 'cotizacion' && form.estado !== '' && form.estado !== 'Por definir / varias sedes'}
              hint="Obligatorio para cotizar una sede identificada. Si la sede aún se define, acepta el caso y lo marcamos para completar." />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Choice name="formato" legend="Formato" options={OPTIONS.formato} value={form.formato} onChange={(v) => set('formato', v)} error={errors.formato} />
            <TextInput name="cantidad" label="Cantidad" value={form.cantidad} onChange={(v) => set('cantidad', v.replace(/[^\d]/g, ''))} error={errors.cantidad} inputMode="numeric" maxLength={4} hint="Número entero positivo. Déjalo vacío si está por definir." />
          </div>

          <fieldset id={fid('uso')} tabIndex={-1} aria-describedby={errors.uso ? `${fid('uso')}-err` : undefined}>
            <legend className={labelCls}>Uso <span className="font-normal text-slate-700">(obligatorio, puedes elegir varios)</span></legend>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {OPTIONS.uso.map((o) => (
                <label key={o.value} className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-sm border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 has-[:checked]:border-slate-900 has-[:checked]:bg-slate-100">
                  <input type="checkbox" checked={form.uso.includes(o.value)} className="h-5 w-5 accent-[#111827]"
                    onChange={(ev) => set('uso', ev.target.checked ? [...form.uso, o.value] : form.uso.filter((u) => u !== o.value))} />
                  <span>{o.label}</span>
                </label>
              ))}
            </div>
            {errors.uso && <p id={`${fid('uso')}-err`} className={errCls}>{errors.uso}</p>}
          </fieldset>

          <div className="grid gap-6 md:grid-cols-2">
            <Select name="etapa" label="Etapa" options={OPTIONS.etapa} value={form.etapa} onChange={(v) => set('etapa', v)} required error={errors.etapa} />
            <TextInput name="fecha" label="Fecha objetivo" value={form.fecha} onChange={(v) => set('fecha', v)} error={errors.fecha} type="month" placeholder="AAAA-MM" hint="Mes y año (AAAA-MM). Déjalo vacío si está por definir." />
            <Select name="alcance" label="Alcance" options={OPTIONS.alcance} value={form.alcance} onChange={(v) => set('alcance', v)} />
          </div>

          {showConditional && (
            <fieldset className="space-y-6 rounded-sm border border-slate-300 bg-slate-50 p-4" aria-label="Datos adicionales según tu perfil">
              <legend className="px-1 text-sm font-bold text-slate-900">Datos adicionales de tu perfil (opcionales)</legend>
              {form.perfil === 'integrador' && (
                <div className="grid gap-6 md:grid-cols-3">
                  <Select name="rol" label="Rol del integrador" options={OPTIONS.rol} value={form.rol} onChange={(v) => set('rol', v)} />
                  <Select name="dbd" label="Estado del DBD" options={OPTIONS.dbd} value={form.dbd} onChange={(v) => set('dbd', v)} />
                  <Select name="integracion" label="Alcance de integración" options={OPTIONS.integracion} value={form.integracion} onChange={(v) => set('integracion', v)} />
                </div>
              )}
              {form.perfil === 'relocalizacion' && (
                <div className="grid gap-6 md:grid-cols-2">
                  <TextInput name="destino" label="Destino" value={form.destino} onChange={(v) => set('destino', v)} maxLength={120} />
                  <TextInput name="origen" label="Origen" value={form.origen} onChange={(v) => set('origen', v)} maxLength={120} />
                  <Select name="necesidad" label="Necesidad" options={OPTIONS.necesidad} value={form.necesidad} onChange={(v) => set('necesidad', v)} />
                  <TextInput name="ventana" label="Ventana objetivo" value={form.ventana} onChange={(v) => set('ventana', v)} type="month" error={errors.ventana} placeholder="AAAA-MM" />
                </div>
              )}
              {form.perfil === 'planta' && (
                <div className="grid gap-6 md:grid-cols-3">
                  <Select name="tipoUso" label="Tipo de uso" options={OPTIONS.tipoUso} value={form.tipoUso} onChange={(v) => set('tipoUso', v)} />
                  <TextInput name="ventanaAcceso" label="Ventana de acceso" value={form.ventanaAcceso} onChange={(v) => set('ventanaAcceso', v)} maxLength={120} />
                  <Select name="restriccion" label="Restricción operativa general" options={OPTIONS.restriccion} value={form.restriccion} onChange={(v) => set('restriccion', v)} />
                </div>
              )}
            </fieldset>
          )}

          <Field name="resumen" label="Resumen del proyecto" error={errors.resumen}
            hint={`Hasta ${SUMMARY_MAX} caracteres. No incluyas planos, DBD ni información confidencial: tu responsable comercial te indicará un canal privado para compartirlos.`}>
            {({ id, describedBy, invalid }) => (
              <>
                <textarea id={id} name="resumen" rows={4} value={form.resumen} maxLength={SUMMARY_MAX + 200} onChange={(e) => set('resumen', e.target.value)} aria-invalid={invalid} aria-describedby={describedBy} className={`${inputCls} leading-relaxed`} />
                <p className="mt-1 text-right text-sm text-slate-700" aria-live="off">{form.resumen.length} / {SUMMARY_MAX}</p>
              </>
            )}
          </Field>

          <button type="submit" className="inline-flex min-h-[48px] items-center justify-center rounded-sm bg-[#F97316] px-8 text-base font-bold text-[#111827] hover:bg-[#fb923c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]">
            Continuar a datos de contacto
          </button>
        </section>
      )}

      {step === 2 && (
        <section aria-labelledby="shells-paso-2" className="space-y-6">
          <h3 id="shells-paso-2" className="text-2xl font-bold text-slate-900">Datos de contacto</h3>
          <div className="grid gap-6 md:grid-cols-2">
            <TextInput name="nombre" label="Nombre" value={form.nombre} onChange={(v) => set('nombre', v)} required error={errors.nombre} autoComplete="name" maxLength={120} />
            <TextInput name="empresa" label="Empresa" value={form.empresa} onChange={(v) => set('empresa', v)} required error={errors.empresa} autoComplete="organization" maxLength={160} />
            <TextInput name="correo" label="Correo de trabajo" value={form.correo} onChange={(v) => set('correo', v)} required error={errors.correo} type="email" autoComplete="email" inputMode="email" maxLength={254} />
            <TextInput name="cargo" label="Cargo o área" value={form.cargo} onChange={(v) => set('cargo', v)} autoComplete="organization-title" maxLength={120} />
            <Select name="medio" label="Medio preferido" options={OPTIONS.medio} value={form.medio} onChange={(v) => set('medio', v || 'correo')} placeholder="Correo (predeterminado)" />
            <TextInput name="telefono" label="Teléfono" value={form.telefono} onChange={(v) => set('telefono', v)} error={errors.telefono} type="tel" autoComplete="tel" inputMode="tel" maxLength={30}
              required={form.medio === 'llamada'} hint={form.medio === 'llamada' ? 'Lo necesitamos para llamarte.' : undefined} />
          </div>

          <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
            <label htmlFor={fid('website')}>No rellenar este campo</label>
            <input id={fid('website')} name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} />
          </div>

          <ScopeNotice variant="form" />

          <div>
            <label className="flex min-h-[44px] cursor-pointer items-start gap-3 text-base text-slate-900">
              <input id={fid('privacidad')} type="checkbox" checked={form.privacidad} onChange={(e) => set('privacidad', e.target.checked)} aria-invalid={Boolean(errors.privacidad)} aria-describedby={errors.privacidad ? `${fid('privacidad')}-err` : undefined} className="mt-1 h-5 w-5 flex-none accent-[#111827]" />
              <span>
                Leí el <Link to="/privacidad/" className="font-semibold text-[#1D4ED8] underline underline-offset-2">aviso de privacidad</Link> de Creativos Espacios y acepto que uses mis datos para atender esta solicitud <span className="font-normal text-slate-700">(obligatorio)</span>.
              </span>
            </label>
            {errors.privacidad && <p id={`${fid('privacidad')}-err`} className={errCls}>{errors.privacidad}</p>}
            <p className="mt-2 text-sm text-slate-700">Usaremos tus datos solo para responder esta solicitud. Para DBD, planos y documentación de infraestructura crítica, tu responsable comercial te compartirá un canal privado.</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => { setStep(1); setErrors({}); }} className="inline-flex min-h-[48px] items-center rounded-sm border-2 border-slate-900 px-6 text-base font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]">
              Volver a proyecto
            </button>
            <button type="submit" disabled={sending} className="inline-flex min-h-[48px] items-center justify-center rounded-sm bg-[#F97316] px-8 text-base font-bold text-[#111827] hover:bg-[#fb923c] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]">
              {sending ? 'Enviando…' : 'Enviar solicitud'}
            </button>
          </div>
        </section>
      )}

      {localReview && (
        <div role="status" className="rounded-sm border-2 border-amber-700 bg-amber-50 p-5 text-slate-900">
          <h3 className="text-lg font-bold">Vista previa local: esta solicitud no se envió ni se guardó</h3>
          <p className="mt-2 text-base">
            Aún no hay un receptor aprobado que registre la solicitud de forma persistente y asigne un folio, así que esta versión no confirma envíos.
          </p>
          <p className="mt-2 text-base">
            Cola propuesta: <strong>{localReview.route.colaPropuesta}</strong>. Cola efectiva hoy: <strong>{localReview.route.cola}</strong> (respaldo: {localReview.route.respaldo}).
          </p>
          <details className="mt-3">
            <summary className="cursor-pointer text-sm font-semibold underline">Ver el contenido que se enviaría</summary>
            <pre className="mt-2 max-h-72 overflow-auto rounded-sm bg-white p-3 text-xs">{JSON.stringify(localReview.payload, null, 2)}</pre>
          </details>
        </div>
      )}

    </form>
  );
};
