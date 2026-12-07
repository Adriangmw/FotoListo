import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
const files = new Set(['index.html','app.js','pdf.js','styles.css','projects.js','projects.css','robots.txt','sitemap.xml']);
const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.xml':'application/xml', '.txt':'text/plain' };
export async function startServer(handler, port = 8774) {
  const config = JSON.parse(await fs.readFile('vercel.json','utf8'));
  const server = http.createServer(async (req,res) => {
    for (const header of config.headers[0].headers) res.setHeader(header.key, header.value);
    const name = new URL(req.url, 'http://localhost').pathname;
    if (name === '/api/data') {
      let size = 0, chunks = [];
      for await (const chunk of req) { size += chunk.length; if (size > 65536) { res.writeHead(413); res.end(); return; } chunks.push(chunk); }
      req.body = Buffer.concat(chunks).toString();
      res.status = code => { res.statusCode = code; return res; };
      res.json = body => { res.setHeader('Content-Type','application/json; charset=utf-8'); res.end(JSON.stringify(body)); };
      try { await handler(req,res); } catch { res.status(500).json({error:'Error del servidor local.'}); }
      return;
    }
    const file = name === '/' ? 'index.html' : name.slice(1);
    if (!files.has(file)) { res.writeHead(404); res.end('No disponible'); return; }
    res.setHeader('Content-Type', types[path.extname(file)]+'; charset=utf-8');
    try { res.end(await fs.readFile(file)); } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(resolve => server.listen(port,'127.0.0.1',resolve));
  return server;
}
