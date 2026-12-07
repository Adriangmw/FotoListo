import {sql,mongo} from '../server/db.mjs';
export default async function handler(req,res){
res.setHeader('Cache-Control','private, no-store');
if(process.env.VERCEL_ENV!=='preview'||Date.now()>Date.parse('2026-12-08T07:00:00Z'))return res.status(404).end();
async function test(fn){try{await fn();return 'ok'}catch(e){return [e.name,e.code,e.cause?.code,...Array.from(e.reason?.servers?.values?.()||[]).map(s=>s.error?.cause?.code)].filter(x=>typeof x==='string'&&/^[a-zA-Z0-9_]+$/.test(x)).slice(0,4)}}
const [pg,atlas]=await Promise.all([test(()=>sql().query('SELECT id FROM public.proyectos LIMIT 0')),test(async()=>{const db=await mongo();await db.command({ping:1});await db.collection('plantillas').countDocuments({_id:'preview-connectivity-check'})})]);res.json({pg,atlas})}