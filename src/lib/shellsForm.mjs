/**
 * Lógica pura del formulario de /soluciones/data-center-shells/ (sin React ni red).
 * Spec: "Creativos Espacios, shells para data center en contenedor", v0.2, 2026-12-11.
 *
 * Las colas y sus responsables son propuestas: Comercial debe aprobar propietario principal,
 * sustituto y tiempo de primera revisión (ver QUEUES.activa). Mientras una cola no tenga dueño
 * activo, la solicitud se asigna a Preventa central y se conserva la cola propuesta.
 */

export const PRIVACY_NOTICE_VERSION = 'Aviso de privacidad, última actualización 2026-10-02';
export const FORM_CONTRACT_VERSION = 'shells-v1';
export const SUMMARY_MAX = 1000;

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));

export const OPTIONS = {
  perfil: opts([
    ['integrador', 'Integrador EPC/TI'],
    ['relocalizacion', 'Relocalización o expansión regional'],
    ['planta', 'Planta activa'],
    ['indefinido', 'Aún por definir'],
  ]),
  motivo: opts([
    ['ficha', 'Ficha técnica'],
    ['cotizacion', 'Cotización'],
    ['alianza', 'Alianza / homologación EPC'],
    ['factibilidad', 'Revisión de factibilidad'],
  ]),
  sector: opts([
    ['data-center', 'Data center'],
    ['energia', 'Energía crítica'],
    ['telecom', 'Telecomunicaciones'],
    ['manufactura', 'Manufactura'],
    ['otro', 'Otro / por definir'],
  ]),
  formato: opts([
    ['10ft', '10 ft'],
    ['20ft', '20 ft'],
    ['definir', 'Por definir'],
  ]),
  uso: opts([
    ['ti', 'TI'],
    ['monitoreo', 'Monitoreo'],
    ['productivo', 'Equipo productivo'],
    ['respaldo', 'Respaldo / DRP'],
    ['dual', 'Sala dual'],
    ['otro', 'Otro / por definir'],
  ]),
  etapa: opts([
    ['exploracion', 'Exploración'],
    ['alcance', 'Definición de alcance'],
    ['rfq', 'Licitación / RFQ'],
    ['listo', 'Listo para cotizar'],
    ['definir', 'Por definir'],
  ]),
  alcance: opts([
    ['envolvente', 'Envolvente'],
    ['envolvente-prep', 'Envolvente con preparaciones'],
    ['definir', 'Por definir'],
  ]),
  rol: opts([
    ['epc', 'EPC'],
    ['ti', 'TI'],
    ['energia', 'Energía'],
    ['telecom', 'Telecomunicaciones'],
    ['otro', 'Otro'],
  ]),
  dbd: opts([
    ['disponible', 'Disponible'],
    ['preparacion', 'En preparación'],
    ['sin', 'Sin DBD'],
  ]),
  integracion: opts([
    ['cliente', 'Cliente'],
    ['integrador', 'Integrador'],
    ['acordar', 'Por acordar'],
  ]),
  necesidad: opts([
    ['oficina-shell', 'Oficina + shell'],
    ['solo-shell', 'Solo shell'],
    ['definir', 'Por definir'],
  ]),
  tipoUso: opts([
    ['monitoreo', 'Monitoreo'],
    ['productivo', 'Productivo'],
    ['drp', 'DRP'],
    ['dual', 'Dual'],
  ]),
  restriccion: opts([
    ['si', 'Sí'],
    ['no', 'No'],
    ['confirmar', 'Por confirmar'],
  ]),
  medio: opts([
    ['correo', 'Correo'],
    ['llamada', 'Llamada'],
  ]),
};

export const ESTADO_POR_DEFINIR = 'Por definir / varias sedes';
export const ESTADOS = [
  'Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas', 'Chihuahua',
  'Ciudad de México', 'Coahuila', 'Colima', 'Durango', 'Estado de México', 'Guanajuato', 'Guerrero',
  'Hidalgo', 'Jalisco', 'Michoacán', 'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla',
  'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa', 'Sonora', 'Tabasco', 'Tamaulipas',
  'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas', ESTADO_POR_DEFINIR,
];

