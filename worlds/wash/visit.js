import '/camera.js';
import {Gallery,loadPacket,V,basis} from './engine.js';
import {langs,words} from './words.js';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const params=new URLSearchParams(location.search),zone='J';
let lang=langs.includes(params.get('lang'))?params.get('lang'):'zh-Hant';
const app=document.body,stage=$('#stage'),canvas=$('#view'),img=$('#still'),t=k=>words[k][langs.indexOf(lang)];
const path={
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
 moon:'M20 15a9 9 0 0 1-11-11A9.1 9.1 0 1 0 20 15ZM17 3v6m-3-3h6',
 dusk:'M3 17h18M6 20h12M7 14a5 5 0 1 1 10 0M12 3v2M4 7l2 2m14-2-2 2',
 walk:'M15 4a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 0 1 3.2 0M5 12l2-3 5-2 3 5 4 1M12 7l-2 7 5 3v5M10 14l-2 5-4 3',
 plan:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 tour:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9l8-2-2 8-8 2z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
 cut:'M2 10l10-5 10 5-10 5zM4 13v4l8 4 8-4v-4m-8 3v5M12 2v4',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4 2.8c-1 .4-1 1.2-1 2.2m0 3v.2',
 photo:'M3 5h18v14H3zM3 16l6-6 5 5 2-2 5 5M17 9h.1',
 play:'M6 4v16l13-8z',pause:'M8 5v14M16 5v14',close:'M5 5l14 14M19 5 5 19',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 out:'M5 19 19 5M6 5h13v13'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="'+path[k]+'"/></svg>'}
for(const e of all('[data-icon]'))e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon));
const put=(q,str)=>$(q).textContent=str, label=(e,s)=>{e.title=s;e.setAttribute('aria-label',s)},press=(e,on)=>e.setAttribute('aria-pressed',String(on));
const initial=/^[0-4]$/.test(params.get('view'))?Number(params.get('view')):0;
let info,world,cam,shot=initial,mode='info',fallback=false,free=false,manualRoof=false;
const sectionLocalY=[-4.9,4.9];
const overlayView=[0,0,31.65,12.2];
let curtainsClosed=false;
let motion=0,playing=false,request=0,sequence=0,resume=0,walking=false;
const stick=$('#stick');
let walkingFrame=0,velocity=[0,0];
const shotKeys=['overview','walk','detail','craft','top'],layerKeys=['roof','frame','site','dry','wet','screen','fit','reserve'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const nameOf=i=>t(shotKeys[i]);
let study='',previous=null;
const amount=$('#amount'),drawing=$('#overlay'),byLayer=['overlay','slice','explode'];
function captionStudy(){
 for(const k of byLayer){const el=$('#'+k+'Mode');press(el,study===k);el.disabled=!world}
 if(!study||!world)return;
 put('#scope',t(study));
 put('#registration',world.plan?'A2-06 · PDF 13 · 115/04/12 · '+t('trace'):t(study==='slice'?'clipnote':'separate'));
 put('#dimension',t({overlay:'opacity',slice:'depth',explode:'offset'}[study]));
 put('#value',amount.value+'%');
 put('#pose',t(study)+'  ·  '+t(['day','dusk','night'][world.time]))
}
function planCamera(){
 const [x,y,w,h]=overlayView;
 const stageBox=canvas.getBoundingClientRect(),W=stageBox.width,H=stageBox.height;
 const tools=$('#adjust').getBoundingClientRect(),actions=$('#actions').getBoundingClientRect();
 const A=tools.right-stageBox.left+10,B=actions.left-stageBox.left-10,C=Math.max(tools.bottom,actions.bottom)-stageBox.top+6;
 const D=$('#caption').getBoundingClientRect().top-stageBox.top-6;
 // Pick the largest unoccluded rectangle in the stage, not the full window.
 let fit;
 for(const [l,t,r,b] of [[8,C,W-8,D],[A,8,B,D],[8,tools.bottom-stageBox.top+8,B,D]]){
  const size=Math.min((r-l)/(w*1.07),(b-t)/(h*1.04));
  if(size>0&&(!fit||size>fit.size))fit={size,u:(l+r)/2,v:(t+b)/2}
 }
 if(!fit)fit={size:Math.min(W/w,H/h)*.7,u:W*.5,v:H*.5};
 const {u,v,size}=fit,cx=x+(W*.5-u)/size,cy=y+(v-H*.5)/size;
 return {eye:[cx,cy-.000001,45],to:[cx,cy,0],fov:48,half:H/(2*size)}
}
function align(){
 if(!world.plan||!cam?.half)return;
 const half=cam.half,wide=half*canvas.clientWidth/canvas.clientHeight;
 drawing.setAttribute('viewBox',[cam.to[0]-wide,-cam.to[1]-half,2*wide,2*half].join(' '))
}
function stopStudy(){
 if(!study)return;
 app.classList.remove('studying','planView');study='';drawing.setAttribute('hidden','');
 $('#adjust').hidden=true;world.section=null;world.plan=false;world.explode=0;world.dirty=true;
 if(previous){if(previous.hiddenRoof)world.off.add('roof');else world.off.delete('roof');cam=previous.cam;free=previous.free;shot=previous.shot;previous=null}
 update();frame()
}
function adjust(){
 const f=amount.valueAsNumber/100;
 if(world.plan){$('#lines').style.opacity=f;align()}
 if(study==='slice'){const [lo,hi]=sectionLocalY;world.section=lo+(hi-lo)*f;world.dirty=true}
 if(study==='explode'){world.explode=f;world.dirty=true}
 captionStudy();frame()
}
amount.oninput=adjust;
const lineCache=new Map();
async function selectStudy(k){
 if(!world)return;
 if(study===k){stopStudy();return}
 stop();stopStudy();finishWalk();resume=0;study=k;
 previous={cam,free,shot,hiddenRoof:world.off.has('roof')};
 if(k==='explode'||k==='slice')world.off.delete('roof');
 if(k==='overlay')world.off.add('roof');
 app.classList.add('studying');$('#adjust').hidden=false;
 amount.value=({overlay:77,slice:32,explode:100})[k];
 if(k==='overlay'){
  app.classList.add('planView');world.plan=true;world.dirty=true;captionStudy();cam=planCamera();align();
  try{
   if(!lineCache.has(k)){
    const res=await fetch('J-lines.json');if(!res.ok)throw Error('Line data');
    const lines=await res.json();
    lineCache.set(k,lines.map(([x1,y1,x2,y2])=>'M'+x1+' '+(-y1)+'L'+x2+' '+(-y2)).join(''))
   }
   if(study!==k)return;
   $('#lines').setAttribute('d',lineCache.get(k));
   drawing.removeAttribute('hidden')
  }catch(e){stopStudy();put('#message',t('imageError'));return}
 }else{
  cutCamera()
 }
 update();adjust()
}
function cutCamera(){
 const aspect=canvas.clientWidth/canvas.clientHeight;
 const high=study==='explode';
 const letterbox=canvas.clientHeight<380;
 const center=[letterbox?-4.5:aspect>1?-1.3:0,0,high?4.1:2.2];
 const direction=V.unit(high?[.235,-1,.22]:[.117,-1,.173]);
 const dist=Math.max(32,22.5/aspect+2);
 const fov=Math.max(letterbox?38:31,Math.atan((aspect>=1?22.5:20.5)/(aspect*dist))*360/Math.PI);
 cam={eye:V.add(center,V.mul(direction,dist)),to:center,fov}
}
for(const key of byLayer)$('#'+key+'Mode').onclick=()=>selectStudy(key);
function flatMove(dx,dy,factor=1){
 const step=2*cam.half/canvas.clientHeight;
 let x=limit(cam.to[0]-dx*step,-30,30),y=limit(cam.to[1]+dy*step,-50,50);
 cam={eye:[x,y-.000001,45],to:[x,y,0],half:limit(cam.half*factor,.42,78),fov:48};
 align();frame()
}


// The two curtain poses are mutually exclusive and belong to the screen layer.
function curtains(){
 const hidden=!world||world.off.has('screen');
 if(world)for(const [k,closed] of [['middleClosed',true],['middleOpen',false]]){
  if(hidden||closed!==curtainsClosed)world.off.add(k);else world.off.delete(k)
 }
 const b=$('#privacy');
 b.disabled=hidden;press(b,!hidden&&curtainsClosed);
 b.textContent=t(hidden?'showScreens':curtainsClosed?'openCurtain':'closeCurtain');
}
$('#privacy').onclick=()=>{
 if(!world||world.off.has('screen'))return;
 curtainsClosed=!curtainsClosed;curtains();world.dirty=true;frame()
};
function update(){
 curtains();
 const key=playing?'pause':'play',view='photo';
 const keyWalk=walking?'finish':'explore';
 press($('#walk'),walking);label($('#walk'),t(keyWalk));put('#walk span',t(keyWalk));
 stick.hidden=!walking;label(stick,t('walktip'));
 app.classList.toggle('walking',walking);$('#walk').disabled=!world;
 press($('#play'),playing);
 $('#play i').innerHTML=icon(key);put('#play span',t(key));label($('#play'),t(key));put('#compare span',t(view));label($('#compare'),t(view));
 put('#pose',walking?t('walktip'):fallback?'BLENDER':free?t('free'):'0'+(shot+1)+'   ·   '+nameOf(shot));
 all('#shots button').forEach((b,i)=>{press(b,!study&&!free&&shot===i);label(b,'0'+(i+1)+' · '+nameOf(i))});
 
 for(const el of all('#actions button:not(#help),#play,#shots button,#layers button'))el.disabled=!world;
 all('#layers button').forEach(b=>{press(b,!world?.off.has(b.dataset.id));if(world?.plan&&b.dataset.id==='roof')b.disabled=true});
 press($('#cut'),!!world?.off.has('roof'));press($('#sun'),!!world?.time);
 put('#scope',fallback?'CYCLES':free?'3D':t(shotKeys[shot]));
 if(world){
  const k=['day','dusk','night'][world.time];
  label($('#sun'),t('light')+' · '+t(k));
  $('#sun').innerHTML=icon(k==='night'?'moon':k==='dusk'?'dusk':'sun');
  if(!walking)put('#scope','3D  /  '+t(k))
 }
 captionStudy();
 put('#message',fallback?t('fallback'):world?'':t('loading'));
}
function language(){
 document.documentElement.lang=lang;$('#lang').value=lang;
 for(const e of all('[data-t]'))e.textContent=t(e.dataset.t);
 for(const e of all('[data-a]'))label(e,t(e.dataset.a));
 for(const key of ['park','world','info'])label($('#'+key),t(key));
 $('#park').href='/park/?lang='+lang+'&from=ek&entry=J#zone=J';
 $('#world').href='/worlds/ek/?zone=J&lang='+lang;
 $('#home').href='/?lang='+lang;
 document.title='KUNHAI · J / '+t('title');
 img.alt=t('lounge')+' · '+t('proposal');label(canvas,t('title')+' · 3D');
 put('#status',t('proposal'));
 for(const k of ['parts','basis','pending','review'])put('#'+k,t(k+'Copy'));
 put('#heading',t(mode));update()
}
const btn=(k,fn)=>{let b=document.createElement('button');b.dataset.id=k;b.onclick=fn;return b};
shotKeys.forEach((k,i)=>{const b=btn(k,()=>go(i));b.innerHTML='<b>0'+(i+1)+'</b><span data-t="'+k+'"></span>';$('#shots').append(b)});
layerKeys.forEach(k=>{const b=btn(k,()=>toggleLayer(k));b.dataset.t=k;$('#layers').append(b)});
$('#lang').onchange=e=>{
 lang=e.target.value;const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u);language()
};
function panel(k){
 let p=$('#panel');
 if(!k||(!p.hidden&&k===mode)){p.hidden=true;$('#'+mode).focus({preventScroll:true});return}
 stop();mode=k;p.hidden=false;put('#heading',t(k));$('#methods').hidden=k!=='info';
 $('#instructions').hidden=k!=='help';$('#paper').scrollTop=0;$('#close').focus({preventScroll:true})
}
$('#info').onclick=()=>panel('info');$('#help').onclick=()=>panel('help');$('#close').onclick=()=>panel();
function preset(i){
 const [,from,to,angle]=info.cameras[i],a=canvas.clientWidth/canvas.clientHeight;
 const fit=i===0?Math.min(1.84,Math.max(1,1.74/a)):Math.min(1.42,Math.max(1,1.65/a));
 const fov=Math.min(89,Math.atan(Math.tan(angle*Math.PI/360)*fit)*360/Math.PI);
 const d=i===0?Math.max(1,1.16*1.77/a/fit):1;
 if(i===0&&a<.70){
  const v=V.sub(from,to),ax=-1.09,center=V.add(to,[-.5,1.05,0]);
  const eye=V.add(center,V.mul([Math.cos(ax)*v[0]-Math.sin(ax)*v[1],Math.sin(ax)*v[0]+Math.cos(ax)*v[1],v[2]],Math.max(1.02,.8/a)));
  return {eye,to:center,fov:75}
 }
 return {eye:V.add(to,V.mul(V.sub(from,to),d)),to:[...to],fov}
}
function selectRoof(i){
 if(!manualRoof){if(i===0)world.off.add('roof');else world.off.delete('roof');world.dirty=true}
}
function saveView(i){
 const u=new URL(location.href);u.searchParams.set('view',String(i));history.replaceState(null,'',u)
}
const limit=(v,a,b)=>Math.min(b,Math.max(a,v));
function frame(){
 if(!world||request)return;
 request=requestAnimationFrame(()=>{request=0;if(world)world.render(cam)})
}
function stop(){
 cancelAnimationFrame(motion);motion=0;
 if(playing){playing=false;$('#track').style.width='0';update()}
}
function ease(x){return x*x*(3-2*x)}
function lerp(a,b,t){return {eye:V.mix(a.eye,b.eye,t),to:V.mix(a.to,b.to,t),fov:a.fov*(1-t)+b.fov*t}}
function go(i,instant=false){
 if(!world)return;stop();stopStudy();finishWalk();resume=0;shot=i;free=false;selectRoof(i);saveView(i);
 const dest=preset(i),start=cam;
 const noMotion=instant||reduced.matches||!start;
 const duration=noMotion?0:Math.min(730,330+V.norm(V.sub(dest.eye,start.eye))*21);
 if(noMotion){cam=dest;frame()}else{
  const begun=performance.now();
  const tick=now=>{
   const p=limit((now-begun)/duration,0,1);
   cam=lerp(start,dest,ease(p));
   if(V.norm(V.sub(cam.eye,cam.to))<.1)cam=dest;
   world.render(cam);
   if(p<1)motion=requestAnimationFrame(tick);else motion=0
  };motion=requestAnimationFrame(tick)
 }
 update()
}
function orbit(p,dx,dy,zoom=1){
 const v=V.sub(p.eye,p.to),r=limit(V.norm(v)*zoom,.33,92),a=Math.atan2(v[1],v[0])+dx;
 const el=limit(Math.atan2(v[2],Math.hypot(v[0],v[1]))+dy,-1.46,1.525);
 let eye=V.add(p.to,[r*Math.cos(el)*Math.cos(a),r*Math.cos(el)*Math.sin(a),r*Math.sin(el)]);
 eye[2]=Math.max(.19,eye[2]);
 if(V.norm(V.sub(eye,p.to))<.1)return p;
 return {...p,eye}
}
function pan(p,x,y,z){
 const [a,b,c,d,e,f,g,h,i]=basis(p.eye,p.to);
 const delta=V.add(V.add(V.mul([a,b,c],x),V.mul([d,e,f],y)),V.mul([g,h,i],z));
 const eye=V.add(p.eye,delta);if(eye[2]<.18||V.norm(eye)>90)return p;
 return {...p,eye,to:V.add(p.to,delta)}
}
function edit(fn){
 if(!world)return;stop();resume=0;cam=fn(cam);
 if(!free){free=true;update()}frame()
}
function toggleLayer(k){
 stop();if(!world)return;
 if(k==='roof'){manualRoof=true;if(previous)previous.hiddenRoof=!world.off.has(k)}
 if(world.off.has(k))world.off.delete(k);else world.off.add(k);
 world.dirty=true;update();frame()
}
$('#cut').onclick=()=>toggleLayer('roof');
$('#sun').onclick=()=>{stop();world.time=(world.time+2)%3;world.dirty=true;update();frame()};
$('#plus').onclick=()=>world.plan?flatMove(0,0,.78):edit(c=>orbit(c,0,0,.78));
$('#minus').onclick=()=>world.plan?flatMove(0,0,1.27):edit(c=>orbit(c,0,0,1.27));
$('#reset').onclick=()=>{stopStudy();manualRoof=false;curtainsClosed=false;world.off.clear();world.time=0;world.dirty=true;go(0)};
$('#compare').onclick=()=>openMedia(shot===2||shot===4?'bath':'lounge');
// one stop of the tour: an even, eased turn round the subject while coming closer. The next stop comes in over the last picture.
function onShot(i,p){
 const base=preset(i),q=khCam.glide(p);
 return reduced.matches?base:orbit(base,(q-.5)*(i===4?.6:i===0?0.36:.1),0,1.03-.11*q);
}
function melt(c){if(!reduced.matches){world.render(c);khCam.dissolve(canvas,1100)}}
$('#play').onclick=()=>{
 if(playing){resume=sequence;stop();return}
 if(!world)return;stop();stopStudy();finishWalk();free=false;playing=true;
 const len=6600,n=5;
 const start=performance.now()-(resume||shot*len);resume=0;update();
 const tick=now=>{
  if(!playing)return;
  sequence=Math.max(0,now-start);
  if(sequence>=len*n){melt(cam);stop();go(0,true);return}
  const i=Math.floor(sequence/len),p=sequence/len-i;
  if(i!==shot){melt(cam);shot=i;selectRoof(i);saveView(i);update()}
  cam=onShot(i,p);

  world.render(cam);$('#track').style.width=(100*sequence/len/n)+'%';
  motion=requestAnimationFrame(tick)
 };
 motion=requestAnimationFrame(tick)
};
function look(c,dx,dy){
 const a=V.sub(c.to,c.eye),d=V.norm(a),az=Math.atan2(a[1],a[0])+dx;
 const el=limit(Math.atan2(a[2],Math.hypot(a[0],a[1]))+dy,-1.37,1.37);
 return {...c,to:V.add(c.eye,[d*Math.cos(el)*Math.cos(az),d*Math.cos(el)*Math.sin(az),d*Math.sin(el)])}
}
function rest(){
 cancelAnimationFrame(walkingFrame);walkingFrame=0;velocity=[0,0];stick.firstElementChild.style.transform=''
}
function finishWalk(){walking=false;rest()}
$('#walk').onclick=()=>{
 if(walking){finishWalk();update();return}
 stop();resume=0;
 if(![1,2,3].includes(shot)||free){shot=1;selectRoof(1);saveView(1);cam=preset(1)}
 walking=true;free=true;update();frame()
};
function direction(e){
 const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 const scale=Math.max(32,Math.hypot(x,y));velocity=[x/scale,-y/scale];
 stick.firstElementChild.style.transform='translate('+x/scale*29+'px,'+y/scale*29+'px)'
}
stick.onpointerdown=e=>{
 if(!walking||walkingFrame)return;stick.setPointerCapture(e.pointerId);direction(e);
 let before=performance.now();
 const tick=now=>{
  if(!walking)return;
  let dt=limit((now-before)/1000,0,.074);before=now;
  const n=V.sub(cam.to,cam.eye);n[2]=0;
  const f=V.unit(n),right=V.cross(f,[0,0,1]);
  const delta=V.mul(V.add(V.mul(f,velocity[1]),V.mul(right,velocity[0])),dt*2.51);
  const eye=V.add(cam.eye,delta);
  if(V.norm(eye)<46)cam={...cam,eye,to:V.add(cam.to,delta)};
  world.render(cam);walkingFrame=requestAnimationFrame(tick)
 };walkingFrame=requestAnimationFrame(tick)
};
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))direction(e)};
stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=rest;
window.addEventListener('blur',rest);
const points=new Map();
function snapshot(){
 const [a,b]=[...points.values()];
 if(!b)return [...a,0];return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]
}
canvas.onpointerdown=e=>{
 if(!world)return;
 if(!$('#panel').hidden){panel();return}
 canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);stop();resume=0
};
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>points.delete(e.pointerId);
canvas.onpointermove=e=>{
 if(!points.has(e.pointerId)||!world)return;
 const [x,y,d]=snapshot();points.set(e.pointerId,[e.clientX,e.clientY]);
 const [xx,yy,dd]=snapshot(),dx=xx-x,dy=yy-y;
 if(world.plan){flatMove(dx,dy,d>3&&dd>3?d/dd:1);return}
 if(points.size===2||e.shiftKey||e.buttons===2){
  const scale=V.norm(V.sub(cam.eye,cam.to))*2*Math.tan(cam.fov*Math.PI/360)/canvas.clientHeight;
  edit(c=>orbit(pan(c,-dx*scale,dy*scale,0),0,0,d>3&&dd>3?d/dd:1))
 }else edit(c=>walking?look(c,-dx*.0055,dy*.0047):orbit(c,-dx*.006,dy*.005))
};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('wheel',e=>{
 e.preventDefault();if(world?.plan){flatMove(0,0,Math.exp(limit(e.deltaY*.0015,-.47,.47)));return}edit(c=>orbit(c,0,0,Math.exp(limit(e.deltaY*(e.deltaMode?24:1)*.0012,-.42,.42))))
},{passive:false});
window.addEventListener('keydown',e=>{
 if(viewer.open)return;
 if(e.key==='Escape'){if(!$('#panel').hidden)panel();else if(study)stopStudy();else if(walking){finishWalk();update()}else stop();return}
 if(e.target.tagName==='INPUT'||e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='SELECT'||!world||!$('#panel').hidden)return;
 let k=e.key.toLowerCase();
 if(/^[1-5]$/.test(k)){resume=0;go(+k-1);return}
 if(world.plan){
  const shifts={arrowup:[0,31],arrowdown:[0,-31],arrowleft:[31,0],arrowright:[-31,0],'+':[0,0,.8],'-':[0,0,1.25]};
  if(shifts[k]){e.preventDefault();flatMove(...shifts[k])}
  return
 }
 if(['a','d','w','s','q','e','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
  e.preventDefault();
  edit(c=>k.startsWith('arrow')?orbit(c,k==='arrowleft'?.085:k==='arrowright'?-.085:0,k==='arrowup'?.065:k==='arrowdown'?-.065:0):pan(c,k==='d'?.23:k==='a'?-.23:0,k==='e'?.21:k==='q'?-.21:0,k==='w'?.28:k==='s'?-.28:0))
 }
});
new ResizeObserver(()=>{if(world){if(study){if(world.plan){cam=planCamera();align()}else if(!free)cutCamera();frame()}else if(!free&&!playing)go(shot,true);else frame()}}).observe(stage);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();rest()}else frame()});
function fail(e){
 console.warn('KUNHAI 3D',String(e));stop();finishWalk();world=null;fallback=true;study='';app.classList.remove('studying','planView');drawing.setAttribute('hidden','');
 app.classList.add('fallback');app.classList.remove('ready');update()
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('context lost')});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
// Keep the loaded model and camera untouched while viewing the full-size plates.
const media=['plan','section','flow','lounge','bath'];
const viewer=$('#viewer'),plate=$('#plate'),sheet=$('#sheet'),hands=new Map();
let page=0,scale=1,sx=0,sy=0;
function fitSheet(){
 if(!viewer.open||!sheet.naturalWidth)return;
 const w=plate.clientWidth,h=plate.clientHeight;
 const factor=Math.min(w/sheet.naturalWidth,h/sheet.naturalHeight)*scale;
 const iw=sheet.naturalWidth*factor,ih=sheet.naturalHeight*factor;
 const mx=Math.max(0,(iw-w)/2),my=Math.max(0,(ih-h)/2);
 sx=limit(sx,-mx,mx);sy=limit(sy,-my,my);
 // Set physical SVG dimensions so letterforms remain sharp after zooming.
 sheet.style.width=iw+'px';sheet.style.height=ih+'px';
 sheet.style.transform='translate(calc(-50% + '+sx+'px),calc(-50% + '+sy+'px))';
 put('#sheetReset',Math.round(scale*100)+'%')
}
function resetSheet(){scale=1;sx=sy=0;fitSheet()}
function zoomSheet(ratio,x=0,y=0){
 const next=limit(scale*ratio,1,12);
 sx=x+(sx-x)*(next/scale);sy=y+(sy-y)*(next/scale);
 scale=next;fitSheet()
}
function openMedia(name){
 page=media.indexOf(name);stop();rest();hands.clear();
 const paper=page<3;
 if(!viewer.open)viewer.showModal();
 plate.classList.toggle('photoMode',!paper);
 put('#mediaName','J  /  '+t(name)+(paper&&lang!=='zh-Hant'?'  ·  繁中':''));
 put('#sheetHelp',t(paper?'sheetHint':'imageHint'));
 put('#page','0'+(page+1)+' / 05');put('#sheetState',t('loadImage'));
 sheet.hidden=true;sheet.alt=t(name)+' · '+t('proposal');
 sheet.onload=()=>{sheet.hidden=false;put('#sheetState','');resetSheet()};
 sheet.onerror=()=>{sheet.hidden=true;put('#sheetState',t('imageError'))};
 sheet.src=name+(paper?'.svg':'.jpg')
}
for(const b of all('[data-media]'))b.onclick=()=>openMedia(b.dataset.media);
$('#prev').onclick=()=>openMedia(media[(page+4)%5]);$('#next').onclick=()=>openMedia(media[(page+1)%5]);
$('#exit').onclick=()=>viewer.close();viewer.onclose=()=>hands.clear();
$('#sheetReset').onclick=resetSheet;$('#sheetPlus').onclick=()=>zoomSheet(1.55);$('#sheetMinus').onclick=()=>zoomSheet(1/1.55);
function position(e){
 const box=plate.getBoundingClientRect();return [e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2]
}
plate.addEventListener('wheel',e=>{
 e.preventDefault();zoomSheet(Math.exp(limit(-e.deltaY*(e.deltaMode?20:1)*.0016,-.45,.45)),...position(e))
},{passive:false});
plate.ondblclick=e=>{if(scale>1)resetSheet();else zoomSheet(2.5,...position(e))};
function touchPose(){
 const [p,q]=[...hands.values()];if(!q)return [...p,0];
 return [(p[0]+q[0])/2,(p[1]+q[1])/2,Math.hypot(p[0]-q[0],p[1]-q[1])]
}
plate.onpointerdown=e=>{if(hands.size>=2)return;plate.setPointerCapture(e.pointerId);hands.set(e.pointerId,position(e))};
plate.onlostpointercapture=plate.onpointercancel=plate.onpointerup=e=>hands.delete(e.pointerId);
plate.onpointermove=e=>{
 if(!hands.has(e.pointerId))return;
 const [u,v,d]=touchPose();hands.set(e.pointerId,position(e));const [x,y,h]=touchPose();
 sx+=x-u;sy+=y-v;zoomSheet(d>4&&h>4?h/d:1,x,y)
};
viewer.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.key;const shifts={ArrowUp:[0,54],ArrowDown:[0,-54],ArrowLeft:[54,0],ArrowRight:[-54,0]};
 if(shifts[k]){
  e.preventDefault();
  if(scale===1&&(k==='ArrowLeft'||k==='ArrowRight')){ $(k==='ArrowLeft'?'#prev':'#next').click();return }
  sx+=shifts[k][0];sy+=shifts[k][1];fitSheet()
 }else if(k==='='||k==='+'||k==='-'||k==='0'){
  e.preventDefault();$(k==='0'?'#sheetReset':k==='-'?'#sheetMinus':'#sheetPlus').click()
 }
});
new ResizeObserver(fitSheet).observe(plate);
language();
try{
 const [record,model]=await Promise.all([fetch('J.json').then(r=>r.json()),loadPacket('J.bin')]);
 info=record;info.zone='J';info.pools=info.pools.flat();
 world=new Gallery(canvas,model,[],info);
 selectRoof(initial);curtains();cam=preset(initial);world.render(cam);
 if(world.g.getError()!==world.g.NO_ERROR)throw Error('Rendering unavailable');
 app.classList.add('ready');update()
}catch(e){fail(e)}
