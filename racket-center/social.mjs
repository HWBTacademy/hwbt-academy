// Export local : pas de données de questionnaire ni de pixels publicitaires.
export async function makeCard(racket, {story=false,score=null}={}) {
  const image=new Image();
  image.src=racket.photo;
  await image.decode();
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=story?1920:1350;
  const ctx=canvas.getContext('2d');
  const h=canvas.height;
  ctx.fillStyle='#0e0d0b';ctx.fillRect(0,0,1080,h);
  ctx.strokeStyle='#dfb978';ctx.lineWidth=3;ctx.strokeRect(36,36,1008,h-72);
  ctx.textAlign='center';ctx.fillStyle='#dfb978';ctx.font='bold 34px sans-serif';ctx.fillText('HWBT ACADEMY × MACRON',540,128);
  const factor=Math.min(810/image.width,(h-475)/image.height);
  const w=image.width*factor, ih=image.height*factor;
  ctx.drawImage(image,(1080-w)/2,170+(h-475-ih)/2,w,ih);
  ctx.fillStyle='#fff';ctx.font='bold 68px sans-serif';ctx.fillText(racket.name,540,h-230,940);
  ctx.fillStyle='#dfb978';ctx.font='34px sans-serif';
  ctx.fillText(score==null?'RACKET CENTER · COLLECTION 2026':score+' % · COMPATIBILITÉ HWBT',540,h-155);
  ctx.fillStyle='#fff';ctx.font='28px sans-serif';ctx.fillText('HARD WORK BEATS TALENT · HWBTACADEMY.BE',540,h-86,940);
  return new Promise((resolve,reject)=>{
    try {canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Export PNG impossible')),'image/png')}
    catch(e){reject(e)}
  });
}
