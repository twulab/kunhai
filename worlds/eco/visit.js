import '/camera.js';
import {Gallery,loadPacket,V,basis} from './engine.js';
import {langs,words} from './words.js';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const params=new URLSearchParams(location.search);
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
 pin:'M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 cube:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10M8 5l9 5',
 slice:'M3 20V9l9-6 9 6v11zM3 14h18M8 14v6m4-6v6m4-6v6',
 download:'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5',
 out:'M5 19 19 5M6 5h13v13'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="'+path[k]+'"/></svg>'}
for(const e of all('[data-icon]'))e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon));
const put=(q,str)=>$(q).textContent=str, label=(e,s)=>{e.title=s;e.setAttribute('aria-label',s)},press=(e,on)=>e.setAttribute('aria-pressed',String(on));

const initial=/^[0-5]$/.test(params.get('view'))?Number(params.get('view')):0;
let sectionEnd=-Infinity,info,world,cam,shot=initial,mode='info',fallback=false,free=false;
let motion=0,playing=false,request=0,sequence=0,resume=0,walking=false;
const stick=$('#stick'),amount=$('#amount'),drawer=$('#panel');
let walkingFrame=0,velocity=[0,0],study='',previous=null;
const shotKeys=['exterior','entry','room','headView','helix','terrace'];
const layers=['site','plant','pile','head','beam','floor','frame','roof','insulation','membrane','drain','window','vent','fit','light'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const limit=(v,a,b)=>Math.min(b,Math.max(a,v));
const settings=new Set(),temporary=new Map();
const detail=i=>i===3||i===4;
function refreshLayers(){
 if(!world)return;
 world.off.clear();
 for(const key of settings)world.off.add(key);
 if(study||detail(shot))for(const key of ['site','plant']){
   if(temporary.get(key)===true)world.off.delete(key);else world.off.add(key)
 }
 world.dirty=true
}
function toggleLayer(k){
 if(!world)return;stop();
 if((study||detail(shot))&&['site','plant'].includes(k))temporary.set(k,world.off.has(k));
 else if(settings.has(k))settings.delete(k);else settings.add(k);
 refreshLayers();update();frame()
}
function update(){
 const key=playing?'pause':'play',keyWalk=walking?'finish':'explore';
 press($('#walk'),walking);label($('#walk'),t(keyWalk));put('#walk span',t(keyWalk));
 stick.hidden=!walking;label(stick,t('walktip'));
 app.classList.toggle('walking',walking);app.classList.toggle('studying',!!study);
 press($('#play'),playing);$('#play i').innerHTML=icon(key);put('#play span',t(key));label($('#play'),t(key));
 put('#pose',fallback?t('gallery'):study?t(study):free?t('free'):'0'+(shot+1)+'   ·   '+t(shotKeys[shot]));
 all('#shots button').forEach((b,i)=>{press(b,!study&&!free&&shot===i);label(b,'0'+(i+1)+' · '+t(shotKeys[i]))});
 for(const el of all('#actions button:not(#help),#play,#walk,#tools button,#shots button,#layers button'))el.disabled=!world;
 all('#layers button').forEach(b=>press(b,!!world&&!world.off.has(b.dataset.id)));
 $('#auto').hidden=!(study||detail(shot));$('#layers').hidden=fallback;$('#methods h3').hidden=fallback;
 const night=world?.time===2;
 press($('#sun'),night);label($('#sun'),t('light')+' · '+t(night?'night':'day'));
 $('#sun').innerHTML=icon(night?'moon':'sun');
 put('#scope',fallback?'V3.1':'V3.1  /  '+t(night?'night':'day'));
 for(const k of ['slice','explode'])press($('#'+k+'Mode'),study===k);
 $('#adjust').hidden=!study;
 if(study)sliderLabel();
 put('#message',fallback?t('fallback'):world?(study==='slice'&&world.section>=sectionEnd?t('cutEnd'):''):t('loading'));
 for(const k of ['ar','help','info'])$('#'+k).setAttribute('aria-expanded',String(!drawer.hidden&&mode===k))
}
function language(){
 document.documentElement.lang=lang;$('#lang').value=lang;
 for(const el of all('[data-t]'))el.textContent=t(el.dataset.t);
 for(const el of all('[data-a]'))label(el,t(el.dataset.a));
 $('#park').href='/park/?lang='+lang+'&from=ad&entry=D#zone=D';
 $('#world').href='/worlds/ad/?zone=D&lang='+lang;
 $('#home').href='/?lang='+lang;
 document.title='KUNHAI · D / '+t('title');
 img.alt=t('day')+' · '+t('proposal');label(canvas,t('title')+' · 3D');
 put('#heading',t(mode));
 for(const suffix of ['', 'Parts']){
  const title=t(suffix?'parts':'whole'),dest=$('#glb'+suffix).href;
  label($('#glb'+suffix),title+' · Android GLB');
  const a=$('#apple'+suffix);a.firstElementChild.alt=title+' · iOS / USDZ';label(a,a.firstElementChild.alt);
  const link=$('#android'+suffix);label(link,title+' · Android AR');
  link.hidden=!/Android/i.test(navigator.userAgent)||location.protocol!=='https:';
  if(!link.hidden)link.href='intent://arvr.google.com/scene-viewer/1.0?file='+encodeURIComponent(dest)+'&mode=ar_preferred&resizable=false&title='+encodeURIComponent(t('title')+' · '+title)+'#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url='+encodeURIComponent(dest)+';end;'
 }
 update()
}
const btn=(k,fn)=>{let b=document.createElement('button');b.dataset.id=k;b.onclick=fn;return b};
shotKeys.forEach((k,i)=>{const b=btn(k,()=>go(i));b.innerHTML='<b>0'+(i+1)+'</b><span data-t="'+k+'"></span>';$('#shots').append(b)});
layers.forEach(k=>{const b=btn(k,()=>toggleLayer(k));b.dataset.t=k==='light'?'lightLayer':k;$('#layers').append(b)});
$('#lang').onchange=e=>{
 lang=e.target.value;const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u);language()
};
function panel(k){
 if(!k||(!drawer.hidden&&k===mode)){drawer.hidden=true;$('#'+mode).focus({preventScroll:true});update();return}
 stop();rest();mode=k;drawer.hidden=false;put('#heading',t(k));$('#methods').hidden=k!=='info';
 $('#instructions').hidden=k!=='help';$('#tabletop').hidden=k!=='ar';$('#paper').scrollTop=0;$('#close').focus({preventScroll:true});update()
}
for(const k of ['info','help','ar'])$('#'+k).onclick=()=>panel(k);
$('#close').onclick=()=>panel();
function preset(i){
 const [,from,to,angle]=info.cameras[i],a=canvas.clientWidth/canvas.clientHeight;
 const fit=i===0?limit(1.16/a,1,1.82):limit(1.35/a,1,i===2||i===5?1.4:1.62);
 const fov=Math.min(91,Math.atan(Math.tan(angle*Math.PI/360)*fit)*360/Math.PI);
 return {eye:[...from],to:[...to],fov}
}
function selectView(i){
 temporary.clear();refreshLayers();
 const u=new URL(location.href);u.searchParams.set('view',String(i));history.replaceState(null,'',u)
}
function sliderLabel(){
 put('#dimension',t(study==='slice'?'depth':'spread'));put('#value',amount.value+'%')
}
function adjust(){
 if(!world||!study)return;
 world.explode=study==='explode'?amount.valueAsNumber/100:0;
 world.section=study==='slice'?amount.valueAsNumber*.06-3:null;
 world.dirty=true;sliderLabel();put('#message',study==='slice'&&world.section>=sectionEnd?t('cutEnd'):'');frame()
}
amount.oninput=adjust;
function studyCamera(){
 const high=study==='explode',a=canvas.clientWidth/canvas.clientHeight;
 const compact=matchMedia('(max-width:680px) and (min-height:561px), (max-aspect-ratio:4/5) and (min-height:561px)').matches;
 const to=high?[.7,0,4.14]:[.84,0,2.57],from=high?[12,-18,9.74]:[3.34,-17,5.7];
 const minSpan=high?13:11.7,base=high?(compact?60:48):(compact?47:39);
 const fov=Math.max(base,Math.atan(minSpan/(2*a*V.norm(V.sub(from,to))))*360/Math.PI);
 return {eye:from,to,fov}
}
function stopStudy(){
 if(!study)return;
 study='';world.explode=0;world.section=null;
 cam=previous.free||previous.aspect===canvas.clientWidth/canvas.clientHeight?previous.cam:preset(shot);free=previous.free;temporary.clear();
 previous.temp.forEach(([k,v])=>temporary.set(k,v));previous=null;refreshLayers();update();frame()
}
function selectStudy(k){
 if(!world)return;stop();finishWalk();resume=0;
 if(study===k){stopStudy();return}
 if(!study)previous={cam,free,temp:[...temporary],aspect:canvas.clientWidth/canvas.clientHeight};
 study=k;free=false;temporary.clear();refreshLayers();cam=studyCamera();
 amount.value=k==='explode'?100:46;update();adjust()
}
for(const k of ['slice','explode'])$('#'+k+'Mode').onclick=()=>selectStudy(k);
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
 if(!world)return;stop();stopStudy();finishWalk();resume=0;shot=i;free=false;selectView(i);
 const dest=preset(i),start=cam;
 const noMotion=instant||detail(i)||start?.eye[2]<.95||reduced.matches||!start;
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
 eye[2]=Math.max((study||detail(shot))?-8:.19,eye[2]);
 if(V.norm(V.sub(eye,p.to))<.1)return p;
 return {...p,eye}
}
function pan(p,x,y,z){
 const [a,b,c,d,e,f,g,h,i]=basis(p.eye,p.to);
 const delta=V.add(V.add(V.mul([a,b,c],x),V.mul([d,e,f],y)),V.mul([g,h,i],z));
 const eye=V.add(p.eye,delta);if(eye[2]<((study||detail(shot))?-8:.18)||V.norm(eye)>90)return p;
 return {...p,eye,to:V.add(p.to,delta)}
}
function edit(fn){
 if(!world)return;stop();resume=0;cam=fn(cam);
 if(!free){free=true;update()}frame()
}