/** Colas propuestas. `activa` pasa a true cuando Comercial apruebe propietario, sustituto y tiempo. */
export const QUEUES = {
  'alianzas-epc': { nombre: 'Alianzas EPC', responsable: 'Ingeniería de preventa', activa: false },
  'proyectos-corporativos': { nombre: 'Proyectos Corporativos', responsable: 'Logística', activa: false },
  'proyectos-industriales': { nombre: 'Proyectos Industriales', responsable: 'Ingeniería y revisión de sitio', activa: false },
  'preventa-central': { nombre: 'Preventa central', responsable: 'Preventa', activa: false },
};
export const FALLBACK_QUEUE = 'preventa-central';

const VALID = Object.fromEntries(Object.entries(OPTIONS).map(([k, v]) => [k, new Set(v.map((o) => o.value))]));
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const clean = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

export function emptyForm() {
  return {
    perfil: '', motivo: '', sector: '', estado: '', municipio: '',
    formato: '', cantidad: '', uso: [], etapa: '', fecha: '', alcance: '', resumen: '',
    rol: '', dbd: '', integracion: '',
    destino: '', origen: '', necesidad: '', ventana: '',
    tipoUso: '', ventanaAcceso: '', restriccion: '',
    nombre: '', empresa: '', correo: '', cargo: '', medio: 'correo', telefono: '',
    privacidad: false, website: '',
    caso: '',
  };
}

/** Lee solo claves y valores enumerados de la URL (enlaces de campaña). Ignora el resto. */
export function parsePreset(search) {
  const params = new URLSearchParams(search || '');
  const preset = {};
  const take = (key, field, set) => {
    const values = params.getAll(key);
    if (values.length === 1 && set.has(values[0])) preset[field] = values[0];
  };
  take('perfil', 'perfil', VALID.perfil);
  take('motivo', 'motivo', VALID.motivo);
  take('formato', 'formato', VALID.formato);
  return preset;
}

/** Aplica un preajuste de CTA o de URL conservando todo lo ya capturado. Alianza propone Integrador. */
export function applyPreset(form, preset = {}) {
  const next = { ...form };
  const notices = [];
  for (const [key, value] of Object.entries(preset)) {
    if (key === 'caso') next.caso = value;
    else if (key in next) next[key] = value;
  }
  if (preset.motivo === 'alianza' && !preset.perfil) {
    if (next.perfil !== 'integrador') notices.push('Precargamos el perfil Integrador EPC/TI para esta alianza. Puedes cambiarlo.');
    next.perfil = 'integrador';
  }
  return { form: next, notices };
}

/** Cambiar el motivo a alianza propone Integrador y lo avisa; el perfil sigue editable. */
export function changeMotivo(form, motivo) {
  return applyPreset({ ...form, motivo }, motivo === 'alianza' ? { motivo } : {});
}

