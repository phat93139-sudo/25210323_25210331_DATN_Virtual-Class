export function mountWhiteboard(canvas,state,dialog,save){
 const context=canvas.getContext('2d');
 let drawing=false,start=null,preview=null;
 let history=state.drawHistory||[];
 let last={x:0,y:0};
 const ratio=window.devicePixelRatio||1;
 const rect=canvas.getBoundingClientRect();
 canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio);
 context.scale(ratio,ratio);
 context.lineCap='round';context.lineJoin='round';
 const redraw=()=>{
  context.clearRect(0,0,rect.width,rect.height);
  if(history.length){const image=new Image();image.onload=()=>context.drawImage(image,0,0,rect.width,rect.height);image.src=history.at(-1);}
 };
 const checkpoint=()=>{history.push(canvas.toDataURL('image/png'));history=history.slice(-12);state.drawHistory=history;save();};
 const point=e=>{const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
 redraw();
 canvas.addEventListener('pointerdown',e=>{
  e.preventDefault();
  start=point(e);last=start;
  if(state.drawTool==='text'||state.drawTool==='note'){
   dialog(state.drawTool==='text'?'Thêm văn bản':'Thêm ghi chú',state.drawTool==='text'?'Nội dung văn bản':'Nội dung ghi chú',value=>{
    context.globalCompositeOperation='source-over';
    if(state.drawTool==='note'){context.fillStyle='#fff0a4';context.fillRect(start.x,start.y,190,110)}
    context.fillStyle=state.drawColor;context.font='16px "Be Vietnam Pro", sans-serif';
    String(value).slice(0,300).match(/.{1,23}/g)?.forEach((line,i)=>context.fillText(line,start.x+10,start.y+25+i*22));checkpoint();
   });return;
  }
  canvas.setPointerCapture(e.pointerId);drawing=true;
  preview=context.getImageData(0,0,canvas.width,canvas.height);
  context.lineWidth=state.drawSize;context.strokeStyle=state.drawColor;
  context.globalCompositeOperation=state.drawTool==='eraser'?'destination-out':'source-over';
  context.beginPath();context.moveTo(start.x,start.y);
 });
 canvas.addEventListener('pointermove',e=>{
  if(!drawing)return;
  const p=point(e);
  if(state.drawTool==='rectangle'||state.drawTool==='circle'){
   context.putImageData(preview,0,0);context.beginPath();
   if(state.drawTool==='rectangle')context.rect(start.x,start.y,p.x-start.x,p.y-start.y);
   else context.ellipse((start.x+p.x)/2,(start.y+p.y)/2,Math.abs(p.x-start.x)/2,Math.abs(p.y-start.y)/2,0,0,2*Math.PI);
   context.stroke();
  }else{context.beginPath();context.moveTo(last.x,last.y);context.lineTo(p.x,p.y);context.stroke();}
  last=p;
 });
 const end=()=>{if(drawing){drawing=false;context.globalCompositeOperation='source-over';checkpoint()}};
 canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 return {
  undo(){if(history.length)history.pop();state.drawHistory=history;redraw();save()},
  clear(){context.clearRect(0,0,rect.width,rect.height);checkpoint()},
  export(){const output=document.createElement('canvas');output.width=canvas.width;output.height=canvas.height;const ctx=output.getContext('2d');ctx.fillStyle='#fffef8';ctx.fillRect(0,0,output.width,output.height);ctx.drawImage(canvas,0,0);return output.toDataURL('image/png')}
 };
}
