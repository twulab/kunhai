import '/camera.js';
import {Gallery,loadPacket,V,basis} from './engine.js';
import {langs,words,titles} from './words.js';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const params=new URLSearchParams(location.search),zone=/^[E-J]$/.test(params.get('zone'))?params.get('zone'):'E';
let lang=langs.includes(params.get('lang'))?params.get('lang'):'zh-Hant';
const app=document.body,stage=$('#stage'),canvas=$('#view'),img=$('#still'),t=k=>words[k][langs.indexOf(lang)];
const path={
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
img.src=zone+'.jpg';
let manifest,data,info,world,cam,shot=0,mode='info',still=false,fallback=false,free=false;
let motion=0,playing=false,request=0,sequence=0,resume=0,walking=false;
const stick=$('#stick');
let walkingFrame=0,velocity=[0,0];
const shotKeys=['overview','walk','detail','craft','top'],layerKeys=['roof','frame','fit','site','plant'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function nameOf(i){
 if(i===0&&zone==='F')return t('shrine');
 if(i===0&&zone==='G')return t('torii');
 if(i===1&&zone==='G')return t('gateView');
 if(i===4&&zone==='H')return t('deck');
 if(lang==='zh-Hant')return info?.cameras[i][0]||t(shotKeys[i]);
 return titles[zone][i].split('|')[langs.indexOf(lang)-1]
}
// Three review tools share the same geometry. The plan layer is orthographic.
let study='',previous=null;
const amount=$('#amount'),drawing=$('#overlay'),byLayer=['overlay','axis','slice','explode'];
function captionStudy(){
 if(!data)return;
 $('#axisMode').hidden=zone!=='G'||!data.axisView;
 put('#overlayMode',t(zone==='K'?'flow':'overlay'));
 put('#parts',data.parts[lang]);
 for(const k of byLayer){
  const el=$('#'+k+'Mode');press(el,study===k);el.disabled=!world
 }
 if(!study)return;
 const title=study==='overlay'&&zone==='K'?t('flow'):t(study);
 put('#scope',title);
 const trace=study==='axis'?data.axisDrawing:data.drawing,ref=zone==='K'?t('sketch'):[trace.drawing,'PDF '+trace.page,trace.date].join(' · ')+' · '+t(zone==='G'&&study!=='axis'?'scale':'trace');
 put('#registration',world.plan?ref:t(study==='slice'?'clipnote':'separate'));
 put('#dimension',t({overlay:'opacity',axis:'opacity',slice:'depth',explode:'offset'}[study]));
 put('#value',amount.value+'%');
 put('#pose',title+'  ·  '+t(['day','dusk','night'][world.time]))
}
function planCamera(){
 const [x,y,w,h]=study==='axis'?data.axisView:data.overlayView;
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
 if(previous){cam=previous.cam;free=previous.free;shot=previous.shot;previous=null}
 update();frame()
}
function adjust(){
 const f=amount.valueAsNumber/100;
 if(world.plan){$('#lines').style.opacity=f;align()}
 if(study==='slice'){const [lo,hi]=data.sectionLocalY;world.section=lo+(hi-lo)*f;world.dirty=true}
 if(study==='explode'){world.explode=f;world.dirty=true}
 captionStudy();frame()
}
amount.oninput=adjust;
const lineCache=new Map();
async function selectStudy(k){
 if(!world)return;
 if(study===k){stopStudy();return}
 stop();stopStudy();to3D();finishWalk();resume=0;study=k;
 previous={cam,free,shot};app.classList.add('studying');$('#adjust').hidden=false;
 amount.value=({overlay:82,axis:90,slice:45,explode:70})[k];
 if(k==='overlay'||k==='axis'){
  app.classList.add('planView');world.plan=true;world.dirty=true;captionStudy();cam=planCamera();align();
  try{
   if(!lineCache.has(k)){
    const res=await fetch(k==='axis'?'G-site.json':zone+'-lines.json');if(!res.ok)throw Error('Line data');
    const lines=await res.json();
    lineCache.set(k,lines.map(([x1,y1,x2,y2])=>'M'+x1+' '+(-y1)+'L'+x2+' '+(-y2)).join(''))
   }
   if(study!==k)return;
   $('#lines').setAttribute('d',lineCache.get(k));
   drawing.removeAttribute('hidden')
  }catch(e){stopStudy();put('#message',t('pending'));return}
 }else{
  const [x,y,w,h]=study==='axis'?data.axisView:data.overlayView,aspect=canvas.clientWidth/canvas.clientHeight;
  const high=k==='explode',elev=({E:4.6,F:3.5,G:3.5,H:1.72,I:2.6,J:2.5,K:2.1})[zone];
  const center=[x,y,elev+(high?data.displayOffset.roof*.34:0)],r=limit(Math.max(w*.88,h*.98,13)*(aspect<.94?1.34:1),10,39);
  const v=V.unit(high?[.51,-1,.53]:[.227,-1,.51]);
  cam={eye:V.add(center,V.mul(v,r)),to:center,fov:high?(aspect<.94?74:52):(aspect<.94?67:42)}
 }
 update();adjust()
}
for(const key of byLayer)$('#'+key+'Mode').onclick=()=>selectStudy(key);
function flatMove(dx,dy,factor=1){
 const step=2*cam.half/canvas.clientHeight;
 let x=limit(cam.to[0]-dx*step,-30,30),y=limit(cam.to[1]+dy*step,-50,50);
 cam={eye:[x,y-.000001,45],to:[x,y,0],half:limit(cam.half*factor,.42,78),fov:48};
 align();frame()
}


function update(){
 const key=playing?'pause':'play',view=still?'return':'photo';
 const keyWalk=walking?'finish':'explore';
 press($('#walk'),walking);label($('#walk'),t(keyWalk));put('#walk span',t(keyWalk));
 stick.hidden=!walking;label(stick,t('walktip'));
 app.classList.toggle('walking',walking);$('#walk').disabled=!world;
 press($('#play'),playing);press($('#compare'),still);
 $('#play i').innerHTML=icon(key);put('#play span',t(key));label($('#play'),t(key));put('#compare span',t(view));label($('#compare'),t(view));
 put('#pose',walking?t('walktip'):still?'BLENDER   /   1920 × 1080':free?t('free'):'0'+(shot+1)+'   ·   '+nameOf(shot));
 all('#shots button').forEach((b,i)=>{press(b,!free&&!still&&shot===i);label(b,'0'+(i+1)+' · '+nameOf(i))});
 $('#compare').disabled=!world;
 for(const el of all('#actions button:not(#help),#play,#shots button,#layers button'))el.disabled=!world;
 all('#layers button').forEach(b=>press(b,!world?.off.has(b.dataset.id)));
 press($('#cut'),!!world?.off.has('roof'));press($('#sun'),!!world?.time);
 put('#scope',zone==='K'?t('unlocated'):still?'CYCLES':free?'3D':t(shotKeys[shot]));
 if(world){
  const k=['day','dusk','night'][world.time];
  label($('#sun'),t('light')+' · '+t(k));
  $('#sun').innerHTML=icon(k==='night'?'moon':k==='dusk'?'dusk':'sun');
  if(!still&&!walking)put('#scope',(free?'3D':t(shotKeys[shot]))+'  /  '+t(k))
 }
 captionStudy();
 put('#message',fallback?t('fallback'):world?'':t('loading'));
}
function language(){
 document.documentElement.lang=lang;$('#lang').value=lang;redrawShare();
 put('#zone',zone);put('#status',t('proposal')+(zone==='K'?' · '+t('unlocated'):zone==='J'?' · '+t('duplicate'):''));
 for(const e of all('[data-t]'))e.textContent=t(e.dataset.t);
 for(const e of all('[data-a]'))label(e,t(e.dataset.a));
 for(const key of ['plan','tour','info'])label($('#'+key),t(key));
 $('#plan').href='/review/?lang='+lang+'#'+zone;
 for(const id of ['tour','control'])$('#'+id).href='/'+id+'/?lang='+lang;
 $('#home').href='/?lang='+lang;
 if(params.get('from')==='meeting'){
  const home=$('#home')
  home.href='/meeting/?zone='+zone+'&resume=1'
  home.textContent='← '+({en:'Meet',ja:'会議',ko:'회의','zh-Hant':'會議'})[lang]
  home.style.cssText='font-size:14px;letter-spacing:0;min-width:46px;min-height:44px;white-space:nowrap'
  home.ariaLabel=home.textContent
 }
 if(data){
  $('#tour').href+='#t='+data.tourSecond;
  document.title='KUNHAI · '+zone+' / '+data.title[lang];
  put('h1',data.title[lang]);img.alt=data.title[lang]+' · '+t('proposal');label(canvas,data.title[lang]+' · 3D');
  $('#zones').replaceChildren(...manifest.zones.filter(d=>d.zone!=="K").map(d=>{
   const a=document.createElement('a');a.textContent=d.zone;a.href='./?zone='+d.zone+'&lang='+lang+(params.get('from')==='meeting'?'&from=meeting':'');
   label(a,d.zone+' · '+d.title[lang]);if(zone===d.zone)a.setAttribute('aria-current','page');return a
  }));
  for(const k of ['basis','pending','review'])put('#'+k,data[k][lang]);
  put('#sources',data.sources.map(s=>s.replace('計畫書',t('doc')).replace('圖 ',t('fig')+' ')).join('\n'));
 }
 put('#heading',t(mode));
 update()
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
 let [,from,to,angle]=info.cameras[i];const a=canvas.clientWidth/canvas.clientHeight;
 if(i===0&&a<.78){
  const portraits={E:[[20,-18.7,3.21],[7.47,0,3.1],37],F:[[-2.11,-11.74,3.64],[.19,.41,2.86],35],
      J:[[-3.79,-22.35,2.71],[7.01,-12.13,1.78],40],K:[[-6.45,-13.,3.08],[0.,1.82,1.83],36]};
  if(portraits[zone])[from,to,angle]=portraits[zone]
 }
 const vertical=1.74/Math.max(.36,a);
 const f=i===0||i===4?Math.max(.94,Math.min(2.14,vertical)):Math.min(1.42,Math.max(1,vertical));
 const fov=Math.min(89,Math.atan(Math.tan(angle*Math.PI/360)*f)*360/Math.PI);
 let eye=[...from];
 if((i===0||i===4)&&a<.83&&!['J','E','F','K'].includes(zone))eye=V.add(to,V.mul(V.sub(eye,to),1+.43*(.83-a)));
 return {eye,to:[...to],fov}
}
const limit=(v,a,b)=>Math.min(b,Math.max(a,v));
function frame(){
 if(!world||still||request)return;
 request=requestAnimationFrame(()=>{request=0;if(!still)world.render(cam)})
}
function stop(){
 cancelAnimationFrame(motion);motion=0;
 if(playing){playing=false;$('#track').style.width='0';update()}
}
function to3D(){
 if(still){still=false;app.classList.remove('photo');update();frame()}
}
function ease(x){return x*x*(3-2*x)}
function lerp(a,b,t){return {eye:V.mix(a.eye,b.eye,t),to:V.mix(a.to,b.to,t),fov:a.fov*(1-t)+b.fov*t}}
function go(i,instant=false){
 if(!world)return;stop();stopStudy();finishWalk();resume=0;to3D();shot=i;free=false;
 const dest=preset(i),start=cam;
 const noMotion=instant||reduced.matches||!start;
 const duration=noMotion?0:Math.min(1200,500+V.norm(V.sub(dest.eye,start.eye))*30);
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
 const v=V.sub(p.eye,p.to),r=limit(V.norm(v)*zoom,.33,52),a=Math.atan2(v[1],v[0])+dx;
 const el=limit(Math.atan2(v[2],Math.hypot(v[0],v[1]))+dy,-1.46,1.525);
 let eye=V.add(p.to,[r*Math.cos(el)*Math.cos(a),r*Math.cos(el)*Math.sin(a),r*Math.sin(el)]);
 eye[2]=Math.max(.19,eye[2]);
 if(V.norm(V.sub(eye,p.to))<.1)return p;
 return {...p,eye}
}
function pan(p,x,y,z){
 const [a,b,c,d,e,f,g,h,i]=basis(p.eye,p.to);
 const delta=V.add(V.add(V.mul([a,b,c],x),V.mul([d,e,f],y)),V.mul([g,h,i],z));
 const eye=V.add(p.eye,delta);if(eye[2]<.18||V.norm(eye)>55)return p;
 return {...p,eye,to:V.add(p.to,delta)}
}
function edit(fn){
 if(!world)return;stop();resume=0;to3D();cam=fn(cam);
 if(!free){free=true;update()}frame()
}
function toggleLayer(k){
 stop();to3D();if(!world)return;
 if(world.off.has(k))world.off.delete(k);else world.off.add(k);
 world.dirty=true;update();frame()
}
$('#cut').onclick=()=>toggleLayer('roof');
$('#sun').onclick=()=>{stop();world.time=(world.time+2)%3;world.dirty=true;update();frame()};
$('#plus').onclick=()=>world.plan?flatMove(0,0,.78):edit(c=>orbit(c,0,0,.78));
$('#minus').onclick=()=>world.plan?flatMove(0,0,1.27):edit(c=>orbit(c,0,0,1.27));
$('#reset').onclick=()=>{stopStudy();world.off.clear();world.time=0;world.dirty=true;go(0)};
$('#compare').onclick=()=>{stop();finishWalk();if(still)to3D();else{still=true;app.classList.add('photo');update()}};
// one stop of the tour: an even, eased turn round the subject while coming closer. The next stop comes in over the last picture.
function onShot(i,p){
 const base=preset(i),q=khCam.glide(p);
 return reduced.matches?base:orbit(base,(q-.5)*(i===4?.6:i===0?0.36:.1),0,1.03-.11*q);
}
function melt(c){if(!reduced.matches){world.render(c);khCam.dissolve(canvas,1100)}}
$('#play').onclick=()=>{
 if(playing){resume=sequence;stop();return}
 if(!world)return;stop();stopStudy();finishWalk();to3D();free=false;playing=true;
 const len=6600,n=5;
 const start=performance.now()-(resume||shot*len);resume=0;update();
 const tick=now=>{
  if(!playing)return;
  sequence=Math.max(0,now-start);
  if(sequence>=len*n){melt(cam);stop();go(0,true);return}
  const i=Math.floor(sequence/len),p=sequence/len-i;
  if(i!==shot){if(i!==1)melt(cam);shot=i;update()}
  cam=onShot(i,p);
  if(i===0&&p>.49&&!reduced.matches)cam=lerp(cam,onShot(1,0),khCam.ease((p-.49)/.51));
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
 stop();to3D();resume=0;
 if(![1,2,3].includes(shot)||free){shot=1;cam=preset(1)}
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
 if(!world||still)return;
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
 e.preventDefault();if(world?.plan){flatMove(0,0,Math.exp(limit(e.deltaY*.0015,-.47,.47)));return}if(!still)edit(c=>orbit(c,0,0,Math.exp(limit(e.deltaY*(e.deltaMode?24:1)*.0012,-.42,.42))))
},{passive:false});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!$('#panel').hidden)panel();else if(study)stopStudy();else if(walking){finishWalk();update()}else if(still)to3D();else stop();return}
 if(e.target.tagName==='INPUT'||e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='SELECT'||!world||!$('#panel').hidden)return;
 let k=e.key.toLowerCase();
 if(/^[1-5]$/.test(k)){resume=0;go(+k-1);return}
 if(world.plan)return;
 if(['a','d','w','s','q','e','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
  e.preventDefault();
  edit(c=>k.startsWith('arrow')?orbit(c,k==='arrowleft'?.085:k==='arrowright'?-.085:0,k==='arrowup'?.065:k==='arrowdown'?-.065:0):pan(c,k==='d'?.23:k==='a'?-.23:0,k==='e'?.21:k==='q'?-.21:0,k==='w'?.28:k==='s'?-.28:0))
 }
});
new ResizeObserver(()=>{if(world){if(study){if(world.plan){cam=planCamera();align()}frame()}else if(!free&&!playing)go(shot,true);else frame()}}).observe(stage);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();rest()}else frame()});
function fail(e){
 console.warn('KUNHAI 3D',String(e));stop();finishWalk();world=null;fallback=true;
 app.classList.add('fallback');app.classList.remove('ready');update()
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('context lost')});
canvas.addEventListener('webglcontextrestored',()=>location.reload());