export function validateProject(form) {
  const e = {};
  if (!VALID.perfil.has(form.perfil)) e.perfil = 'Elige el perfil del proyecto.';
  if (!VALID.motivo.has(form.motivo)) e.motivo = 'Elige qué necesitas.';
  if (!ESTADOS.includes(form.estado)) e.estado = 'Elige el estado o «Por definir / varias sedes».';
  if (form.motivo === 'cotizacion' && ESTADOS.includes(form.estado) && form.estado !== ESTADO_POR_DEFINIR && !clean(form.municipio)) {
    e.municipio = 'Indica el municipio o la alcaldía para cotizar una sede identificada.';
  }
  if (!Array.isArray(form.uso) || form.uso.length === 0 || form.uso.some((u) => !VALID.uso.has(u))) e.uso = 'Elige al menos un uso.';
  if (!VALID.etapa.has(form.etapa)) e.etapa = 'Elige la etapa del proyecto.';
  if (form.sector && !VALID.sector.has(form.sector)) e.sector = 'Elige una opción válida.';
  if (form.formato && !VALID.formato.has(form.formato)) e.formato = 'Elige una opción válida.';
  if (form.cantidad !== '' && !/^[1-9]\d{0,3}$/.test(String(form.cantidad).trim())) e.cantidad = 'Usa un número entero positivo o déjalo vacío.';
  if (form.fecha && !MONTH.test(form.fecha)) e.fecha = 'Usa el formato AAAA-MM (por ejemplo, 2027-03) o déjalo vacío.';
  if (form.ventana && !MONTH.test(form.ventana)) e.ventana = 'Usa el formato AAAA-MM o déjalo vacío.';
  if (clean(form.resumen, SUMMARY_MAX + 1).length > SUMMARY_MAX) e.resumen = `El resumen admite hasta ${SUMMARY_MAX} caracteres.`;
  return e;
}

export function validateContact(form) {
  const e = {};
  if (!clean(form.nombre)) e.nombre = 'Escribe tu nombre.';
  if (!clean(form.empresa)) e.empresa = 'Escribe el nombre de tu empresa.';
  if (!EMAIL.test(clean(form.correo, 254))) e.correo = 'Escribe un correo de trabajo válido.';
  if (form.medio === 'llamada' && !/^\+?\d[\d\s().-]{6,19}$/.test(clean(form.telefono, 30))) {
    e.telefono = 'Para una llamada, escribe un teléfono válido.';
  }
  if (!form.privacidad) e.privacidad = 'Confirma que leíste el aviso de privacidad para enviar tu solicitud.';
  return e;
}

export function validateAll(form) {
  return { ...validateProject(form), ...validateContact(form) };
}

/** Una sola asignación por perfil y motivo; los demás usos viajan como etiquetas. */
export function resolveRoute(form) {
  let propuesta;
  if (form.motivo === 'alianza' || form.perfil === 'integrador') propuesta = 'alianzas-epc';
  else if (form.perfil === 'relocalizacion' && clean(form.destino)) propuesta = 'proyectos-corporativos';
  else if (form.perfil === 'planta') propuesta = 'proyectos-industriales';
  else propuesta = FALLBACK_QUEUE;
  const efectiva = QUEUES[propuesta].activa ? propuesta : FALLBACK_QUEUE;
  const completar = [];
  if (form.estado === ESTADO_POR_DEFINIR) completar.push('sede');
  if (form.motivo === 'cotizacion' && (!form.formato || form.formato === 'definir')) completar.push('formato');
  return {
    colaPropuesta: propuesta,
    cola: efectiva,
    responsable: QUEUES[efectiva].responsable,
    respaldo: FALLBACK_QUEUE,
    etiquetasUso: [...form.uso],
    completar,
  };
}

/** Campos condicionales: solo viajan los de la ruta aplicable. */
function conditional(form) {
  if (form.perfil === 'integrador') return { rol: form.rol, estado_dbd: form.dbd, alcance_integracion: form.integracion };
  if (form.perfil === 'relocalizacion') {
    return { destino: clean(form.destino), origen: clean(form.origen), necesidad: form.necesidad, ventana: form.ventana };
  }
  if (form.perfil === 'planta') {
    return { tipo_uso: form.tipoUso, ventana_acceso: clean(form.ventanaAcceso), restriccion_operativa: form.restriccion };
  }
  return {};
}

/** Dimensiones de analítica permitidas: valores enumerados, sin datos personales ni texto libre. */
export function sanitizeAttribution(raw = {}) {
  const slug = (v) => (/^[a-z0-9][a-z0-9_-]{0,39}$/i.test(String(v ?? '')) ? String(v).toLowerCase() : '');
  const out = {};
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'cta', 'caso']) {
    const v = slug(raw[key]);
    if (v) out[key] = v;
  }
  return out;
}

