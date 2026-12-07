(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const photos = [];
  const MAX_TOTAL_BYTES = 80 * 1048576, MAX_PIXELS = 50_000_000;
  const WORK_SIDE = 3508, MAX_PREPARED_BYTES = 40 * 1048576;
  let cancelled = false;
  let busy = false, sequence = 0, pdfURL = null, dragged = null;
  let session = 0, pdfBlob = null, pdfName = "", sharing = false;
  const icons = {
    up: '<path d="m6 10 6-6 6 6M12 4v16"/>',
    down: '<path d="m6 14 6 6 6-6M12 4v16"/>',
    rotate: '<path d="M20 7v5h-5M19 11a7 7 0 1 0-1 6M20 7l-2 3"/>',
    remove: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>'
  };
  const pause = () => new Promise(resolve => setTimeout(resolve, 0));
  const megabytes = size => `${(size / 1048576).toFixed(1)} MB`;
  function message(lines = [], error = false) {
    $('messages').replaceChildren(...lines.map(line => { const p = document.createElement('p'); p.textContent = line; return p; }));
    $('messages').classList.toggle('error', error);
  }
  function clearPDF() {
    pdfBlob = null; pdfName = "";
    if (pdfURL) URL.revokeObjectURL(pdfURL);
    pdfURL = null; $('download').removeAttribute('href'); $('result').hidden = true; $('progress-wrap').hidden = true;
  }
  function resetSession() {
    // Also runs for history-cache navigation. Pending work cannot repopulate the page.
    session++;
    clearPDF();
    photos.forEach(photo => URL.revokeObjectURL(photo.thumb));
    photos.length = 0;
    busy = false; dragged = null;
    $('files').value = '';
    $('filename').value = 'Mis fotos';
    $('download').removeAttribute('download');
    $('result-info').textContent = '';
    $('progress-label').textContent = 'Preparando…';
    $('progress').value = 0;
    $('dropzone').classList.remove('dragover');
    message(); render();
  }
  function filename() {
    const value = $('filename').value.trim().replace(/\.pdf$/i, '').replace(/[<>:"/\\|?*\x00-\x1f]/g, '-').replace(/[. ]+$/g, '').slice(0, 100);
    return `${value || 'Mis fotos'}.pdf`;
  }
  function sync() {
    $('cancel').hidden = !busy;
    $('cancel').disabled = cancelled;
    $('cancel').textContent = cancelled ? 'Deteniendo…' : 'Cancelar proceso';
    $('count').textContent = `${photos.length} / 15`;
    $('paper-count').textContent = photos.length ? `${photos.length} ${photos.length === 1 ? 'página' : 'páginas'}` : 'Tu próximo PDF';
    $('choose').disabled = busy || photos.length >= 15;
    $('files').disabled = busy || photos.length >= 15;
    $('generate').disabled = busy || !photos.length;
    $('filename').disabled = busy;
    $('empty').hidden = photos.length > 0;
    $('list-hint').hidden = photos.length === 0;
    $('start-hint').hidden = photos.length > 0;
    document.querySelector('.photos-panel').classList.toggle('has-photos', photos.length > 0);
    document.querySelector('.photos-panel').setAttribute('aria-busy', String(busy));
    $('photo-list').querySelectorAll('button').forEach(button => {
      const index = photos.findIndex(photo => String(photo.id) === button.closest('li').dataset.id);
      button.disabled = busy || (button.dataset.action === 'up' && index === 0) || (button.dataset.action === 'down' && index === photos.length - 1);
    });
  }
  function render(focus) {
    const fragment = document.createDocumentFragment();
    photos.forEach((photo, index) => {
      const li = document.createElement('li'); li.className = 'photo-card'; li.dataset.id = photo.id;
      li.draggable = matchMedia('(pointer: fine)').matches;
      const number = document.createElement('span'); number.className = 'photo-number'; number.textContent = String(index + 1).padStart(2, '0');
      const thumb = document.createElement('div'); thumb.className = 'thumbnail';
      const img = document.createElement('img'); img.src = photo.thumb; img.alt = `Vista previa de ${photo.file.name}`; img.style.transform = `rotate(${photo.rotation}deg)`; img.draggable = false; thumb.append(img);
      const info = document.createElement('div'); info.className = 'photo-info';
      const name = document.createElement('span'); name.className = 'photo-name'; name.textContent = photo.file.name; name.title = photo.file.name;
      const meta = document.createElement('span'); meta.className = 'photo-meta';
      const landscape = photo.rotation % 180 ? photo.height > photo.width : photo.width > photo.height;
      meta.textContent = `${landscape ? 'Horizontal' : 'Vertical'} · ${photo.rotation}°`;
      info.append(name, meta);
      const actions = document.createElement('div'); actions.className = 'photo-actions';
      [['up', 'Subir'], ['down', 'Bajar'], ['rotate', 'Girar 90°'], ['remove', 'Quitar']].forEach(([action, label]) => {
        const button = document.createElement('button'); button.type = 'button'; button.className = `icon-button ${action}`; button.dataset.action = action;
        button.setAttribute('aria-label', `${label}: ${photo.file.name}`); button.title = label;
        button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[action]}</svg>`;
        actions.append(button);
      });
      li.append(number, thumb, info, actions); fragment.append(li);
    });
    $('photo-list').replaceChildren(fragment); sync();
    if (focus) $('photo-list').querySelector(`[data-id="${focus.id}"] [data-action="${focus.action}"]`)?.focus();
  }
  function progress(value, label) { $('progress-wrap').hidden = false; $('progress').value = value; $('progress-label').textContent = label; }
  async function validate(file) {
    if (file.size > 30 * 1048576) throw new Error(`pesa ${(file.size / 1048576).toFixed(2)} MB; el máximo por foto es 30 MB. Elige una copia más ligera.`);
    if (!/\.(jpe?g|png)$/i.test(file.name)) throw new Error('elige una foto JPG o PNG.');
    const bytes = new Uint8Array(await file.arrayBuffer());
    const view = new DataView(bytes.buffer);
    let width = 0, height = 0;
    let swapAxes = false;
    function readOrientation(start, end) {
      if (start + 8 > end) return;
      const order = view.getUint16(start), le = order === 0x4949;
      if ((!le && order !== 0x4d4d) || view.getUint16(start + 2, le) !== 42) return;
      const dir = start + view.getUint32(start + 4, le);
      if (dir < start + 8 || dir + 2 > end) return;
      const count = view.getUint16(dir, le);
      for (let i = 0, p = dir + 2; i < count && p + 12 <= end; i++, p += 12) {
        if (view.getUint16(p, le) === 274 && view.getUint16(p + 2, le) === 3 && view.getUint32(p + 4, le) === 1) {
          const o = view.getUint16(p + 8, le); swapAxes = o >= 5 && o <= 8; return;
        }
      }
    }
    if (bytes.length >= 24 && bytes.slice(0, 8).every((v, i) => v === [137,80,78,71,13,10,26,10][i])) {
      width = view.getUint32(16); height = view.getUint32(20);
      for (let p = 8; p + 12 <= bytes.length;) {
        const n = view.getUint32(p), end = p + 8 + n;
        if (end + 4 > bytes.length) break;
        if (view.getUint32(p + 4) === 0x65584966) { readOrientation(p + 8, end); break; }
        p = end + 4;
      }
    } else if (bytes[0] === 255 && bytes[1] === 216) {
      let at = 2;
      while (at + 3 < bytes.length) {
        if (bytes[at++] !== 255) break;
        while (bytes[at] === 255) at++;
        const marker = bytes[at++];
        if (marker === 217 || marker === 218) break;
        if (marker === 1 || (marker >= 208 && marker <= 215)) continue;
        if (at + 2 > bytes.length) break;
        const length = view.getUint16(at);
        if (length < 2 || at + length > bytes.length) break;
        if (marker === 225 && length >= 16 && view.getUint32(at + 2) === 0x45786966 && view.getUint16(at + 6) === 0) readOrientation(at + 8, at + length);
        if ([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker) && length >= 8) {
          height = view.getUint16(at + 3); width = view.getUint16(at + 5);
        }
        at += length;
      }
    }
    if (!width || !height) throw new Error('no es un JPG o PNG válido, o está dañada.');
    const excess = [];
    if (width * height > MAX_PIXELS) excess.push(`${(width * height / 1e6).toFixed(2)} MP (máximo: 50 megapíxeles)`);
    if (Math.max(width, height) > 16384) excess.push(`lado de ${Math.max(width, height)} px (máximo: 16 384 px)`);
    if (excess.length) throw new Error(`${width} × ${height} px: ${excess.join('; ')}. Usa una copia más pequeña.`);
    return { width, height, swapAxes };
  }
  async function decode(file, dimensions) {
    if ('createImageBitmap' in window) {
      try {
        const options = { imageOrientation: 'from-image' };
        if (dimensions && Math.max(dimensions.width, dimensions.height) > WORK_SIDE) {
          // One resize dimension preserves aspect ratio, including EXIF rotation.
          // The output width is measured after applying the metadata orientation.
          const scale = Math.min(1, WORK_SIDE / Math.max(dimensions.width, dimensions.height));
          options.resizeWidth = Math.max(1, Math.floor((dimensions.swapAxes ? dimensions.height : dimensions.width) * scale));
          options.resizeQuality = 'high';
        }
        const bitmap = await createImageBitmap(file, options);
        if (bitmap.width > WORK_SIDE || bitmap.height > WORK_SIDE) { bitmap.close(); throw new Error('Resolución no admitida.'); }
        return { image: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
      } catch { /* Only modest images may use the legacy full-size decoder. */ }
    }
    if (dimensions && dimensions.width * dimensions.height > 26_000_000) throw new Error('este navegador no pudo reducir la foto grande. Actualiza el navegador o elige una copia de menor resolución.');
    const url = URL.createObjectURL(file), img = new Image();
    try {
      img.src = url; await img.decode();
      if (img.naturalWidth * img.naturalHeight > 26_000_000 || img.naturalWidth > 16384 || img.naturalHeight > 16384) throw new Error('Resolución no admitida.');
      return { image: img, width: img.naturalWidth, height: img.naturalHeight, close: () => { img.src = ''; URL.revokeObjectURL(url); } };
    } catch { URL.revokeObjectURL(url); throw new Error('el navegador no pudo leerla. Puede estar dañada o faltar memoria; prueba con una copia más pequeña.'); }
  }
  function canvasBlob(canvas, quality) {
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob && blob.type === 'image/jpeg' ? resolve(blob) : reject(new Error('El dispositivo no pudo procesar la imagen. Prueba con una foto más pequeña.')), 'image/jpeg', quality));
  }
  async function raster(source, rotation, maxSide, quality) {
    const rotated = rotation % 180 !== 0;
    const width = rotated ? source.height : source.width, height = rotated ? source.width : source.height;
    const scale = Math.min(1, maxSide / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale)); canvas.height = Math.max(1, Math.round(height * scale));
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('No hay memoria suficiente. Prueba con menos fotos o con fotos más pequeñas.');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.translate(canvas.width / 2, canvas.height / 2); ctx.rotate(rotation * Math.PI / 180);
      ctx.drawImage(source.image, -source.width * scale / 2, -source.height * scale / 2, source.width * scale, source.height * scale);
      return { blob: await canvasBlob(canvas, quality), width: canvas.width, height: canvas.height };
    } finally { canvas.width = 0; canvas.height = 0; }
  }
  async function addFiles(files) {
    if (busy || !files.length) return;
    const operation = session;
    cancelled = false; busy = true; sync(); message();
    let added = 0, omitted = 0; const errors = [];
    try {
      for (const [index, file] of Array.from(files).entries()) {
        if (index >= 15) { omitted = files.length - index; break; }
        if (photos.length >= 15) { omitted = files.length - index; break; }
        progress(Math.round(index / files.length * 100), `Revisando foto ${index + 1} de ${files.length}…`); await pause();
        if (operation !== session || cancelled) return;
        let source;
        try {
          const totalBytes = photos.reduce((total, photo) => total + photo.originalSize, 0) + file.size;
          if (totalBytes > MAX_TOTAL_BYTES) throw new Error(`con esta foto la selección pesa ${(totalBytes / 1048576).toFixed(2)} MB; el máximo total es 80 MB. Quita una foto o usa una copia más ligera.`);
          const dimensions = await validate(file);
          if (operation !== session || cancelled) return;
          source = await decode(file, dimensions);
          if (operation !== session || cancelled) return;
          const prepared = await raster(source, 0, WORK_SIDE, .92);
          if (operation !== session || cancelled) return;
          if (photos.reduce((total, photo) => total + photo.file.size, 0) + prepared.blob.size > MAX_PREPARED_BYTES) throw new Error('las copias preparadas superan los 40 MB. Quita alguna foto e inténtalo de nuevo.');
          const thumb = await raster(source, 0, 240, .8);
          if (operation !== session || cancelled) return;
          photos.push({ id: ++sequence, file: new File([prepared.blob], file.name, { type: 'image/jpeg' }), originalSize: file.size, thumb: URL.createObjectURL(thumb.blob), width: prepared.width, height: prepared.height, rotation: 0 });
          if (added++ === 0) clearPDF();
        } catch (error) { if (operation !== session || cancelled) return; errors.push(`${file.name}: ${error.message || 'no se pudo procesar. Prueba con una foto más pequeña.'}`); }
        finally { source?.close(); }
      }
      const lines = added ? [`${added} ${added === 1 ? 'foto añadida' : 'fotos añadidas'}. Puedes cambiar su orden y girarlas.`] : [];
      if (omitted) errors.push(`El límite es de 15 fotos; se revisan hasta 15 archivos por selección. ${omitted} ${omitted === 1 ? 'archivo no se añadió' : 'archivos no se añadieron'}.`);
      message([...lines, ...errors], errors.length > 0);
    } finally { if (operation === session) { busy = false; $('files').value = ''; $('progress-wrap').hidden = true; if (cancelled) message(['Proceso cancelado. Se conservan las fotos que ya estaban listas.']); render(); } }
  }
  $('choose').addEventListener('click', () => $('files').click());
  $('cancel').addEventListener('click', () => { if (busy) { cancelled = true; sync(); message(['Deteniendo el proceso. Espera a que termine la imagen actual.']); } });
  $('files').addEventListener('change', event => addFiles(Array.from(event.target.files)));
  $('photo-list').addEventListener('click', event => {
    const button = event.target.closest('button'); if (!button || busy) return;
    const id = Number(button.closest('li').dataset.id), index = photos.findIndex(photo => photo.id === id);
    if (index < 0) return;
    const action = button.dataset.action, photo = photos[index];
    if (action === 'up' && index > 0) [photos[index - 1], photos[index]] = [photos[index], photos[index - 1]];
    if (action === 'down' && index < photos.length - 1) [photos[index + 1], photos[index]] = [photos[index], photos[index + 1]];
    if (action === 'rotate') photo.rotation = (photo.rotation + 90) % 360;
    if (action === 'remove') { URL.revokeObjectURL(photo.thumb); photos.splice(index, 1); }
    clearPDF(); render(action === 'remove' ? { id: photos[Math.min(index, photos.length - 1)]?.id, action } : { id, action });
    message([action === 'remove' ? 'Foto quitada.' : action === 'rotate' ? `Foto girada a ${photo.rotation}°.` : 'Orden actualizado.']);
    if (!photos.length) $('choose').focus();
  });
  $('photo-list').addEventListener('dragstart', event => {
    const row = event.target.closest('li');
    if (busy || !row || event.target.closest('button')) { event.preventDefault(); return; }
    dragged = Number(row.dataset.id); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', String(dragged)); row.classList.add('dragging');
  });
  $('photo-list').addEventListener('dragover', event => { if (dragged === null || busy) return; event.preventDefault(); event.dataTransfer.dropEffect = 'move'; const row = event.target.closest('li'); document.querySelectorAll('.drag-target').forEach(el => el.classList.remove('drag-target')); row?.classList.add('drag-target'); });
  $('photo-list').addEventListener('drop', event => {
    if (dragged === null || busy) return;
    event.preventDefault(); const row = event.target.closest('li');
    const from = photos.findIndex(photo => photo.id === dragged), to = photos.findIndex(photo => String(photo.id) === row?.dataset.id);
    if (from >= 0 && to >= 0 && from !== to) { photos.splice(to, 0, photos.splice(from, 1)[0]); clearPDF(); render(); message(['Orden actualizado.']); }
    dragged = null; document.querySelectorAll('.drag-target,.dragging').forEach(el => el.classList.remove('drag-target', 'dragging'));
  });
  $('photo-list').addEventListener('dragend', () => { dragged = null; document.querySelectorAll('.drag-target,.dragging').forEach(el => el.classList.remove('drag-target', 'dragging')); });
  ['dragenter', 'dragover'].forEach(type => $('dropzone').addEventListener(type, event => { event.preventDefault(); if (!busy && dragged === null) $('dropzone').classList.add('dragover'); }));
  ['dragleave', 'drop'].forEach(type => $('dropzone').addEventListener(type, () => $('dropzone').classList.remove('dragover')));
  $('dropzone').addEventListener('drop', event => { event.preventDefault(); if (dragged === null) addFiles(Array.from(event.dataTransfer.files)); });
  // Prevent dropping a file outside the picker from navigating away and losing edits.
  window.addEventListener('dragover', event => event.preventDefault());
  window.addEventListener('drop', event => event.preventDefault());
  $('filename').addEventListener('input', () => { if (pdfURL && photos.length) { pdfName = filename(); $('download').download = pdfName; } });
  $('generate').addEventListener('click', async () => {
    if (busy || !photos.length) return;
    const operation = session;
    cancelled = false; busy = true; clearPDF(); sync(); message(); let pdf;
    let current = '';
    try {
      if (typeof window.PhotoPDF !== 'function') throw new Error('No se cargó el generador de PDF. Recarga la página e inténtalo de nuevo.');
      pdf = new window.PhotoPDF();
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i]; current = photo.file.name;
        progress(Math.round(i / photos.length * 95), `Preparando página ${i + 1} de ${photos.length}…`); await pause();
        if (operation !== session || cancelled) return;
        let source;
        try {
          let image = { blob: photo.file, width: photo.width, height: photo.height };
          if (photo.rotation) {
            source = await decode(photo.file);
            if (operation !== session || cancelled) return;
            image = await raster(source, photo.rotation, WORK_SIDE, .92);
          }
          if (operation !== session || cancelled) return;
          const bytes = new Uint8Array(await image.blob.arrayBuffer());
          if (operation !== session || cancelled) return;
          pdf.addPage(bytes, image.width, image.height);
        } finally { source?.close(); }
      }
      progress(98, 'Uniendo las páginas…'); await pause();
      if (operation !== session || cancelled) return;
      const blob = pdf.build(); pdfBlob = blob; pdfName = filename(); pdfURL = URL.createObjectURL(blob);
      $('download').href = pdfURL; $('download').download = pdfName;
      $('share').hidden = !canSharePDF();
      $('save-help').textContent = canSharePDF() ? 'En iPhone: pulsa Guardar o compartir PDF y elige Guardar en Archivos. Si abriste desde WhatsApp y no aparece esa opción, abre esta página en Safari.' : 'Pulsa Descargar PDF. En iPhone, abre esta página en Safari si el visor no ofrece Guardar en Archivos. No compartas la dirección temporal del visor: comparte el archivo PDF.';
      $('result-title').textContent = '¡Tu PDF está listo!';
      $('result-info').textContent = `${photos.length} ${photos.length === 1 ? 'página' : 'páginas'} · ${megabytes(blob.size)} · Listo para guardar`;
      $('result').hidden = false; progress(100, 'PDF creado. Pulsa Descargar PDF para guardarlo.');
      message(['¡Listo! Tu PDF está preparado para descargar.']); $('download').focus();
    } catch (error) { if (operation !== session || cancelled) return; clearPDF(); message([`No se pudo crear el PDF${current ? ` al procesar «${current}»` : ''}. ${error.message || 'El dispositivo puede haberse quedado sin memoria. Prueba con menos fotos o fotos más pequeñas.'}`], true); $('progress-wrap').hidden = true; }
    finally { pdf?.dispose(); if (operation === session) { busy = false; if (cancelled) { clearPDF(); message(['Proceso cancelado. Tus fotos siguen listas para intentarlo de nuevo.']); } sync(); } }
  });
  function setTheme(dark) { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; $('theme-icon').textContent = dark ? '☀' : '☾'; $('theme').setAttribute('aria-label', `Activar modo ${dark ? 'claro' : 'oscuro'}`); }
  setTheme(false);
  $('theme').addEventListener('click', () => setTheme(document.documentElement.dataset.theme !== 'dark'));
  function canSharePDF() {
    try { return !!(pdfBlob && navigator.share && navigator.canShare && navigator.canShare({ files: [new File([pdfBlob], pdfName, { type: 'application/pdf' })] })); }
    catch { return false; }
  }
  function finishExport(label) {
    photos.forEach(photo => URL.revokeObjectURL(photo.thumb));
    photos.length = 0; $('files').value = ''; $('filename').value = 'Mis fotos';
    $('progress-wrap').hidden = true; $('progress').value = 0;
    $('result-title').textContent = label;
    $('result-info').textContent = 'La selección se reinició. Conservamos temporalmente el PDF para que puedas volver a guardarlo; se libera al empezar otro o salir.';
    render(); message(['Fotos retiradas de la selección. Revisa el archivo en Descargas o Archivos.']);
  }
  $('download').addEventListener('click', event => {
    if (!pdfURL || busy || sharing) { event.preventDefault(); return; }
    // Let the browser consume the link first. Retain its URL for previews/retries.
    const operation = session, exportedURL = pdfURL;
    setTimeout(() => { if (operation === session && pdfURL === exportedURL) finishExport('Descarga solicitada'); }, 0);
  });
  $('share').addEventListener('click', async () => {
    if (busy || sharing || !pdfBlob) return;
    if (!canSharePDF()) { message(['Este navegador no permite compartir el archivo. Usa Descargar PDF o abre la página en Safari.'], true); return; }
    const operation = session, exportedURL = pdfURL;
    const file = new File([pdfBlob], pdfName, { type: 'application/pdf' });
    sharing = true; busy = true; sync(); $('cancel').hidden = true; $('share').disabled = true;
    try {
      await navigator.share({ files: [file] });
      if (operation === session && pdfURL === exportedURL) finishExport('PDF entregado al menú de compartir');
    } catch (error) {
      if (operation === session) message([error.name === 'AbortError' ? 'No se completó el guardado. Tu PDF y tus fotos siguen disponibles para intentarlo de nuevo.' : 'No se pudo abrir el menú de compartir. Tu PDF sigue disponible: prueba Descargar PDF o abre la página en Safari.'], error.name !== 'AbortError');
    } finally { sharing = false; if (operation === session) { busy = false; $('share').disabled = false; sync(); } }
  });
  $('restart').addEventListener('click', () => { if (!sharing) resetSession(); });
  window.addEventListener('pagehide', resetSession);
  window.addEventListener('pageshow', event => { if (event.persisted) resetSession(); });
  // Project images are prepared locally, then swapped atomically into the existing converter.
  window.FotoListo = Object.freeze({
    hasPhotos: () => photos.length > 0,
    async loadProject(entries, name) {
      if (busy || sharing) throw new Error('Espera a que termine el proceso actual del PDF.');
      if (!Array.isArray(entries) || entries.length < 1 || entries.length > 15 || entries.some(item => !(item.file instanceof File) || ![0,90,180,270].includes(item.rotation))) throw new Error('El proyecto debe contener entre 1 y 15 imágenes con rotaciones válidas.');
      if (entries.reduce((total, item) => total + item.file.size, 0) > MAX_TOTAL_BYTES) throw new Error('Las imágenes del proyecto superan los 80 MB.');
      const operation = session, staged = [];
      let committed = false, preparedBytes = 0;
      const check = () => { if (operation !== session || cancelled) throw new Error('Preparación cancelada.'); };
      busy = true; cancelled = false; sync();
      try {
        for (const [index, item] of entries.entries()) {
          let source;
          try {
            progress(Math.round(index / entries.length * 100), 'Preparando imagen del proyecto ' + (index + 1) + '.');
            const dimensions = await validate(item.file); check();
            source = await decode(item.file, dimensions); check();
            const prepared = await raster(source, 0, WORK_SIDE, .92); check();
            preparedBytes += prepared.blob.size;
            if (preparedBytes > MAX_PREPARED_BYTES) throw new Error('Las copias preparadas superan los 40 MB.');
            const thumb = await raster(source, 0, 240, .8); check();
            staged.push({ id: ++sequence, file: new File([prepared.blob], item.file.name, { type: 'image/jpeg' }), originalSize: item.file.size, thumb: URL.createObjectURL(thumb.blob), width: prepared.width, height: prepared.height, rotation: item.rotation });
          } finally { source?.close(); }
        }
        check(); clearPDF();
        photos.forEach(photo => URL.revokeObjectURL(photo.thumb));
        photos.splice(0, photos.length, ...staged); committed = true;
        $('filename').value = String(name || 'Mi proyecto').slice(0, 100);
        message(['Proyecto preparado. El orden y los giros guardados se aplicarán al crear el PDF.']);
      } finally {
        if (!committed) staged.forEach(photo => URL.revokeObjectURL(photo.thumb));
        if (operation === session) { busy = false; $('progress-wrap').hidden = true; render(); }
      }
    }
  });
  render();
})();
