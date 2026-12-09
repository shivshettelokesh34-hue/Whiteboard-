const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let tool='pen',color='#2563eb',size=4,drawing=false,sx=0,sy=0,snap=null,hist=[];
const cols=['#222222','#e11d48','#2563eb','#16a34a','#f59e0b','#9333ea'];
const sws=document.getElementById('sws');
cols.forEach(c=>{const b=document.createElement('button');b.className='sw';b.style.background=c;b.onclick=()=>setColor(c);sws.appendChild(b)});
function setColor(c){color=c;document.getElementById('color').value=c;if(tool==='eraser')setTool('pen')}
document.getElementById('color').oninput=e=>setColor(e.target.value);
document.getElementById('size').oninput=e=>size=+e.target.value;
function setTool(t){tool=t;['pen','eraser','line','rect','circle'].forEach(i=>document.getElementById(i).classList.toggle('on',i===t))}
['pen','eraser','line','rect','circle'].forEach(t=>document.getElementById(t).onclick=()=>setTool(t));
function fit(){
  const r=cv.getBoundingClientRect(),d=window.devicePixelRatio||1;
  const tmp=document.createElement('canvas');tmp.width=cv.width;tmp.height=cv.height;
  if(cv.width&&cv.height)tmp.getContext('2d').drawImage(cv,0,0);
  cv.width=Math.max(1,r.width*d);cv.height=Math.max(1,r.height*d);
  ctx.setTransform(d,0,0,d,0,0);ctx.lineCap='round';ctx.lineJoin='round';
  if(tmp.width&&tmp.height)ctx.drawImage(tmp,0,0,tmp.width/d,tmp.height/d);
}
window.addEventListener('resize',fit);fit();
function pos(e){const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function save(){hist.push(ctx.getImageData(0,0,cv.width,cv.height));if(hist.length>25)hist.shift()}
function style(){
  ctx.lineWidth=tool==='eraser'?size*3:size;
  ctx.strokeStyle=color;
  ctx.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over';
}
cv.addEventListener('pointerdown',e=>{
  cv.setPointerCapture(e.pointerId);save();drawing=true;[sx,sy]=pos(e);
  snap=ctx.getImageData(0,0,cv.width,cv.height);style();
  if(tool==='pen'||tool==='eraser'){ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+0.01,sy+0.01);ctx.stroke();ctx.beginPath();ctx.moveTo(sx,sy)}
});
cv.addEventListener('pointermove',e=>{
  if(!drawing)return;const [x,y]=pos(e);
