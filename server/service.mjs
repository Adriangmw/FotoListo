import { randomUUID } from 'node:crypto';
import { sql as liveSQL, mongo as liveMongo, transaction as liveTransaction } from './db.mjs';
import { HttpError, requireValue, text, uuid, token, sections, revision, rotation } from './validation.mjs';
const projectFields = 'id,nombre,plantilla_id,version,creado_en,actualizado_en';
const publicTemplate = row => ({ id: row._id, nombre: row.nombre, secciones: row.secciones, version: row.version });
async function snapshot(client, id) {
  const project = (await client.query(`SELECT ${projectFields} FROM proyectos WHERE id=$1`, [id])).rows[0];
  const pages = (await client.query('SELECT id,proyecto_id,titulo,indicaciones,posicion,rotacion FROM paginas WHERE proyecto_id=$1 ORDER BY posicion', [id])).rows;
  return { proyecto: project, paginas: pages };
}
async function lock(client, id) { await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [id]); }
async function authorized(client, id, owner, edit) {
  const row = (await client.query('SELECT * FROM proyectos WHERE id=$1 FOR UPDATE', [id])).rows[0];
  if (!row || (row.propietario_hash !== owner && row.edicion_hash !== edit)) throw new HttpError(404, 'Proyecto no disponible o enlace privado incorrecto.');
  return row;
}
export async function execute(body, headers, { sql = liveSQL, mongo = liveMongo, transaction = liveTransaction } = {}) {
  requireValue(body && typeof body === 'object' && !Array.isArray(body));
  const owner = token(headers['x-fotolisto-key']);
  const edit = headers['x-project-key'] ? token(headers['x-project-key']) : null;
  const action = text(body.action, 40);
  if (action.startsWith('template.')) {
    const collection = (await mongo()).collection('plantillas');
    if (action === 'template.list') return { plantillas: (await collection.find({ propietario_hash: owner }).limit(200).toArray()).map(publicTemplate) };
    const id = uuid(body.id), filter = { _id: id, propietario_hash: owner };
    if (action === 'template.get') {
      const item = await collection.findOne(filter);
      if (!item) throw new HttpError(404, 'Plantilla no disponible.');
      return { plantilla: publicTemplate(item) };
    }
    if (action === 'template.create') {
      const item = { _id: id, propietario_hash: owner, nombre: text(body.nombre), secciones: sections(body.secciones), version: 0, creado_en: new Date(), actualizado_en: new Date() };
      try { await collection.insertOne(item); }
      catch (error) { if (error.code !== 11000) throw error; const previous = await collection.findOne(filter); if (!previous) throw new HttpError(409, 'Identificador no disponible.'); return { plantilla: publicTemplate(previous) }; }
      return { plantilla: publicTemplate(item) };
    }
    if (action === 'template.update') {
      const item = await collection.findOneAndUpdate({ ...filter, version: revision(body.version) }, { $set: { nombre: text(body.nombre), secciones: sections(body.secciones), actualizado_en: new Date() }, $inc: { version: 1 } }, { returnDocument: 'after' });
      if (!item) throw new HttpError(409, 'La plantilla cambió o no está disponible. Vuelve a abrirla.');
      return { plantilla: publicTemplate(item) };
    }
    if (action === 'template.delete') { await collection.deleteOne({ ...filter, version: revision(body.version) }); if (await collection.findOne(filter)) throw new HttpError(409, 'La plantilla cambió. Vuelve a abrirla.'); return { eliminado: true }; }
    throw new HttpError(400, 'Operación no válida.');
  }
  const cleanup = () => flushCleanup(owner, { sql, mongo });
  if (action === 'cleanup.retry') return { limpiezaPendiente: !(await cleanup()) };
  if (action === 'project.list') { await cleanup(); return { proyectos: (await sql().query(`SELECT ${projectFields} FROM proyectos WHERE propietario_hash=$1 ORDER BY actualizado_en DESC LIMIT 200`, [owner])).rows }; }
  const id = uuid(body.id);
  if (action === 'project.create') {
    const editHash = token(body.editKey), name = text(body.nombre);
    return transaction(async client => {
      await lock(client, id);
      const previous = (await client.query('SELECT propietario_hash,edicion_hash FROM proyectos WHERE id=$1', [id])).rows[0];
      if (previous) { if (previous.propietario_hash !== owner || previous.edicion_hash !== editHash) throw new HttpError(409, 'Identificador no disponible.'); return snapshot(client, id); }
      // Retry returns the existing snapshot even if the source template changed or was deleted.
      let template = null;
      if (body.plantillaId) {
        template = await (await mongo()).collection('plantillas').findOne({ _id: uuid(body.plantillaId), propietario_hash: owner });
        if (!template) throw new HttpError(404, 'Plantilla no disponible.');
        template.secciones = sections(template.secciones);
      }
      await client.query('INSERT INTO proyectos(id,nombre,propietario_hash,edicion_hash,plantilla_id) VALUES($1,$2,$3,$4,$5)', [id, name, owner, editHash, template?._id || null]);
      for (const [position, section] of (template?.secciones || []).entries()) await client.query('INSERT INTO paginas(id,proyecto_id,titulo,indicaciones,posicion) VALUES($1,$2,$3,$4,$5)', [randomUUID(), id, section.titulo, section.indicaciones, position]);
      return snapshot(client, id);
    });
  }
  const result = await transaction(async client => {
    await lock(client, id);
    const project = await authorized(client, id, owner, edit);
    if (action === 'project.get') return snapshot(client, id);
    if (action.startsWith('note.')) {
      const pageId = uuid(body.paginaId);
      if (!(await client.query('SELECT id FROM paginas WHERE id=$1 AND proyecto_id=$2', [pageId, id])).rowCount) throw new HttpError(404, 'Página no disponible.');
      const collection = (await mongo()).collection('anotaciones');
      const filter = { proyecto_id: id, pagina_id: pageId };
      if (action === 'note.list') return { anotaciones: (await collection.find(filter).sort({ creado_en: 1 }).limit(200).toArray()).map(({ _id, texto, version }) => ({ id: _id, texto, version })) };
      const noteId = uuid(body.anotacionId);
      if (action === 'note.create') {
        const item = { _id: noteId, ...filter, texto: text(body.texto, 4000), version: 0, creado_en: new Date(), actualizado_en: new Date() };
        try { await collection.insertOne(item); } catch (error) { if (error.code !== 11000) throw error; if (!await collection.findOne({ ...filter, _id: noteId })) throw new HttpError(409, 'Identificador no disponible.'); }
        return { guardado: true };
      }
      if (action === 'note.update') {
        const result = await collection.updateOne({ ...filter, _id: noteId, version: revision(body.version) }, { $set: { texto: text(body.texto, 4000), actualizado_en: new Date() }, $inc: { version: 1 } });
        if (!result.matchedCount) throw new HttpError(409, 'La anotación cambió. Vuelve a abrir la página.');
        return { guardado: true };
      }
      if (action === 'note.delete') {
        await collection.deleteOne({ ...filter, _id: noteId, version: revision(body.version) });
        if (await collection.findOne({ ...filter, _id: noteId })) throw new HttpError(409, 'La anotación cambió. Vuelve a abrir la página.');
        return { eliminado: true };
      }
      throw new HttpError(400, 'Operación no válida.');
    }
    if (action === 'page.create') {
      const existing = await client.query('SELECT id FROM paginas WHERE id=$1 AND proyecto_id=$2', [uuid(body.paginaId), id]);
      if (existing.rowCount) return snapshot(client, id);
    }
    if (revision(body.version) !== project.version) throw new HttpError(409, 'El proyecto cambió en otra ventana. Vuelve a abrirlo antes de editar.');
    if (action === 'project.delete') {
      await client.query('INSERT INTO limpieza_anotaciones(id,proyecto_id,solicitante_hash) VALUES($1,$2,$3)', [randomUUID(), id, owner]);
      await client.query('DELETE FROM proyectos WHERE id=$1', [id]);
      return { eliminado: true };
    }
    if (action === 'project.update') await client.query('UPDATE proyectos SET nombre=$2 WHERE id=$1', [id, text(body.nombre)]);
    else if (action === 'page.create') {
      const pageId = uuid(body.paginaId), title = text(body.titulo);
      const count = Number((await client.query('SELECT count(*) AS n FROM paginas WHERE proyecto_id=$1', [id])).rows[0].n);
      requireValue(count < 15, 'El proyecto admite hasta 15 páginas.');
      await client.query('INSERT INTO paginas(id,proyecto_id,titulo,posicion) VALUES($1,$2,$3,$4)', [pageId, id, title, count]);
    } else if (action === 'page.update') {
      const result = await client.query('UPDATE paginas SET titulo=$3,rotacion=$4 WHERE id=$1 AND proyecto_id=$2', [uuid(body.paginaId), id, text(body.titulo), rotation(body.rotacion)]);
      if (!result.rowCount) throw new HttpError(404, 'Página no disponible.');
    } else if (action === 'page.reorder') {
      requireValue(Array.isArray(body.orden) && body.orden.length <= 15);
      const order = body.orden.map(uuid);
      const previous = (await client.query('SELECT id FROM paginas WHERE proyecto_id=$1', [id])).rows.map(row => row.id);
      requireValue(order.length === previous.length && new Set(order).size === order.length && previous.every(pageId => order.includes(pageId)), 'El orden debe incluir exactamente las páginas del proyecto.');
      for (const [position, pageId] of order.entries()) await client.query('UPDATE paginas SET posicion=$3 WHERE id=$1 AND proyecto_id=$2', [pageId, id, position]);
    } else if (action === 'page.delete') {
      const pageId = uuid(body.paginaId);
      if (!(await client.query('SELECT id FROM paginas WHERE id=$1 AND proyecto_id=$2', [pageId, id])).rowCount) throw new HttpError(404, 'Página no disponible.');
      await client.query('INSERT INTO limpieza_anotaciones(id,proyecto_id,pagina_id,solicitante_hash) VALUES($1,$2,$3,$4)', [randomUUID(), id, pageId, owner]);
      await client.query('DELETE FROM paginas WHERE id=$1 AND proyecto_id=$2', [pageId, id]);
      await client.query('WITH orden AS (SELECT id,row_number() OVER (ORDER BY posicion)-1 AS nueva FROM paginas WHERE proyecto_id=$1) UPDATE paginas SET posicion=orden.nueva FROM orden WHERE paginas.id=orden.id', [id]);
    } else throw new HttpError(400, 'Operación no válida.');
    await client.query('UPDATE proyectos SET version=version+1,actualizado_en=now() WHERE id=$1', [id]);
    return snapshot(client, id);
  });
  if (action === 'project.delete' || action === 'page.delete') result.limpiezaPendiente = !(await cleanup());
  return result;
}

// Durable outbox: SQL deletion and cleanup task commit together. MongoDB deletions are
// idempotent. A failed Atlas call leaves the task for retry, never a publicly readable note.
export async function flushCleanup(owner, { sql = liveSQL, mongo = liveMongo } = {}) {
  try {
    const rows = (await sql().query('SELECT id,proyecto_id,pagina_id FROM limpieza_anotaciones WHERE solicitante_hash=$1 ORDER BY creado_en LIMIT 100', [owner])).rows;
    if (!rows.length) return true;
    const collection = (await mongo()).collection('anotaciones');
    for (const row of rows) {
      await collection.deleteMany({ proyecto_id: row.proyecto_id, ...(row.pagina_id ? { pagina_id: row.pagina_id } : {}) });
      await sql().query('DELETE FROM limpieza_anotaciones WHERE id=$1', [row.id]);
    }
    return Number((await sql().query('SELECT count(*) AS n FROM limpieza_anotaciones WHERE solicitante_hash=$1', [owner])).rows[0].n) === 0;
  } catch { return false; }
}
