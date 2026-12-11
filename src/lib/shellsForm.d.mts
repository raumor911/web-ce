export interface Option { value: string; label: string }
export interface ShellsFormState {
  perfil: string; motivo: string; sector: string; estado: string; municipio: string;
  formato: string; cantidad: string; uso: string[]; etapa: string; fecha: string; alcance: string; resumen: string;
  rol: string; dbd: string; integracion: string;
  destino: string; origen: string; necesidad: string; ventana: string;
  tipoUso: string; ventanaAcceso: string; restriccion: string;
  nombre: string; empresa: string; correo: string; cargo: string; medio: string; telefono: string;
  privacidad: boolean; website: string; caso: string;
}
export type FieldErrors = Record<string, string>;
export interface RouteResult {
  colaPropuesta: string; cola: string; responsable: string; respaldo: string; etiquetasUso: string[]; completar: string[];
}
export interface ShellsPayload { [key: string]: unknown; solicitud_id: string }
export type ResponseResult =
  | { kind: 'confirmado'; folio: string; repetido: boolean }
  | { kind: 'campos'; errors: FieldErrors }
  | { kind: 'rechazado'; mensaje: string }
  | { kind: 'incierto'; mensaje: string };

export const PRIVACY_NOTICE_VERSION: string;
export const FORM_CONTRACT_VERSION: string;
export const SUMMARY_MAX: number;
export const OPTIONS: Record<'perfil' | 'motivo' | 'sector' | 'formato' | 'uso' | 'etapa' | 'alcance' | 'rol' | 'dbd' | 'integracion' | 'necesidad' | 'tipoUso' | 'restriccion' | 'medio', Option[]>;
export const ESTADO_POR_DEFINIR: string;
export const ESTADOS: string[];
export const QUEUES: Record<string, { nombre: string; responsable: string; activa: boolean }>;
export const FALLBACK_QUEUE: string;
export function emptyForm(): ShellsFormState;
export function parsePreset(search: string): Partial<ShellsFormState>;
export function applyPreset(form: ShellsFormState, preset?: Partial<ShellsFormState>): { form: ShellsFormState; notices: string[] };
export function changeMotivo(form: ShellsFormState, motivo: string): { form: ShellsFormState; notices: string[] };
export function validateProject(form: ShellsFormState): FieldErrors;
export function validateContact(form: ShellsFormState): FieldErrors;
export function validateAll(form: ShellsFormState): FieldErrors;
export function resolveRoute(form: ShellsFormState): RouteResult;
export function sanitizeAttribution(raw?: Record<string, unknown>): Record<string, string>;
export function buildPayload(form: ShellsFormState, options?: { solicitudId: string; now?: Date; atribucion?: Record<string, unknown> }): ShellsPayload;
export function contentFingerprint(payload: ShellsPayload): string;
export function planAttempt(previous: { id: string; fingerprint: string; uncertain?: boolean } | null | undefined, fingerprint: string, newId: string): { id: string; reused: boolean; mayDuplicate: boolean };
export function newRequestId(cryptoLike?: { getRandomValues?: (a: Uint8Array) => Uint8Array }): string;
export function interpretResponse(status: number, body: unknown): ResponseResult;
