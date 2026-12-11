import test from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyForm, parsePreset, applyPreset, changeMotivo, validateProject, validateContact, validateAll,
  resolveRoute, buildPayload, contentFingerprint, planAttempt, interpretResponse, sanitizeAttribution,
  newRequestId, ESTADO_POR_DEFINIR, QUEUES, FALLBACK_QUEUE,
} from './shellsForm.mjs';

const base = () => ({
  ...emptyForm(), perfil: 'planta', motivo: 'factibilidad', estado: 'Querétaro', uso: ['monitoreo', 'respaldo'],
  etapa: 'exploracion', nombre: 'Prueba Sintética', empresa: 'Empresa Ficticia', correo: 'prueba@example.org', privacidad: true,
});

test('precarga de URL: solo claves enumeradas, un valor válido por clave', () => {
  assert.deepEqual(parsePreset('?perfil=integrador&motivo=alianza&formato=20ft'), { perfil: 'integrador', motivo: 'alianza', formato: '20ft' });
  assert.deepEqual(parsePreset('?perfil=inventado&motivo=ficha&motivo=cotizacion&correo=a@b.co&nombre=x'), {});
  assert.deepEqual(parsePreset(''), {});
});

test('un CTA conserva lo capturado y deja los campos editables', () => {
  const edited = { ...base(), resumen: 'Texto del usuario', formato: '10ft' };
  const { form } = applyPreset(edited, { perfil: 'relocalizacion', caso: 'relocalizacion' });
  assert.equal(form.perfil, 'relocalizacion');
  assert.equal(form.resumen, 'Texto del usuario');
  assert.equal(form.formato, '10ft');
  assert.deepEqual(form.uso, ['monitoreo', 'respaldo']);
});

test('elegir Alianza precarga Integrador, avisa y el perfil sigue editable', () => {
  const r = changeMotivo({ ...emptyForm(), perfil: 'planta' }, 'alianza');
  assert.equal(r.form.perfil, 'integrador');
  assert.equal(r.notices.length, 1);
  assert.equal(r.form.motivo, 'alianza');
  const again = changeMotivo({ ...r.form, perfil: 'indefinido' }, 'ficha');
  assert.equal(again.form.perfil, 'indefinido');
  assert.equal(again.notices.length, 0);
});

test('validación del proyecto: obligatorios y reglas por motivo', () => {
  const e = validateProject(emptyForm());
  for (const k of ['perfil', 'motivo', 'estado', 'uso', 'etapa']) assert.ok(e[k], k);
  assert.deepEqual(validateProject(base()), {});
  assert.ok(validateProject({ ...base(), motivo: 'cotizacion' }).municipio, 'cotizar sede identificada exige municipio');
  assert.equal(validateProject({ ...base(), motivo: 'cotizacion', estado: ESTADO_POR_DEFINIR }).municipio, undefined);
  assert.equal(validateProject({ ...base(), motivo: 'ficha' }).municipio, undefined);
  assert.ok(validateProject({ ...base(), cantidad: '0' }).cantidad);
  assert.ok(validateProject({ ...base(), cantidad: '2.5' }).cantidad);
  assert.equal(validateProject({ ...base(), cantidad: '' }).cantidad, undefined);
  assert.ok(validateProject({ ...base(), fecha: '2027-13' }).fecha);
  assert.ok(validateProject({ ...base(), resumen: 'x'.repeat(1001) }).resumen);
});

test('validación del contacto: correo de trabajo sin bloqueo por dominio, llamada exige teléfono, privacidad requerida', () => {
  assert.deepEqual(validateContact(base()), {});
  assert.equal(validateContact({ ...base(), correo: 'persona@gmail.com' }).correo, undefined);
  assert.ok(validateContact({ ...base(), correo: 'no-es-correo' }).correo);
  assert.ok(validateContact({ ...base(), medio: 'llamada' }).telefono);
  assert.equal(validateContact({ ...base(), medio: 'llamada', telefono: '+52 55 1234 5678' }).telefono, undefined);
  assert.ok(validateContact({ ...base(), privacidad: false }).privacidad);
  assert.ok(validateAll(emptyForm()).nombre);
});

test('enrutamiento por perfil y motivo con respaldo a Preventa central', () => {
  assert.equal(resolveRoute({ ...base(), perfil: 'integrador', motivo: 'ficha' }).colaPropuesta, 'alianzas-epc');
  assert.equal(resolveRoute({ ...base(), perfil: 'indefinido', motivo: 'alianza' }).colaPropuesta, 'alianzas-epc');
  assert.equal(resolveRoute({ ...base(), perfil: 'relocalizacion', destino: 'Monterrey' }).colaPropuesta, 'proyectos-corporativos');
  assert.equal(resolveRoute({ ...base(), perfil: 'relocalizacion', destino: '' }).colaPropuesta, FALLBACK_QUEUE);
  assert.equal(resolveRoute({ ...base(), perfil: 'planta' }).colaPropuesta, 'proyectos-industriales');
  assert.equal(resolveRoute({ ...base(), perfil: 'indefinido' }).colaPropuesta, FALLBACK_QUEUE);
});

