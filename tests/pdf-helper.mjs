import fs from 'node:fs/promises';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
export const fixtures = [
  { name:'portada', color:[220,45,45] }, { name:'topologia', color:[35,165,65] },
  { name:'ping', color:[35,80,220] }, { name:'conclusion', color:[210,150,25] }
];
export async function makeImages() {
  await fs.mkdir('.test-data',{recursive:true});
  for (const item of fixtures) {
    const canvas=createCanvas(320,200), ctx=canvas.getContext('2d');
    ctx.fillStyle=`rgb(${item.color})`; ctx.fillRect(0,0,320,200); ctx.fillStyle='#000';ctx.fillRect(0,0,80,50);
    ctx.fillStyle='#fff';ctx.font='24px Arial';ctx.fillText(item.name,100,110);
    item.path=`.test-data/${item.name}.png`;await fs.writeFile(item.path,canvas.toBuffer('image/png'));
  }
}
export async function verifyPDF(file, expected, prefix) {
  const loading=getDocument({ data:new Uint8Array(await fs.readFile(file)),useSystemFonts:true });
  const document=await loading.promise;
  if(document.numPages!==expected.length) throw Error(`PDF: ${document.numPages} páginas; se esperaban ${expected.length}`);
  const results=[];
  for(let index=0;index<expected.length;index++) {
    const {fixture,rotation}=expected[index], page=await document.getPage(index+1), view=page.getViewport({scale:1});
    const canvas=createCanvas(Math.ceil(view.width),Math.ceil(view.height)), ctx=canvas.getContext('2d');
    await page.render({canvasContext:ctx,viewport:view}).promise;
    const iw=rotation%180 ? 200:320, ih=rotation%180 ? 320:200;
    if ((view.width>view.height)!==(iw>ih)) throw Error('Orientación A4 incorrecta');
    const scale=Math.min((view.width-48)/iw,(view.height-48)/ih), w=iw*scale,h=ih*scale;
    const marker={0:0,90:1,180:2,270:3}[rotation], coordinates=[[.1,.1],[.9,.1],[.9,.9],[.1,.9]];
    for(const [corner,[x,y]] of coordinates.entries()) {
      const pixel=ctx.getImageData(Math.floor((view.width-w)/2+w*x),Math.floor((view.height-h)/2+h*y),1,1).data;
      const target=corner===marker ? [0,0,0] : fixtures[fixture].color;
      if(target.some((value,k)=>Math.abs(value-pixel[k])>18)) throw Error(`Página ${index+1}: color/giro incorrecto en esquina ${corner}; ${Array.from(pixel)}`);
    }
    await fs.writeFile(`${prefix}-${index+1}.png`,canvas.toBuffer('image/png'));
    results.push({pagina:index+1,imagen:fixtures[fixture].name,rotacion:rotation,orientacion:iw>ih?'horizontal':'vertical',verificacion:'color y marcador de esquina correctos'});
  }
  await loading.destroy();return results;
}