$('#sun').onclick=()=>{stop();world.time=world.time===2?0:2;world.dirty=true;update();frame()};
$('#plus').onclick=()=>edit(c=>orbit(c,0,0,.79));
$('#minus').onclick=()=>edit(c=>orbit(c,0,0,1.265));
$('#reset').onclick=()=>{stopStudy();settings.clear();world.time=0;go(0,true)};
$('#compare').onclick=()=>openMedia(study==='slice'?'section':study==='explode'?'exploded':detail(shot)?(shot===4?'helix':'detail'):shot===2?'room':world?.time===2?'night':'day');
// one stop of the tour: an even, eased turn round the subject while coming closer. The next stop comes in over the last picture.
function onShot(i,p){
 const base=preset(i),q=khCam.glide(p);
 return reduced.matches?base:orbit(base,i===0?.12*q-.15:(q-.5)*(i===4?.6:.1),0,1.03-.09*q);
}
function melt(c){if(!reduced.matches){world.render(c);khCam.dissolve(canvas,1100)}}
$('#play').onclick=()=>{
 if(playing){resume=sequence;stop();return}
 if(!world)return;stop();stopStudy();finishWalk();free=false;playing=true;
 const len=6600,n=6;
 const start=performance.now()-(resume||shot*len);resume=0;update();
 const tick=now=>{
  if(!playing)return;
  sequence=Math.max(0,now-start);
  if(sequence>=len*n){melt(cam);stop();go(0,true);return}
  const i=Math.floor(sequence/len),p=sequence/len-i;
  if(i!==shot){melt(cam);shot=i;selectView(i);update()}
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
 stop();stopStudy();resume=0;
 if(![1,2,5].includes(shot)||free){shot=1;selectView(shot);cam=preset(1)}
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
 if(!world||points.size>=2)return;
 if(!$('#panel').hidden){panel();return}
 canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);stop();resume=0
};
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>points.delete(e.pointerId);
canvas.onpointermove=e=>{
 if(!points.has(e.pointerId)||!world)return;
 const [x,y,d]=snapshot();points.set(e.pointerId,[e.clientX,e.clientY]);
 const [xx,yy,dd]=snapshot(),dx=xx-x,dy=yy-y;
 
 if(points.size===2||e.shiftKey||e.buttons===2){
  const scale=V.norm(V.sub(cam.eye,cam.to))*2*Math.tan(cam.fov*Math.PI/360)/canvas.clientHeight;
  edit(c=>orbit(pan(c,-dx*scale,dy*scale,0),0,0,d>3&&dd>3?d/dd:1))
 }else edit(c=>walking?look(c,-dx*.0055,dy*.0047):orbit(c,-dx*.006,dy*.005))
};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('wheel',e=>{
 e.preventDefault();edit(c=>orbit(c,0,0,Math.exp(limit(e.deltaY*(e.deltaMode?24:1)*.0012,-.42,.42))))
},{passive:false});
window.addEventListener('keydown',e=>{
 if(viewer.open)return;
 if(e.key==='Escape'){if(!$('#panel').hidden)panel();else if(study)stopStudy();else if(walking){finishWalk();update()}else stop();return}
 if(e.target.tagName==='INPUT'||e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='SELECT'||!world||!$('#panel').hidden)return;
 let k=e.key.toLowerCase();
 if(/^[1-6]$/.test(k)){resume=0;go(+k-1);return}
 if(k==='+'||k==='='||k==='-'){e.preventDefault();$(k==='-'?'#minus':'#plus').click();return}
 if(['a','d','w','s','q','e','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
  e.preventDefault();
  if(walking){
   if(k.startsWith('arrow'))edit(c=>look(c,k==='arrowleft'?.085:k==='arrowright'?-.085:0,k==='arrowup'?.065:k==='arrowdown'?-.065:0));
   else if(['a','d','w','s'].includes(k))edit(c=>{
    const ahead=V.sub(c.to,c.eye);ahead[2]=0;
    const f=V.unit(ahead),right=V.cross(f,[0,0,1]);
    const move=V.mul(k==='w'||k==='s'?f:right,k==='a'||k==='s'?-.22:.22);
    const eye=V.add(c.eye,move);return V.norm(eye)<46?{...c,eye,to:V.add(c.to,move)}:c
   });
   return
  }
  edit(c=>k.startsWith('arrow')?orbit(c,k==='arrowleft'?.085:k==='arrowright'?-.085:0,k==='arrowup'?.065:k==='arrowdown'?-.065:0):pan(c,k==='d'?.23:k==='a'?-.23:0,k==='e'?.21:k==='q'?-.21:0,k==='w'?.28:k==='s'?-.28:0))
 }
});
new ResizeObserver(()=>{if(world){if(study){if(!free)cam=studyCamera();frame()}else{if(!free&&!playing){stop();cam=preset(shot)}frame()}}}).observe(stage);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();rest()}else frame()});
function fail(e){
 console.warn('KUNHAI 3D',String(e));stop();finishWalk();world=null;fallback=true;study='';
 app.classList.add('fallback');app.classList.remove('ready');update()
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('context lost')});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
// Keep the loaded model and camera untouched while viewing the full-size plates.
const media=['location','day','night','room','detail','helix','exploded','section'];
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
 const paper=page===0;
 if(!viewer.open)viewer.showModal();
 plate.classList.toggle('photoMode',!paper);
 put('#mediaName','D  /  '+t(name)+(paper&&lang!=='zh-Hant'?'  ·  繁中':''));
 
 put('#page','0'+(page+1)+' / 0'+media.length);put('#sheetState',t('loadImage'));
 sheet.hidden=true;sheet.alt=t(name)+' · '+t('proposal');
 sheet.onload=()=>{sheet.hidden=false;put('#sheetState','');resetSheet()};
 sheet.onerror=()=>{sheet.hidden=true;put('#sheetState',t('imageError'))};
 sheet.src=name+(paper?'.svg':'.jpg')
}
for(const b of all('[data-media]'))b.onclick=()=>openMedia(b.dataset.media);
$('#prev').onclick=()=>openMedia(media[(page+media.length-1)%media.length]);$('#next').onclick=()=>openMedia(media[(page+1)%media.length]);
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
 const [record,model,grove]=await Promise.all([fetch('Eco.json').then(r=>r.json()),loadPacket('Eco.bin'),loadPacket('grove.bin')]);
 info=record;info.zone='D';info.pools=info.pools.flat();
 // Inspect the actual local Y range of the subject to explain an empty cut.
 for(const row of model){
   if(row.layer==='site'||row.layer==='plant')continue;
   const d=new DataView(row.buffer.buffer,row.buffer.byteOffset,row.buffer.byteLength);
   for(let i=2;i<d.byteLength;i+=14)sectionEnd=Math.max(sectionEnd,d.getInt16(i,true)*.002)
 }
 world=new Gallery(canvas,model,grove,info);
 selectView(initial);cam=preset(initial);world.render(cam);
 if(world.g.getError()!==world.g.NO_ERROR)throw Error('Rendering unavailable');
 app.classList.add('ready');update()
}catch(e){fail(e)}