function khFrame(parent,language,exportPose){
 const wrap=document.createElement('div'),b=document.createElement('button'),link=document.createElement('input'),stamp=document.createElement('div')
 wrap.style.cssText='display:grid;gap:5px;margin-block:10px'
 b.id='poseCopy';b.style.cssText='width:100%;min-height:44px;font-size:16px;color:white;background:#15515a;border-radius:11px;padding:6px 14px'
 link.readOnly=true;link.id='poseLink';link.hidden=true;link.style.cssText='width:100%;color:#123;background:white;font-size:16px;min-height:44px;border:1px solid #888;border-radius:10px;padding:5px 8px'
 const choices=['複製此視角與圖層','Copy view & layers','視点とレイヤーをコピー','시점 및 레이어 복사']
 const localize=()=>{b.textContent=choices[language()];link.ariaLabel=b.textContent}
 wrap.append(b,link,stamp);parent.prepend(wrap);localize()
 b.onclick=async()=>{
  const u=exportPose();if(!u)return
  link.hidden=false;link.value=u.href
  try{await navigator.clipboard.writeText(u.href);stamp.textContent=['已複製','Copied','コピー済み','복사 완료'][language()]}
  catch{link.focus();link.select();stamp.textContent=['請手動複製連結','Copy the link above','リンクをコピーしてください','위 링크를 복사하세요'][language()]}
 }
 return localize
}
function khPose(){
 try{
  if(!location.hash.startsWith('#sp1=')||location.hash.length>2200)return
  const s=JSON.parse(decodeURIComponent(location.hash.slice(5)))
  if(s.zone!==zone||!Array.isArray(s.hide)||s.hide.length>25||!v3(s.eye))return
  return s
 }catch{}
}
const v3=x=>Array.isArray(x)&&x.length===3&&x.every(y=>Number.isFinite(y)&&Math.abs(y)<10000)
function khURL(lang,s){
 const u=new URL(location.pathname,location.origin)
 u.searchParams.set('zone',zone);u.searchParams.set('lang',lang);u.searchParams.set('from','meeting')
 u.hash='sp1='+encodeURIComponent(JSON.stringify({...s,zone}))
 return u
}

