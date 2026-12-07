import { mongo } from '../server/db.mjs';
export async function setupAtlas(db) {
  const names = (await db.listCollections({}, { nameOnly: true }).toArray()).map(item => item.name);
  if (names.includes('plantillas') || names.includes('anotaciones')) throw new Error('Ya existen colecciones de FotoListo. No se modificaron; revisa su estructura antes de continuar.');
  const id = { bsonType:'string', pattern:'^[0-9a-f-]{36}$' }, short = { bsonType:'string', minLength:1, maxLength:120 };
  await db.createCollection('plantillas', { validator: { $jsonSchema: {
    bsonType:'object', required:['_id','propietario_hash','nombre','secciones','version','creado_en','actualizado_en'],
    properties: { _id:id, propietario_hash:{bsonType:'string',pattern:'^[a-f0-9]{64}$'}, nombre:short, version:{bsonType:'int',minimum:0}, creado_en:{bsonType:'date'}, actualizado_en:{bsonType:'date'}, secciones:{bsonType:'array',minItems:1,maxItems:15,items:{bsonType:'object',required:['titulo','indicaciones'],properties:{titulo:short,indicaciones:{bsonType:'string',maxLength:2000}}}} }
  } } });
  await db.collection('plantillas').createIndex({ propietario_hash:1 });
  await db.createCollection('anotaciones', { validator: { $jsonSchema: {
    bsonType:'object', required:['_id','proyecto_id','pagina_id','texto','version','creado_en','actualizado_en'],
    properties: { _id:id, proyecto_id:id, pagina_id:id, texto:{bsonType:'string',minLength:1,maxLength:4000}, version:{bsonType:'int',minimum:0}, creado_en:{bsonType:'date'}, actualizado_en:{bsonType:'date'} }
  } } });
  await db.collection('anotaciones').createIndex({ proyecto_id:1, pagina_id:1, creado_en:1 });
}
if (process.argv.includes('--apply')) {
  try { await setupAtlas(await mongo()); console.log('Colecciones e índices creados. No se insertaron datos de usuarios.'); process.exit(0); }
  catch { console.error('No se completó la configuración. Verifica conexión, permisos o colecciones preexistentes.'); process.exitCode = 1; }
}
