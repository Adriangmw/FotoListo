import { mkdir, copyFile } from 'node:fs/promises';
// Explicit allowlist: server code, credentials, tests and reports are never static assets.
export const publicFiles = ['verificar.html','verificar.js','index.html','app.js','pdf.js','styles.css','projects.js','projects.css','robots.txt','sitemap.xml'];
await mkdir('dist', { recursive: true });
await Promise.all(publicFiles.map(name => copyFile(name, `dist/${name}`)));
console.log('Build: 8 archivos p�blicos copiados; API y secretos excluidos.');