export function buildPayload(form, { solicitudId, now = new Date(), atribucion = {} } = {}) {
  const route = resolveRoute(form);
  return {
    version: FORM_CONTRACT_VERSION,
    solicitud_id: solicitudId,
    proyecto: {
      perfil: form.perfil, motivo: form.motivo, sector: form.sector,
      estado: form.estado, municipio: clean(form.municipio),
      formato: form.formato || 'definir', cantidad: form.cantidad === '' ? 'definir' : Number(form.cantidad),
      uso: [...form.uso], etapa: form.etapa, fecha_objetivo: form.fecha || 'definir',
      alcance: form.alcance || 'definir', resumen: clean(form.resumen, SUMMARY_MAX),
      ...conditional(form),
    },
    contacto: {
      nombre: clean(form.nombre), empresa: clean(form.empresa), correo: clean(form.correo, 254),
      cargo: clean(form.cargo), medio_preferido: form.medio,
      telefono: clean(form.telefono, 30),
    },
    enrutamiento: {
      cola: route.cola, cola_propuesta: route.colaPropuesta, respaldo: route.respaldo,
      etiquetas_uso: route.etiquetasUso, completar: route.completar,
    },
    privacidad: { version: PRIVACY_NOTICE_VERSION, aceptado: Boolean(form.privacidad), fecha: now.toISOString() },
    atribucion: sanitizeAttribution({ ...atribucion, caso: form.caso }),
    website: form.website,
  };
}

/** Huella estable del contenido (sin id ni fecha de aceptación) para detectar si cambió entre reintentos. */
export function contentFingerprint(payload) {
  const { solicitud_id: _id, privacidad, ...rest } = payload;
  const stable = (v) => (v && typeof v === 'object' && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stable(v[k])]))
    : Array.isArray(v) ? v.map(stable) : v);
  return JSON.stringify(stable({ ...rest, privacidad: { version: privacidad.version, aceptado: privacidad.aceptado } }));
}

/**
 * Reintentos sin duplicados: el mismo contenido reutiliza el solicitud_id. Si el resultado anterior
 * fue incierto (timeout, 5xx, respuesta ilegible) y el contenido cambió, se avisa que pudo existir un
 * folio previo y se trata el nuevo envío como independiente.
 */
export function planAttempt(previous, fingerprint, newId) {
  if (!previous) return { id: newId, reused: false, mayDuplicate: false };
  if (previous.fingerprint === fingerprint) return { id: previous.id, reused: true, mayDuplicate: false };
  return { id: newId, reused: false, mayDuplicate: Boolean(previous.uncertain) };
}

export function newRequestId(cryptoLike = globalThis.crypto) {
  const bytes = new Uint8Array(16);
  if (cryptoLike?.getRandomValues) cryptoLike.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Interpreta la respuesta del receptor. Solo un folio confirmado cuenta como recepción. */
export function interpretResponse(status, body) {
  if ((status === 201 || status === 200) && body && body.success === true && typeof body.folio === 'string' && body.folio) {
    return { kind: 'confirmado', folio: body.folio, repetido: status === 200 };
  }
  if (status === 422 && body && body.errors && typeof body.errors === 'object') return { kind: 'campos', errors: body.errors };
  if (status === 429) return { kind: 'incierto', mensaje: 'Recibimos muchas solicitudes. Espera un momento y vuelve a intentarlo; tus datos siguen aquí.' };
  if (status === 400 || status === 409 || status === 413 || status === 415) {
    return { kind: 'rechazado', mensaje: (body && body.message) || 'No pudimos procesar la solicitud. Revisa los datos e inténtalo de nuevo.' };
  }
  return { kind: 'incierto', mensaje: 'No pudimos confirmar la recepción. Tus datos siguen aquí: puedes reintentar sin generar otra solicitud.' };
}
