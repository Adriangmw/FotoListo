import { createHash } from 'node:crypto';
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function requireValue(condition, message = 'Datos no válidos.') {
  if (!condition) throw new HttpError(400, message);
}
export function text(value, max = 120) {
  requireValue(typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max);
  return value.trim();
}
export function uuid(value) {
  requireValue(typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value));
  return value.toLowerCase();
}
export function token(value) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(value)) throw new HttpError(401, 'Falta la clave privada de acceso.');
  return createHash('sha256').update(value).digest('hex');
}
export function sections(value) {
  requireValue(Array.isArray(value) && value.length > 0 && value.length <= 15, 'Una plantilla debe tener entre 1 y 15 secciones.');
  return value.map(section => ({ titulo: text(section.titulo), indicaciones: text(section.indicaciones || 'Sin indicaciones', 2000) }));
}
export function revision(value) {
  requireValue(Number.isSafeInteger(value) && value >= 0);
  return value;
}
export function rotation(value) {
  requireValue([0, 90, 180, 270].includes(value), 'La rotación debe ser 0, 90, 180 o 270.');
  return value;
}
