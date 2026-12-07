import { execute } from '../server/service.mjs';
export function createHandler(executor = execute) { return async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Usa POST.' }); }
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return res.status(415).json({ error: 'Se requiere JSON.' });
  const expected = process.env.APP_ORIGIN;
  if (!expected || req.headers.origin !== expected) return res.status(403).json({ error: 'Origen no permitido.' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (Buffer.byteLength(JSON.stringify(body ?? null)) > 65536) return res.status(413).json({ error: 'Solicitud demasiado grande.' });
    return res.status(200).json(await executor(body, req.headers));
  } catch (error) {
    const status = error.status || (error instanceof SyntaxError ? 400 : 503);
    // Never log request bodies, private links, headers, connection strings or driver errors.
    if (status >= 500) console.error('FotoListo: servicio de datos no disponible.');
    return res.status(status).json({ error: error.status ? error.message : status === 400 ? 'JSON no válido.' : 'No se pudo conectar con la base de datos. Reintenta o usa la conversión rápida.' });
  }
}; }
export default createHandler();