const redrawShare=khFrame($('#methods'),()=>langs.indexOf(lang),()=>{
 if(!world||!cam)return
 return khURL(lang,{shot,eye:cam.eye,to:cam.to,fov:cam.fov,half:cam.half,hide:[...world.off],time:world.time,study,amount:amount.value,free,still})
})
async function resumeFrame(){
 const v=khPose()
 if(!v||!v3(v.to)||!Number.isInteger(v.shot)||v.shot<0||v.shot>=info.cameras.length||!Number.isFinite(v.fov)||v.fov<1||v.fov>165||![0,1,2].includes(v.time)||!v.hide.every(x=>layerKeys.includes(x))||!['','slice','overlay','explode','axis'].includes(v.study)||v.study==='axis'&&zone!=='G')return
 if(v.study==='overlay'||v.study==='axis'){if(!Number.isFinite(v.half)||v.half<.01||v.half>1200)return}
 if(V.norm(V.sub(v.eye,v.to))<.02)return
 stop();shot=v.shot;cam=preset(shot);world.time=v.time;world.off=new Set(v.hide)
 if(v.study){await selectStudy(v.study);amount.value=v.amount;adjust()}
 cam={eye:v.eye,to:v.to,fov:v.fov}
 if(world.plan){cam.half=v.half;align()}
 free=!!v.free;still=!!v.still;app.classList.toggle('photo',still)
 world.dirty=true;update();world.render(cam)
}

language();
try{
 [manifest,info]=await Promise.all(['manifest.json?k=230',zone+'.json'].map(s=>fetch(s).then(r=>r.json())));
 data=manifest.zones.find(z=>z.zone===zone);language();
 const [model,nature]=await Promise.all([loadPacket(data.model),loadPacket('grove.bin')]);
 info.zone=zone;info.pools=data.lighting.localLightXYZA.flat();info.lift=data.displayOffset;world=new Gallery(canvas,model,nature,info);
 cam=preset(0);world.render(cam);
 if(world.g.getError()!==world.g.NO_ERROR)throw Error('Rendering unavailable');
 await resumeFrame();app.classList.add('ready');update()
}catch(e){fail(e)}

