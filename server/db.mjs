import pg from 'pg';
import { MongoClient } from 'mongodb';
import { HttpError } from './validation.mjs';
let pool, mongoPromise;
export function sql() {
  if (!process.env.SUPABASE_DATABASE_URL) throw new HttpError(503, 'Supabase no está configurado. La conversión rápida sigue disponible.');
  if (!pool) {
    const connection = new URL(process.env.SUPABASE_DATABASE_URL);
    // URI SSL options would override pg.ssl. Enforce certificate verification here.
    for (const key of ['sslmode','sslcert','sslkey','sslrootcert']) connection.searchParams.delete(key);
    const ca = process.env.SUPABASE_CA_CERT?.replace(/\\n/g, '\n');
    pool = new pg.Pool({ connectionString: connection.href, ssl: { rejectUnauthorized: true, ...(ca ? { ca } : {}) }, max: 3, connectionTimeoutMillis: 8000, idleTimeoutMillis: 15000, statement_timeout: 15000 });
    pool.on('error', () => console.error('FotoListo: conexión SQL interrumpida.'));
  }
  return pool;
}
export async function mongo() {
  if (!process.env.MONGODB_URI || !process.env.MONGODB_DATABASE) throw new HttpError(503, 'MongoDB Atlas no está configurado. La conversión rápida sigue disponible.');
  if (!mongoPromise) {
    const client = new MongoClient(process.env.MONGODB_URI, { tls: true, tlsAllowInvalidCertificates: false, tlsAllowInvalidHostnames: false, maxPoolSize: 3, serverSelectionTimeoutMS: 8000, socketTimeoutMS: 15000 });
    mongoPromise = client.connect().catch(async error => { mongoPromise = null; await client.close().catch(() => {}); throw error; });
  }
  return (await mongoPromise).db(process.env.MONGODB_DATABASE);
}
export async function transaction(callback) {
  const client = await sql().connect();
  try { await client.query('BEGIN'); const result = await callback(client); await client.query('COMMIT'); return result; }
  catch (error) { await client.query('ROLLBACK').catch(() => {}); throw error; }
  finally { client.release(); }
}
