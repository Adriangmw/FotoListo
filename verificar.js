document.querySelector('button').onclick=async function(){
this.disabled=true;let out=document.querySelector('pre'),log=x=>out.textContent+=x+'\n',uid=()=>crypto.randomUUID(),key=()=>uid().replaceAll('-','')+uid().replaceAll('-','').slice(0,11),owner=key(),id=uid(),tid=uid(),secciones=['Portada','Prueba'].map(titulo=>({titulo,indicaciones:'Temporal'}));
async function call(action,data={},k=owner,want=200){let r=await fetch('/api/data',{method:'POST',headers:{'content-type':'application/json','x-fotolisto-key':k},body:JSON.stringify({action,...data})});if(r.status!==want)throw Error(action+' '+r.status);return r.json()}
function check(x){if(!x)throw Error('valor inesperado')}
let p,t;
try{
t=(await call('template.create',{id:tid,nombre:'Temporal U3',secciones})).plantilla;log('Atlas alta OK')
t=(await call('template.update',{id:tid,nombre:'Temporal revisada',secciones,version:t.version})).plantilla;check((await call('template.get',{id:tid})).plantilla.nombre==='Temporal revisada')
p=await call('project.create',{id,nombre:'Temporal',editKey:key(),plantillaId:tid});check(p.paginas.length===2);log('Integracion OK')
await call('project.get',{id},key(),404);log('Privacidad OK')
p=await call('project.update',{id,version:p.proyecto.version,nombre:'Revision'})
let paginaId=p.paginas[1].id,n={id,paginaId,anotacionId:uid()}
p=await call('page.update',{id,version:p.proyecto.version,paginaId,titulo:'Prueba',rotacion:90});let q=await call('project.get',{id});check(q.paginas[1].rotacion===90&&q.proyecto.nombre==='Revision');log('Supabase OK')
await call('note.create',{...n,texto:'Temporal'});await call('note.update',{...n,version:0,texto:'Revisada'});check((await call('note.list',{id,paginaId})).anotaciones[0].texto==='Revisada');await call('note.delete',{...n,version:1});check(!(await call('note.list',{id,paginaId})).anotaciones.length);log('Notas OK')
p=await call('page.delete',{id,paginaId,version:p.proyecto.version});check(p.paginas.length===1);log('Paginas OK')
}catch(e){log('ERROR '+e.message)}finally{
if(p)try{let q=await call('project.get',{id});await call('project.delete',{id,version:q.proyecto.version});await call('project.get',{id},owner,404);log('Proyecto limpio OK')}catch(e){log('ERROR '+e.message)}
if(t)try{await call('template.delete',{id:tid,version:t.version});await call('template.get',{id:tid},owner,404);log('Plantilla limpia OK')}catch(e){log('ERROR '+e.message)}
log('Fin de prueba')
}}