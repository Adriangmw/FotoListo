import fs from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { MongoClient } from 'mongodb';
import { setupAtlas } from '../scripts/setup-atlas.mjs';
import { execute } from '../server/service.mjs';
export async function fixture() {
  const pg = new PGlite();
  await pg.exec('CREATE ROLE anon; CREATE ROLE authenticated;');
  await pg.exec((await fs.readFile('supabase/001_proyectos_paginas.sql','utf8')).replace(/^\uFEFF/,''));
  const instance = await MongoMemoryServer.create({ instance:{ ip:'127.0.0.1' } });
  const client = await MongoClient.connect(instance.getUri());
  const db = client.db('fotolisto_pruebas');
  await setupAtlas(db);
  const flags = { sqlDown:false, mongoDown:false, failPageInsert:0 };
  const wrap = target => ({ query: async (query, values=[]) => {
    if (flags.sqlDown) throw new Error('SQL simulado no disponible');
    if (query.startsWith('INSERT INTO paginas') && flags.failPageInsert > 0 && --flags.failPageInsert === 0) throw new Error('Fallo controlado al insertar página');
    const result = await target.query(query, values); return { ...result, rowCount:result.rows.length || result.affectedRows || 0 };
  } });
  const deps = { sql:() => ({query:(query,values=[]) => pg.transaction(async tx => { await tx.exec('SET LOCAL ROLE fotolisto_server'); return wrap(tx).query(query,values); })}), mongo:async () => { if (flags.mongoDown) throw new Error('Atlas simulado no disponible'); return db; }, transaction:callback => pg.transaction(async tx => { await tx.exec('SET LOCAL ROLE fotolisto_server'); return callback(wrap(tx)); }) };
  return { pg, db, flags, deps, execute:(body,headers) => execute(body,headers,deps), async close() { await client.close(); await instance.stop(); await pg.close(); } };
}