test('sin dueño activo, toda cola cae en Preventa central y conserva la propuesta; los usos son etiquetas', () => {
  assert.ok(Object.values(QUEUES).every((q) => q.activa === false));
  const r = resolveRoute({ ...base(), perfil: 'planta' });
  assert.equal(r.cola, FALLBACK_QUEUE);
  assert.equal(r.colaPropuesta, 'proyectos-industriales');
  assert.deepEqual(r.etiquetasUso, ['monitoreo', 'respaldo']);
  QUEUES['proyectos-industriales'].activa = true;
  try { assert.equal(resolveRoute({ ...base(), perfil: 'planta' }).cola, 'proyectos-industriales'); }
  finally { QUEUES['proyectos-industriales'].activa = false; }
});

test('sede por definir se acepta y se marca para completar', () => {
  assert.deepEqual(resolveRoute({ ...base(), estado: ESTADO_POR_DEFINIR }).completar, ['sede']);
  assert.deepEqual(resolveRoute({ ...base(), motivo: 'cotizacion', municipio: 'Corregidora' }).completar, ['formato']);
});

test('el payload solo lleva los datos condicionales de su ruta y guarda versión y fecha de privacidad', () => {
  const now = new Date('2026-12-11T12:00:00Z');
  const p = buildPayload({ ...base(), tipoUso: 'drp', rol: 'epc', destino: 'X' }, { solicitudId: 'abc', now });
  assert.equal(p.proyecto.tipo_uso, 'drp');
  assert.equal(p.proyecto.rol, undefined);
  assert.equal(p.proyecto.destino, undefined);
  assert.equal(p.privacidad.fecha, now.toISOString());
  assert.match(p.privacidad.version, /privacidad/i);
  assert.equal(p.proyecto.cantidad, 'definir');
  assert.equal(p.proyecto.formato, 'definir');
});

test('la atribución solo admite identificadores simples (sin datos personales ni texto libre)', () => {
  assert.deepEqual(sanitizeAttribution({ utm_source: 'Linkedin', utm_campaign: 'ana@correo.com', cta: 'hero-principal', otro: 'x' }), { utm_source: 'linkedin', cta: 'hero-principal' });
});

test('reintentos: mismo contenido reutiliza el id; contenido cambiado tras resultado incierto avisa y crea otro', () => {
  const p1 = buildPayload(base(), { solicitudId: 'id-1', now: new Date('2026-12-11T10:00:00Z') });
  const p1b = buildPayload(base(), { solicitudId: 'id-2', now: new Date('2026-12-11T10:05:00Z') });
  assert.equal(contentFingerprint(p1), contentFingerprint(p1b));
  const prev = { id: 'id-1', fingerprint: contentFingerprint(p1), uncertain: true };
  assert.deepEqual(planAttempt(prev, contentFingerprint(p1b), 'nuevo'), { id: 'id-1', reused: true, mayDuplicate: false });
  const changed = buildPayload({ ...base(), resumen: 'otro' }, { solicitudId: 'x' });
  assert.deepEqual(planAttempt(prev, contentFingerprint(changed), 'nuevo'), { id: 'nuevo', reused: false, mayDuplicate: true });
  assert.deepEqual(planAttempt({ ...prev, uncertain: false }, contentFingerprint(changed), 'nuevo'), { id: 'nuevo', reused: false, mayDuplicate: false });
  assert.deepEqual(planAttempt(null, 'f', 'n'), { id: 'n', reused: false, mayDuplicate: false });
});

test('solo un folio del receptor confirma la recepción', () => {
  assert.deepEqual(interpretResponse(201, { success: true, folio: 'CE-1' }), { kind: 'confirmado', folio: 'CE-1', repetido: false });
  assert.deepEqual(interpretResponse(200, { success: true, folio: 'CE-1' }), { kind: 'confirmado', folio: 'CE-1', repetido: true });
  assert.equal(interpretResponse(200, { success: true }).kind, 'incierto', 'éxito sin folio no confirma');
  assert.equal(interpretResponse(200, null).kind, 'incierto');
  assert.equal(interpretResponse(503, { success: false }).kind, 'incierto');
  assert.equal(interpretResponse(429, {}).kind, 'incierto');
  assert.equal(interpretResponse(422, { errors: { correo: 'x' } }).kind, 'campos');
  assert.equal(interpretResponse(409, { message: 'otro contenido' }).kind, 'rechazado');
});

test('los identificadores de solicitud son únicos y opacos', () => {
  const ids = new Set(Array.from({ length: 200 }, () => newRequestId()));
  assert.equal(ids.size, 200);
  assert.match([...ids][0], /^[0-9a-f]{32}$/);
});
