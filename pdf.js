/* Minimal PDF 1.4 writer. JPEG pixels only: no source names, EXIF or other metadata. */
(() => {
  'use strict';
  const encode = text => new TextEncoder().encode(text);
  class PhotoPDF {
    constructor() { this.pages = []; this.totalBytes = 0; }
    addPage(jpeg, width, height) {
      if (!(jpeg instanceof Uint8Array) || !width || !height) throw new Error('Página no válida.');
      if (this.totalBytes + jpeg.byteLength > 40 * 1024 * 1024) throw new Error('El PDF supera el límite de procesamiento de 40 MB. Prueba con menos fotos.');
      this.totalBytes += jpeg.byteLength;
      this.pages.push({ jpeg, width, height });
    }
    build() {
      const chunks = [], offsets = [0]; let length = 0;
      const append = value => { const bytes = typeof value === 'string' ? encode(value) : value; chunks.push(bytes); length += bytes.length; };
      const object = (id, content, stream) => {
        offsets[id] = length; append(`${id} 0 obj\n${content}`);
        if (stream) { append('\nstream\n'); append(stream); append('\nendstream'); }
        append('\nendobj\n');
      };
      append('%PDF-1.4\n%FotoListo\n');
      object(1, '<< /Type /Catalog /Pages 2 0 R >>');
      object(2, `<< /Type /Pages /Count ${this.pages.length} /Kids [${this.pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
      this.pages.forEach(({ jpeg, width, height }, i) => {
        const id = 3 + i * 3;
        const [pw, ph] = width > height ? [841.8898, 595.2756] : [595.2756, 841.8898];
        const scale = Math.min((pw - 48) / width, (ph - 48) / height);
        const w = width * scale, h = height * scale;
        const n = x => x.toFixed(4);
        const commands = encode(`q\n${n(w)} 0 0 ${n(h)} ${n((pw - w) / 2)} ${n((ph - h) / 2)} cm\n/Photo Do\nQ`);
        object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Photo ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R >>`);
        object(id + 1, `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
        object(id + 2, `<< /Length ${commands.length} >>`, commands);
      });
      const xref = length;
      append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
      for (let i = 1; i < offsets.length; i++) append(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
      append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
      return new Blob(chunks, { type: 'application/pdf' });
    }
    dispose() { this.pages.length = 0; this.totalBytes = 0; }
  }
  window.PhotoPDF = PhotoPDF;
})();
