(() => {
  'use strict';
  const host = document.getElementById('projects-root');
  if (!host) return;
  const element = (tag, text, className) => { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; if (className) node.className = className; return node; };
  const randomKey = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const validId = value => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value || '');
  let owner, saved, active = null, busy = false;
  const images = new Map();
  const status = element('p', '', 'messages'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  const content = element('div'), toolbar = element('div', undefined, 'project-toolbar');
  const notify = (message, error = false) => { status.textContent = message; status.classList.toggle('error', error); };
  const persist = () => localStorage.setItem('fotolisto.projects.v1', JSON.stringify(saved));
  async function run(action) {
    if (busy) return;
    busy = true; host.setAttribute('aria-busy', 'true');
    try { await action(); }
    catch (error) { notify(error.message || 'No se pudo completar la operación.', true); }
    finally { busy = false; host.setAttribute('aria-busy', 'false'); }
  }
  function button(label, action, parent = content, secondary = false) {
    const node = element('button', label, `button ${secondary ? 'cancel' : 'primary'}`); node.type = 'button';
    node.addEventListener('click', () => run(action)); parent.append(node); return node;
  }
  function input(label, value = '', multiline = false, parent = content, max = 120) {
    const wrapper = element('label', label, 'project-field');
    const node = element(multiline ? 'textarea' : 'input'); node.value = value; node.maxLength = max; if (!multiline) node.type = 'text';
    wrapper.append(node); parent.append(wrapper); return node;
  }
  async function request(action, data = {}) {
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 25000);
    try {
      const headers = { 'Content-Type': 'application/json', 'X-FotoListo-Key': owner };
      if (data.id && saved[data.id]?.key) headers['X-Project-Key'] = saved[data.id].key;
      const response = await fetch('/api/data', { method: 'POST', headers, body: JSON.stringify({ action, ...data }), signal: controller.signal, cache: 'no-store', credentials: 'same-origin', referrerPolicy: 'no-referrer' });
      const result = await response.json().catch(() => ({ error: 'El servidor no está disponible.' }));
      if (!response.ok) throw new Error((typeof result?.error === 'string' && result.error) || (response.status === 401 ? 'Inicia sesión en Vercel para usar la vista previa.' : 'No se pudo completar la operación.'));
      return result;
    } catch (error) { if (error.name === 'AbortError') throw new Error('Se agotó la espera. Reintenta la misma operación; si hay un conflicto, vuelve a abrir el proyecto.'); if (error instanceof TypeError) throw new Error('No hay conexión con el servidor. Reintenta sin salir del formulario. La conversión rápida sigue disponible.'); throw error; }
    finally { clearTimeout(timer); }
  }
  function remember(project) { saved[project.id] = { ...saved[project.id], nombre: project.nombre }; persist(); }
  async function openProject(id) {
    active = await request('project.get', { id }); remember(active.proyecto); renderProject(); notify('Proyecto recuperado. Asocia las imágenes que falten; se conservan el orden y las rotaciones.');
  }
  async function listProjects() {
    active = null; content.replaceChildren(element('h3', 'Mis proyectos guardados'));
    const local = Object.entries(saved);
    for (const [id, item] of local) button(`Abrir: ${item.nombre || 'Proyecto guardado'}`, () => openProject(id), content, true);
    let result;
    try { result = await request('project.list'); }
    catch (error) { notify(`${error.message} Los accesos guardados de este navegador siguen visibles.`, true); return; }
    for (const project of result.proyectos) { remember(project); if (!local.some(([id]) => id === project.id)) button(`Abrir: ${project.nombre}`, () => openProject(project.id), content, true); }
    if (!Object.keys(saved).length) content.append(element('p', 'Todavía no tienes proyectos. Crea uno vacío o a partir de una plantilla.'));
    notify('Lista privada de este navegador.');
  }
  function newProject(template = null) {
    content.replaceChildren(element('h3', template ? 'Crear proyecto desde plantilla' : 'Crear proyecto'));
    const name = input('Nombre del proyecto', template?.nombre || 'Mi entrega');
    const id = crypto.randomUUID(), key = randomKey();
    button('Crear proyecto', async () => {
      if (!name.value.trim()) throw new Error('Escribe el nombre del proyecto.');
      saved[id] = { key, nombre: name.value.trim() }; persist();
      active = await request('project.create', { id, editKey: key, nombre: name.value.trim(), plantillaId: template?.id });
      remember(active.proyecto); renderProject(); notify('Proyecto creado. Selecciona las imágenes para sus páginas.');
    });
    content.append(element('p', 'Si falla la conexión, vuelve a pulsar Crear proyecto sin salir de este formulario: se usa el mismo identificador para evitar duplicados. Si recargaste, búscalo primero en Mis proyectos guardados.'));
  }
  async function mutate(action, data = {}) {
    active = await request(action, { id: active.proyecto.id, version: active.proyecto.version, ...data });
    remember(active.proyecto); renderProject(); notify(active.limpiezaPendiente ? 'Cambios guardados. La eliminación de anotaciones se reintentará cuando Atlas esté disponible.' : 'Cambios guardados.');
  }
  function renderProject() {
    content.replaceChildren(element('h3', active.proyecto.nombre));
    const name = input('Nombre del proyecto', active.proyecto.nombre);
    button('Guardar nombre', () => mutate('project.update', { nombre: name.value }));
    button('Volver a abrir proyecto', () => openProject(active.proyecto.id), content, true);
    button('Copiar enlace privado de edición', async () => {
      const key = saved[active.proyecto.id]?.key;
      if (!key) throw new Error('Este navegador no conserva la clave de edición de este proyecto.');
      const link = new URL(location.pathname, location.origin); link.hash = new URLSearchParams({ proyecto: active.proyecto.id, clave: key }).toString();
      await navigator.clipboard.writeText(link.href); notify('Enlace privado copiado. Quien lo posea podrá consultar, editar y eliminar este proyecto y sus anotaciones. No incluye tus imágenes ni tus plantillas personales.');
    }, content, true);
    content.append(element('p', 'Quien posea el enlace privado podrá editar y eliminar el proyecto. Guárdalo en un lugar seguro. Las fotos no se suben: en otro dispositivo tendrás que seleccionarlas de nuevo.'));
    const list = element('ol', undefined, 'project-pages');
    active.paginas.forEach((page, index) => {
      const row = element('li', undefined, 'project-page'); row.dataset.pageId = page.id;
      row.append(element('h4', `${index + 1}. ${page.titulo}`), element('p', `Posición: ${page.posicion + 1} · Rotación: ${page.rotacion}°`));
      if (page.indicaciones) row.append(element('p', page.indicaciones));
      const title = input('Título de la página', page.titulo, false, row);
      button('Guardar título', () => mutate('page.update', { paginaId: page.id, titulo: title.value, rotacion: page.rotacion }), row, true);
      button('Girar 90°', () => mutate('page.update', { paginaId: page.id, titulo: page.titulo, rotacion: (page.rotacion + 90) % 360 }), row, true);
      for (const [label, offset] of [['Subir página', -1], ['Bajar página', 1]]) {
        const control = button(label, () => { const order = active.paginas.map(item => item.id); [order[index], order[index + offset]] = [order[index + offset], order[index]]; return mutate('page.reorder', { orden: order }); }, row, true);
        control.disabled = index + offset < 0 || index + offset >= active.paginas.length;
      }
      const fileLabel = element('label', images.has(page.id) ? `Imagen asociada: ${images.get(page.id).name}` : 'Seleccionar imagen para esta página', 'project-field');
      const file = element('input'); file.type = 'file'; file.accept = 'image/jpeg,image/png,.jpg,.jpeg,.png';
      file.addEventListener('change', () => { if (file.files[0]) { images.set(page.id, file.files[0]); fileLabel.firstChild.textContent = `Imagen asociada: ${file.files[0].name}`; notify('Imagen asociada solo en este dispositivo.'); } });
      fileLabel.append(file); row.append(fileLabel);
      button('Abrir página y anotaciones', () => openNotes(page), row, true);
      button('Eliminar página', async () => { if (!confirm(`¿Eliminar la página «${page.titulo}» y sus anotaciones?`)) return; await mutate('page.delete', { paginaId: page.id }); images.delete(page.id); }, row, true);
      list.append(row);
    });
    content.append(list);
    const title = input('Título de una nueva página', 'Nueva evidencia'), pageId = crypto.randomUUID();
    const add = button('Agregar página', () => mutate('page.create', { paginaId: pageId, titulo: title.value })); add.disabled = active.paginas.length >= 15;
    button('Preparar PDF con este proyecto', async () => {
      if (!active.paginas.length) throw new Error('Agrega al menos una página.');
      if (active.paginas.some(page => !images.has(page.id))) throw new Error('Selecciona una imagen para cada página antes de preparar el PDF. Se conservarán el orden y las rotaciones.');
      if (!window.FotoListo) throw new Error('No se cargó el convertidor. Recarga la página.');
      if (window.FotoListo.hasPhotos() && !confirm('¿Reemplazar las fotos de la conversión rápida con este proyecto?')) return;
      await window.FotoListo.loadProject(active.paginas.map(page => ({ file: images.get(page.id), rotation: page.rotacion })), active.proyecto.nombre);
      notify('Proyecto preparado en Tus fotos. Pulsa Crear PDF y después Descargar PDF. Los cambios que hagas en la conversión rápida son temporales; para guardarlos edita las páginas del proyecto.');
      document.getElementById('photos-title').scrollIntoView({ behavior: 'smooth' });
    });
    button('Eliminar proyecto', async () => {
      if (!confirm(`¿Eliminar «${active.proyecto.nombre}», sus páginas y anotaciones?`)) return;
      const id = active.proyecto.id, result = await request('project.delete', { id, version: active.proyecto.version });
      active.paginas.forEach(page => images.delete(page.id)); delete saved[id]; persist(); await listProjects();
      notify(result.limpiezaPendiente ? 'Proyecto eliminado. Limpieza de anotaciones pendiente; usa Reintentar limpieza cuando vuelva Atlas.' : 'Proyecto y anotaciones eliminados.');
    }, content, true);
    const notes = element('div', undefined, 'project-notes'); notes.id = 'project-notes'; content.append(notes);
  }
  async function openNotes(page) {
    const target = document.getElementById('project-notes');
    target.replaceChildren(element('h3', `Anotaciones: ${page.titulo}`), element('p', `Supabase: posición ${page.posicion + 1}, rotación ${page.rotacion}°. Anotaciones de MongoDB Atlas:`));
    button('Recargar anotaciones', () => openNotes(page), target, true);
    const result = await request('note.list', { id: active.proyecto.id, paginaId: page.id });
    for (const note of result.anotaciones) {
      const block = element('div', undefined, 'annotation'), value = input('Anotación guardada', note.texto, true, block, 4000);
      button('Guardar anotación', async () => { await request('note.update', { id: active.proyecto.id, paginaId: page.id, anotacionId: note.id, version: note.version, texto: value.value }); await openNotes(page); notify('Anotación actualizada.'); }, block, true);
      button('Eliminar anotación', async () => { if (!confirm('¿Eliminar esta anotación?')) return; await request('note.delete', { id: active.proyecto.id, paginaId: page.id, anotacionId: note.id, version: note.version }); await openNotes(page); notify('Anotación eliminada.'); }, block, true);
      target.append(block);
    }
    if (!result.anotaciones.length) target.append(element('p', 'Esta página todavía no tiene anotaciones.'));
    const value = input('Nueva anotación', '', true, target, 4000), id = crypto.randomUUID();
    button('Agregar anotación', async () => { await request('note.create', { id: active.proyecto.id, paginaId: page.id, anotacionId: id, texto: value.value }); await openNotes(page); notify('Anotación guardada.'); }, target);
    target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  async function listTemplates() {
    const result = await request('template.list'); content.replaceChildren(element('h3', 'Mis plantillas'));
    button('Crear plantilla', () => editTemplate());
    for (const template of result.plantillas) {
      const row = element('div', undefined, 'project-page'); row.append(element('h4', template.nombre), element('p', `${template.secciones.length} secciones`));
      button('Consultar y editar plantilla', async () => editTemplate((await request('template.get', { id: template.id })).plantilla), row, true);
      button('Crear proyecto desde plantilla', () => newProject(template), row);
      button('Eliminar plantilla', async () => { if (!confirm(`¿Eliminar la plantilla «${template.nombre}»? Los proyectos existentes se conservarán.`)) return; await request('template.delete', { id: template.id, version: template.version }); await listTemplates(); notify('Plantilla eliminada. Los proyectos existentes no cambian.'); }, row, true);
      content.append(row);
    }
    notify('Plantillas privadas de este navegador.');
  }
  function editTemplate(template = null) {
    content.replaceChildren(element('h3', template ? 'Editar plantilla' : 'Crear plantilla'));
    const name = input('Nombre de la plantilla', template?.nombre || 'Práctica de redes');
    content.append(element('p', 'Una sección por línea: Título | Indicaciones. Entre 1 y 15 secciones, en el orden de las páginas.'));
    const sectionText = input('Secciones e indicaciones', template ? template.secciones.map(item => `${item.titulo} | ${item.indicaciones}`).join('\n') : 'Portada | Nombre de la práctica y fecha\nTopología | Agrega la captura de tu red\nPrueba de ping | Incluye el resultado de conectividad\nConclusión | Explica lo que aprendiste', true, content, 32000);
    const id = template?.id || crypto.randomUUID();
    button('Guardar plantilla', async () => {
      const secciones = sectionText.value.split('\n').filter(line => line.trim()).map(line => { const [titulo, ...rest] = line.split('|'); return { titulo: titulo.trim(), indicaciones: rest.join('|').trim() || 'Sin indicaciones' }; });
      await request(template ? 'template.update' : 'template.create', { id, nombre: name.value, secciones, version: template?.version }); await listTemplates(); notify('Plantilla guardada.');
    });
  }
  try {
    owner = localStorage.getItem('fotolisto.key.v1');
    if (!owner || !/^[A-Za-z0-9_-]{43}$/.test(owner)) { owner = randomKey(); localStorage.setItem('fotolisto.key.v1', owner); }
    saved = Object.create(null);
    const stored = JSON.parse(localStorage.getItem('fotolisto.projects.v1') || '{}');
    if (stored && typeof stored === 'object') for (const [id, value] of Object.entries(stored)) if (validId(id) && value && typeof value === 'object') saved[id] = value;
  } catch { host.append(element('p', 'Mis proyectos PDF necesita almacenamiento local habilitado en este navegador. La conversión rápida sigue disponible.')); return; }
  host.append(element('h2', 'Mis proyectos PDF'), element('p', 'Guarda la estructura de tu entrega sin registrarte. Nombres, secciones y anotaciones se guardan en la nube; las imágenes permanecen en tu dispositivo. Si borras los datos del navegador perderás sus accesos guardados. Conserva el enlace privado de cada proyecto.'), toolbar, status, content);
  button('Mis proyectos guardados', listProjects, toolbar, true);
  button('Crear proyecto vacío', () => newProject(), toolbar);
  button('Mis plantillas', listTemplates, toolbar, true);
  button('Crear plantilla', () => editTemplate(), toolbar, true);
  button('Reintentar limpieza', async () => { const result = await request('cleanup.retry'); notify(result.limpiezaPendiente ? 'Atlas sigue sin responder. La limpieza continúa pendiente.' : 'No quedan anotaciones pendientes de eliminación.'); }, toolbar, true);
  button('Conversión rápida', () => document.getElementById('photos-title').scrollIntoView({ behavior: 'smooth' }), toolbar, true);
  const fragment = new URLSearchParams(location.hash.slice(1)), importedId = fragment.get('proyecto'), importedKey = fragment.get('clave');
  if (importedId || importedKey) {
    history.replaceState(null, '', location.pathname + location.search);
    if (validId(importedId) && /^[A-Za-z0-9_-]{43}$/.test(importedKey || '')) { saved[importedId] = { key: importedKey, nombre: 'Proyecto compartido' }; persist(); document.getElementById('projects-section').open = true; run(() => openProject(importedId)); }
    else notify('El enlace privado no tiene un formato válido.', true);
  } else content.append(element('p', 'Abre Mis proyectos guardados o crea una plantilla para comenzar.'));
})();
