import {portraitCrop} from './crop.js'
const $=id=>document.getElementById(id),src=$('input'),out=$('result'),msg=$('message')
let img,points=[],ratio=.8,version=0
function render(){
 if(!img)return
 const w=img.width,h=img.height,k=Math.min(1600/Math.max(w,h),2)
 src.width=Math.round(w*k);src.height=Math.round(h*k)
 const g=src.getContext('2d')
 g.drawImage(img,0,0,src.width,src.height)
 g.scale(src.width/w,src.height/h)
 const unit=w/400
 function line(x,y,u,v,color){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=unit*1.6;g.strokeStyle=color;g.stroke()}
 $('save').disabled=true;out.width=1;out.height=1
 for(const id of ['tilt','off'])$(id).textContent='–'
 $('level').textContent=$('slider').value+'%';$('size').textContent=''
 for(const [x,y] of points){g.beginPath();g.arc(x,y,7*unit,0,2*Math.PI);g.lineWidth=unit*2;g.strokeStyle='white';g.stroke()}
 if(points.length<2){msg.textContent=points.length?'Now tap the other pupil.':'Tap the first pupil in the original photo.';return}
 const [a,b]=points
 if(Math.abs(a[0]-b[0])<w*.025){msg.textContent='Points too close. Tap each pupil again.';return}
 let r
 try{r=portraitCrop(w,h,a,b,ratio,Number(slider.value)/100)}catch(e){msg.textContent=e.message;return}
 const t=-r.rotation
 const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,f=Number($('slider').value)/100
 g.setLineDash([unit*5,unit*4]);line(0,y,w,y,'#fff');g.setLineDash([])
 line(...a,...b,'#60ffce')
 $('tilt').textContent=Math.abs(r.rollDeg).toFixed(1)+'°'
 $('off').textContent=Math.abs(r.offsetPct).toFixed(1)+'%'
 out.height=height;out.width=r.width
 const ctx=out.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,out.width,out.height)
 ctx.translate(out.width/2,r.targetY);ctx.rotate(-t);ctx.drawImage(img,-x,-y)
 $('size').textContent=out.width+' × '+height
 msg.textContent=(Math.abs(t)<.001?'Already level. ':'Rotated '+(t>0?'counterclockwise. ':'clockwise. '))+(height<h*.55?'Tight crop. Check hair and chin.':'Eyes centered. Check the headroom.')
 $('save').disabled=false
}
function setImage(im,pts,title){
 img?.close?.();img=im;points=pts;$('badge').textContent=title;render()
}
async function sample(){
 const id=++version,p=new Image();p.src='./portrait.webp';$('file').value=''
 try{await p.decode()}catch{msg.textContent='Choose a photo to start.';return}
 if(id!==version)return
 const demo=document.createElement('canvas');demo.width=648;demo.height=864
 const g=demo.getContext('2d'),t=.094,z=1.18
 g.translate(344,310);g.rotate(t);g.scale(z,z);g.drawImage(p,-323,-314)
 setImage(demo,[-58,58].map(d=>[344+z*d*Math.cos(t),310+z*d*Math.sin(t)]),'Tilted sample')
}
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 const id=++version
 try{
  if(file.size>12*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error()
  const im=await createImageBitmap(file)
  if(id!==version){im.close();return}
  if(im.width/im.height>4||im.height/im.width>4||im.width*im.height>50000000){im.close();throw Error()}
  setImage(im,[],'Your photo')
 }catch{if(id===version)msg.textContent='Choose a standard JPG, PNG or WebP under 12 MB and 50 MP.'}
}
src.onclick=e=>{
 if(!img)return
 const box=src.getBoundingClientRect()
 if(points.length===2)points=[]
 points.push([Math.min(img.width-.001,Math.max(0,(e.clientX-box.left)*img.width/box.width)),Math.min(img.height-.001,Math.max(0,(e.clientY-box.top)*img.height/box.height))]);render()
}
$('sample').onclick=sample
$('reset').onclick=()=>{points=[];render()}
$('slider').oninput=render
for(const id of ['portrait','square'])$(id).onclick=()=>{
 ratio=id==='portrait' ? 0.8 : 1
 for(const key of ['portrait','square'])$(key).setAttribute('aria-pressed',String(key===id))
 render()
}
$('save').onclick=()=>out.toBlob(blob=>{
 if(!blob){msg.textContent='Export failed. Try a smaller photo.';return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='portrait-'+out.width+'x'+out.height+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
},'image/jpeg',.95)
sample()
