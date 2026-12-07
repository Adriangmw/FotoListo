import handler from '../api/data.js';
import { startServer } from './http.mjs';
process.env.APP_ORIGIN ||= 'http://127.0.0.1:8774';
await startServer(handler);
console.log('FotoListo local: http://127.0.0.1:8774 (sin publicación)');
