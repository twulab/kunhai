"use strict";
(()=>{
const $=id=>document.getElementById(id);
const url=new URL(location.href), param=url.searchParams, zone=/^[A-D]$/i.test(param.get("zone")||"")?param.get("zone").toUpperCase():"A";
const source=places[zone], language=["zh-Hant","en","ja","ko"], getLang=param.get("lang");
let lang=language.includes(getLang)?getLang:"zh-Hant", loc=language.indexOf(lang);
const words={
 tour:["18 站導覽","18-stop tour","全18地点","18곳 투어"],
 short:["概念提案・待核","Concept · Under review","構想案・要確認","구상안 · 검토 전"],
 disclaimer:["方案探索・概念提案。尺寸、材料、高度及法規待核。動線、設施與安全須由專業團隊校核。","Concept study. Dimensions, materials, heights and code compliance remain open. Circulation, equipment and safety require professional review.","検討用の構想案です。寸法、材料、高さ、法令適合は未確定です。動線、設備、安全性は専門家の確認が必要です。","개념 제안입니다. 치수, 자재, 높이, 법규 적합성은 미확정이며 동선과 시설, 안전은 전문가 검토가 필요합니다."],
 layers:["圖層、光照與剖切","Layers, light and sections","レイヤー・光・断面","레이어 · 빛 · 단면"],
 photo:["建築影像","Rendered view","建築パース","건축 투시도"],
 mode:["切換環繞與自由視角","Orbit or free look","周回・自由視点切替","공전과 자유 시점 전환"],
 home:["復原目前鏡位","Reset this view","視点を戻す","시점 복원"],
 help:["操作說明","Controls","操作ガイド","조작법"],
 up:["上升","Rise","上昇","상승"],down:["下降","Descend","下降","하강"],
 play:["播放運鏡","Play tour","ツアーを再生","투어 재생"],pause:["暫停","Pause","一時停止","일시 정지"],
 prev:["上一站","Previous","前へ","이전"],next:["下一站","Next","次へ","다음"],
 close:["關閉","Close","閉じる","닫기"],
 source:["圖面版本","Drawings","参照図面","참고 도면"],
 review:["提案與待核事項","Design and open questions","提案と確認事項","제안과 검토 사항"],
 basis:["本地座標，以公尺表示。方框為模型範圍示意，位置與高程待測量。","Local metres. The box shows the study area. Position and elevation await survey.","図面内の座標（m）。枠は検討範囲の目安。位置と高さは測量待ちです。","도면 내 좌표(m). 상자는 모델의 대략적인 범위입니다. 위치와 높이는 측량 전입니다."],
 touch:["觸控","Touch","タッチ操作","터치"],
 gestures:["單指拖曳環繞或轉向，雙指張合前後移動、滑動平移與升降、扭轉傾斜。用左側搖桿移動，＋／− 升降。","Drag to orbit or look. Pinch to move, slide two fingers to pan or rise, twist to roll. Use the stick to move and + / − to change height.","指1本で周回または方向転換。2本で拡縮、平行移動、上下移動、ひねりで傾斜。左のスティックで移動し、＋／− で昇降します。","한 손가락으로 회전하고 두 손가락으로 확대, 이동, 상승하거나 비틀어 기울입니다. 스틱으로 이동하고 ＋／− 로 높이를 조절합니다."],
 keys:["鍵盤與滑鼠","Keyboard and mouse","キーボードとマウス","키보드와 마우스"],
 keyboard:["拖曳轉向，滾輪縮放。WASD 移動，Q／E 升降，Z／X 傾轉，Shift 加速。空白鍵播放或暫停，Esc 回到目前鏡位。","Drag to turn. Scroll to zoom. WASD to move, Q / E down or up, Z / X to roll. Shift speeds up. Space plays or pauses. Esc resets this view.","ドラッグで回転、ホイールで拡縮。WASD で移動、Q／E で昇降、Z／X で傾斜、Shift で加速。空白で再生・停止、Esc で復帰。","드래그로 회전하고 휠로 확대합니다. WASD 이동, Q / E 높이, Z / X 기울기, Shift 가속, 스페이스 재생 및 정지, Esc 복원."],
 scope:["探索範圍","Exploration","探索範囲","탐색 범위"],
 motionNote:["點選編號或鏡位名稱跳轉。自由視角可穿越模型。鏡頭位置是觀察點，不代表通行或遊具操作路線。","Select a number or view name to jump. Free flight can pass through surfaces. Cameras show viewpoints only. They do not define routes or equipment use.","番号か視点名を選択します。自由視点は壁を通過できます。カメラ位置は観察用であり、通路や遊具の利用経路を示しません。","번호나 시점 이름을 선택하세요. 자유 비행은 벽을 통과할 수 있습니다. 관찰용 시점이며 통행로나 시설 이용 경로를 의미하지 않습니다."],
 still:["Blender Cycles · 1920 × 1080　概念提案・待核。","Blender Cycles · 1920 × 1080 · Concept under review.","Blender Cycles · 1920 × 1080　構想案・要確認。","Blender Cycles · 1920 × 1080 · 구상안, 검토 전."],
 orbit:["環繞","Orbit","周回","공전"],fly:["自由視角","Free flight","自由視点","자유 비행"],touring:["運鏡","Tour","ツアー","투어"],
 error:["3D 未能啟動。請使用支援 WebGL 2 的新版本瀏覽器。可先開啟建築影像。","3D unavailable. Try a current WebGL 2 browser or open the rendered view.","3D を起動できません。WebGL 2 対応ブラウザか建築パースをご利用ください。","3D를 실행할 수 없습니다. WebGL 2 지원 브라우저나 건축 투시도를 이용해 주세요."],
 list:["選擇鏡位","Choose a viewpoint","視点を選ぶ","시점 선택"]
};
const tr=key=>words[key][loc], canvas=$("scene"), api=window.kunhaiWorld={ready:false,error:null,zone,frame:0};
const hidden=new Set(zone==="A"?[5]:[]), stations=source.views, count=stations.length, panel=$("panel");
const n2=i=>String(i).padStart(2,"0"), pos0=Number(param.get("view")||1)-1;
let idx=Number.isInteger(pos0)&&pos0>=0&&pos0<count?pos0:0,playing=false,place,manual=false;
let orbit=zone==="A"?idx===6:idx===0,cam,roll=0,focus,dist,yaw,pitch,render,snap=0,anim=0,last=0,dirty=false,elapsed=0,moving=0;
let review;
const held=new Set(), pointers=new Map(), stick=[0,0];
let reduced=matchMedia("(prefers-reduced-motion:reduce)").matches;
function href(link){const u=new URL(link,location.href);u.searchParams.set("lang",lang);return u.href}
function saveURL(){
 const u=new URL(location.href);u.searchParams.set("zone",zone);u.searchParams.set("lang",lang);u.searchParams.set("view",idx+1);
 try{history.replaceState(null,"",u.href)}catch{}
}
function label(e,t){e.setAttribute("aria-label",t);e.title=t}
function localize(){
 loc=language.indexOf(lang);place=source.i18n[lang]||source;review?.localize(loc);
 $("locale").value=lang;document.documentElement.lang=lang;
 document.title="KUNHAI · "+zone+" "+place.title;
 document.querySelector("h1").textContent=place.title;
 $("edition").textContent="KUNHAI   /   "+zone+"    •    3D";
 document.querySelectorAll("[data-t]").forEach(e=>e.textContent=tr(e.dataset.t));
 document.querySelectorAll("[data-label]").forEach(e=>label(e,tr(e.dataset.label)));
 label($("pov"),tr("list"));label(canvas,place.title+" · "+tr("help"));
 $("source").textContent=place.source;$("note").textContent=place.note;
 const entry=(location.protocol==="file:"?"https://kunhai.pages.dev":"")+"/tour/?lang="+lang+"#t="+({A:30,B:60,C:68,D:76}[zone]);
 $("back").href=entry;label($("back"),tr("tour"));
 redrawShare()
 if(param.get('from')==='meeting'){
  const home=$('back'),txt=['會議','Meet','会議','회의'][loc]
  home.href='/meeting/?zone='+zone+'&resume=1'
  label(home,txt);home.querySelector('b').textContent=txt;home.querySelector('span').hidden=true
 }
 const links=[],steps=[],list=[],boxes=[];
 for(const z of Object.keys(places)){
  const a=document.createElement("a");a.textContent=z;a.href=href("?zone="+z+(param.get("from")==="meeting"?"&from=meeting":""));
  const title=(places[z].i18n[lang]||places[z]).title;label(a,z+" "+title);
  if(z===zone)a.setAttribute("aria-current","page");
  links.push(a);
 }
 $("zones").replaceChildren(...links);
 for(const [j,v] of place.views.entries()){
  const b=document.createElement("button");b.textContent=n2(j+1);b.dataset.view=j+1;
  label(b,n2(j+1)+" "+v.title);b.onclick=()=>go(j);steps.push(b);
  const li=document.createElement("button");const i=document.createElement("i");i.textContent=n2(j+1);li.append(i,document.createTextNode(v.title));
  li.onclick=()=>{panel.close();go(j)};list.push(li);
 }
 $("steps").replaceChildren(...steps);$("listPane").replaceChildren(...list);
 for(const [j,text] of place.layers.entries()){
  const l=document.createElement("label"),box=document.createElement("input");box.type="checkbox";box.checked=!hidden.has(j);box.dataset.layer=j;
  box.onchange=()=>{if(box.checked)hidden.delete(j);else hidden.add(j);api.layers=place.layers.map((_,i)=>!hidden.has(i));api.reshade?.();request()};
  l.append(box,document.createTextNode(text));boxes.push(l);
 }
 $("switches").replaceChildren(...boxes);api.layers=place.layers.map((_,i)=>!hidden.has(i));api.lang=lang;window.KHMeeting(source,lang);caption();
}
function caption(){
 const v=place.views[idx];$("ordinal").textContent=zone+" "+n2(idx+1)+" / "+n2(count);
 $("pov").querySelector("span").textContent=v.title;
 $("description").textContent=v.text;
 [...$("steps").children].forEach((b,j)=>b.setAttribute("aria-pressed",String(j===idx)));
 const strip=$('steps'),mark=strip.children[idx]
 if(mark&&strip.scrollWidth>strip.clientWidth){
  const rect=strip.getBoundingClientRect(),target=mark.getBoundingClientRect()
  if(target.left<rect.left||target.right>rect.right) strip.scrollLeft+=target.left+target.width/2-rect.left-rect.width/2
 }
 [...$("listPane").children].forEach((b,j)=>b.classList.toggle("chosen",j===idx));
 api.view=idx+1;api.title=v.title;api.playing=playing;
 $("mode").setAttribute("aria-pressed",String(orbit));
 $("motion").textContent=tr(playing?"touring":orbit?"orbit":"fly");
 $("playPath").setAttribute("d",playing?"M6 5h3v14H6zM15 5h3v14h-3z":"M6 4 20 12 6 20Z");
 label($("play"),tr(playing?"pause":"play"));
 $("play").setAttribute("aria-pressed",String(playing));
}
let keen=1,late=0;
function size(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 const ratio=Math.min(2,devicePixelRatio||1,1920/Math.max(w,h),Math.sqrt((w>=1850?2073600:1950000)/(w*h)));
 canvas.width=Math.round(w*ratio*keen);canvas.height=Math.round(h*ratio*keen);api.resolution=[canvas.width,canvas.height];
 request();
}
let cleanRoom;
function aim(){
 review?.leave();
 if(zone==="A"&&cleanRoom!==(idx===0)){
  cleanRoom=idx===0;
  for(const i of [4,6])cleanRoom?hidden.add(i):hidden.delete(i);
  api.layers=source.layers.map((_,i)=>!hidden.has(i));
  document.querySelectorAll("[data-layer]").forEach(e=>{e.checked=!hidden.has(Number(e.dataset.layer))});
  api.reshade?.();
 }
 const v=stations[idx];
 cam={eye:v.eye.slice(),forward:norm(sub(v.aim,v.eye)),mm:v.lens};
 focus=v.aim.slice();dist=Math.hypot(...sub(focus,cam.eye));manual=false;roll=0;orbit=zone==="A"?idx===6:idx===0;
}
// One short camera move per stop. Outside: [degrees round the subject, metres closer, metres up]. Inside: {side, closer, up, pan (degrees)}.
// The sizes keep the camera clear of walls, furniture and people in the model (least distance measured per stop, see HANDOFF.md).
const shots={
 A:[{closer:2.6,up:.45},{side:1.2,closer:1.6},{side:-1.2,closer:1.2},{side:.8,closer:1.9},{side:.8,closer:1.6,up:.3},[-13,3,2],[-12,9,-6],[11,2,.8],[8,2,.6]],
 B:[[13,5,-2],{side:-.9,closer:1.6},{side:.9,closer:1.2},{side:.12,closer:1.5},{side:.35,closer:1.2},{side:-1.2,closer:1.5}],
 C:[[-13,4,-1.5],{side:-.6,closer:.9},{side:.8,closer:1},{side:-.9,closer:.9},{side:1.2,closer:1.6},{side:.1,closer:1.3}],
 D:[[-9,1,.3],{side:-.5,closer:.8},{side:.08,closer:.5},{side:-.1,closer:.1,pan:7},{side:.06,closer:.1,pan:-7},{side:.08,closer:.15,pan:7}]}[zone];
const seconds=i=>Array.isArray(shots[i])?8.6:shots[i].pan?6.6:7.4;
function pose(i,t){
 // constant speed in the middle, eased at both ends
 const u=clamp(t,0,1),e=.24,q=reduced?0:(u<e?u*u/(2*e):u>1-e?1-e-(1-u)*(1-u)/(2*e):u-e/2)/(1-e),v=stations[i],m=shots[i];
 if(Array.isArray(m)){
  const a=m[0]*Math.PI/180*q,d=sub(v.eye,v.aim),k=1-m[1]*q/Math.hypot(...d),c=Math.cos(a)*k,s=Math.sin(a)*k,eye=add(v.aim,[d[0]*c-d[1]*s,d[0]*s+d[1]*c,d[2]*k+m[2]*q]);
  return {eye,forward:norm(sub(v.aim,eye)),mm:v.lens};
 }
 const direction=norm(sub(v.aim,v.eye)),side=norm(cross(direction,Z)),w=(m.side||0)*q,a=(m.pan||0)*Math.PI/180*q;
 const eye=add(v.eye,add(add(scale(side,w),scale(direction,m.closer*q)),[0,0,(m.up||0)*q])),[x,y,z]=norm(sub(add(v.aim,scale(side,.35*w)),eye));
 return {eye,forward:[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z],mm:v.lens*(1+.035*q)};
}
function advance(t){Object.assign(cam,pose(idx,t))}
api.pose=pose;api.at=()=>[idx,snap/seconds(idx)];
const melt=ms=>{if(api.ready&&!reduced)window.khCam?.dissolve(canvas,ms)};
function draw(){
 if(!render)return;
 cam.right=norm(cross(cam.forward,Z));
 if(roll)cam.right=norm(add(scale(cam.right,Math.cos(roll)),scale(cross(cam.right,cam.forward),Math.sin(roll))));
 cam.up=norm(cross(cam.right,cam.forward));
 const r=canvas.width/canvas.height;
 const fits=Math.min(1,Math.max(.75,1.70/r));
 const h=cam.mm/18*fits*(zone==="A"&&idx===6?(r<.79?1.03:.91):zone==="D"&&idx===0?.82:1);
 cam.lens=[h,h*r];
 if(api.study.plan){
  const span=(zone==='A'?[12,57,151,105]:source.bounds);
  cam.lens=[1,r];cam.ortho=cam.scale*Math.max((span[2]-span[0])*.56,(span[3]-span[1])*r*.84);
  if(api.study.plan===true){cam.right=[1,0,0];cam.up=[0,1,0]}
  else cam.ortho=cam.scale*Math.max(api.study.plan==="front"?21.2:60,r*14.8);
 }
 render(cam,elapsed/1000);
 api.eye=cam.eye.slice();api.forward=cam.forward.slice();api.roll=roll;api.orbit=orbit;api.manual=manual;
 $("height").textContent="Z "+cam.eye[2].toFixed(1)+" m";
 $("coords").textContent="XY "+cam.eye.slice(0,2).map(n=>n.toFixed(2)).join("  ");
 $("eye").setAttribute("cx",cam.eye[0]);$("eye").setAttribute("cy",-cam.eye[1]);
 $("bearing").setAttribute("d","M"+cam.eye[0]+","+(-cam.eye[1])+" l"+(cam.forward[0]*23)+","+(-23*cam.forward[1]));
 pins();dirty=false;
}
function pins(){
 const el=$("hotspots");
 if(api.study.plan||api.study.overlay||api.study.explode||api.study.axis!=="off"||(zone==="A"?idx!==6:idx!==0)||playing||manual||!api.ready){el.replaceChildren();return}
 const box=canvas.getBoundingClientRect(), spots=[],points=[];
 const anchors={A:[[1,[41,84,3]],[3,[66,69,7.8]],[5,[93,84,17.5]],[7,[141,82,7]],[8,[30,79,1]]], B:[[2,stations[2].aim],[4,stations[4].aim]], C:[[1,stations[1].aim],[2,stations[2].aim],[5,stations[5].aim]], D:[[1,stations[1].aim],[2,stations[2].aim]]};
 const obstacles=["heading","tools","controls","pad","loc"].map(k=>$(k).getBoundingClientRect());
 for(const [j,p] of anchors[zone]){
  const delta=sub(p,cam.eye),depth=dot(delta,cam.forward);
  if(depth<=.2)continue;
  const x=(.5+.5*cam.lens[0]*dot(delta,cam.right)/depth)*box.width;
  const lead=zone==="A"?(j===3||j===8?48:-59):-34;
  const y=(.5-.5*cam.lens[1]*dot(delta,cam.up)/depth)*box.height+lead;
  if(x<29||x>box.width-29||y<90||y>box.height-32||points.some(([a,b])=>Math.hypot(x-a,y-b)<60)||obstacles.some(r=>r.width&&x>r.left-30&&x<r.right+30&&y>r.top-30&&y<r.bottom+30))continue;
  const b=document.createElement("button");b.className="pin"+(lead>0?" below":"");b.style.setProperty("--length",Math.max(10,Math.abs(lead)-20)+"px");b.textContent=n2(j+1);label(b,place.views[j].title);b.style.left=x+"px";b.style.top=y+"px";b.onclick=()=>go(j);spots.push(b);points.push([x,y]);
 }
 el.replaceChildren(...spots);
}
function request(){dirty=true;if(!anim){last=performance.now();anim=requestAnimationFrame(frame)}}
function frame(ts){
 anim=0;if(!render)return;
 const dt=Math.min(.095,Math.max(.001,(ts-last)/1000));last=ts;
 if(playing){
  elapsed+=dt*1000;snap+=dt;
  // the next stop comes in over the last picture of this one
  if(snap>=seconds(idx)){
   melt(1200);
   if(idx===count-1){pause();snap=0;aim();caption();saveURL()}
   else{idx++;snap=0;aim();caption();saveURL()}
  }
  if(playing)advance(snap/seconds(idx));
  // a device that cannot keep up gets fewer pixels, so the move stays even
  late=dt>.05?late+1:Math.max(0,late-2);
  if(late>14&&keen>.6){keen*=.82;late=0;size()}
 }
 if(held.size||moving){
  const dir=(a,b)=>Number(held.has(a))-Number(held.has(b));
  const rate=dt*(held.has("ShiftLeft")||held.has("ShiftRight")?13:cam.eye[2]>12?7:2.2);
  const fw=dir("KeyW","KeyS")+stick[1],lr=dir("KeyD","KeyA")+stick[0];
  const right=norm(cross(cam.forward,Z));
  cam.eye=add(cam.eye,scale(add(add(scale(cam.forward,fw),scale(right,lr)),scale(Z,dir("KeyE","KeyQ"))),rate));
  roll+=dir("KeyX","KeyZ")*dt*.84;
  limit();
 }
 if(dirty||playing||held.size||moving)draw();
 if(playing||held.size||moving)anim=requestAnimationFrame(frame);
}
function limit(){cam.eye=cam.eye.map((x,i)=>i===2?clamp(x,.42,320):clamp(x,-350,350))}
function pause(){
 playing=false;$("fade").style.opacity=0;held.clear();moving=0;stick.fill(0);$("stick").firstElementChild.style.transform="";
 caption();request();
}
function go(j){
 if(!Number.isFinite(j))return;
 pause();melt(620);snap=0;idx=((Math.floor(j)%count)+count)%count;aim();caption();saveURL();request();
}
function toggle(){
 if(!api.ready)return;
 if(playing){pause();return}
 if(api.study.plan||manual||snap>=seconds(idx))go(idx);
 playing=true;roll=0;manual=false;caption();request();
}
function free(flight=false){
 if(api.study.plan&&flight)aim();
 if(playing)pause();
 if(!manual){manual=true;yaw=Math.atan2(cam.forward[1],cam.forward[0]);pitch=Math.asin(clamp(cam.forward[2],-1,1));dist=Math.hypot(...sub(cam.eye,focus))}
 if(flight&&orbit){orbit=false;caption()}
 request();
}
function zoom(dx){
 if(api.study.plan){cam.scale=clamp(cam.scale*Math.exp(-dx),.1,4);request();return}
 free();
 if(orbit){dist=clamp(dist*Math.exp(-dx),1.1,210);cam.eye=sub(focus,scale(cam.forward,dist))}
 else cam.eye=add(cam.eye,scale(cam.forward,clamp(cam.eye[2]*.66,2.6,17)*dx));
 limit();
}
function pair(){
 const [a,b]=pointers.values(),x=b.x-a.x,y=b.y-a.y;
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.hypot(x,y),theta:Math.atan2(y,x)};
}
canvas.onpointerdown=e=>{
 if(!api.ready||e.button!==0||pointers.size>=2)return;
 canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
};
canvas.onpointermove=e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 const dx=e.clientX-p.x,dy=e.clientY-p.y;if(!dx&&!dy)return;
 const old=pointers.size===2?pair():null;p.x=e.clientX;p.y=e.clientY;
 if(api.study.plan){
  const k=2*cam.ortho/canvas.clientWidth;
  const pan=(u,v)=>add(cam.eye,add(scale(cam.right,u),scale(cam.up,v)));
  if(old){const q=pair();zoom(Math.log(q.span/old.span));cam.eye=pan((old.x-q.x)*k,(q.y-old.y)*k)}
  else cam.eye=pan(-dx*k,dy*k);
  limit();request();return;
 }
 free();
 const w=Math.max(240,Math.min(canvas.clientWidth,canvas.clientHeight*1.7));
 if(old){
  const q=pair(),k=clamp(cam.eye[2]*.6,4,42)/w,right=norm(cross(cam.forward,Z));
  const delta=add(scale(right,(old.x-q.x)*k),scale(Z,(q.y-old.y)*k));
  cam.eye=add(cam.eye,delta);focus=add(focus,delta);
  if(Math.min(q.span,old.span)>13){const angle=q.theta-old.theta;roll+=Math.atan2(Math.sin(angle),Math.cos(angle));zoom(Math.log(q.span/old.span))}
 }else{
  yaw+=(orbit?1:-1)*2.9*dx/w;pitch=clamp(pitch+(orbit?1:-1)*2.2*dy/w,orbit?-1.53:-1.495,orbit?Math.asin(clamp((focus[2]-.54)/dist,-1,1)):1.495);
  cam.forward=[Math.cos(pitch)*Math.cos(yaw),Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch)];
  if(orbit)cam.eye=sub(focus,scale(cam.forward,dist));
 }
 limit();request();
};
for(const e of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(e,q=>pointers.delete(q.pointerId));
canvas.addEventListener("wheel",e=>{if(!api.ready)return;e.preventDefault();zoom(clamp(-e.deltaY*(e.deltaMode?16:1)*.00165,-.6,.6))},{passive:false});
canvas.oncontextmenu=e=>e.preventDefault();
const keys=["KeyW","KeyS","KeyA","KeyD","KeyE","KeyQ","KeyZ","KeyX","ShiftLeft","ShiftRight"];
addEventListener("keydown",e=>{
 if(!api.ready||panel.open||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==="SELECT")return;
 if(keys.includes(e.code)){e.preventDefault();free(true);held.add(e.code);request()}
 else if(e.code==="Escape")go(idx);
 else if(e.code==="Space"&&e.target.tagName!=="BUTTON"){e.preventDefault();if(!e.repeat)toggle()}
});
addEventListener("keyup",e=>held.delete(e.code));
const joy=$("stick");
function steer(e){
 const r=joy.getBoundingClientRect(),a=e.clientX-r.left-r.width/2,b=e.clientY-r.top-r.height/2,n=Math.max(r.width*.36,Math.hypot(a,b));
 stick[0]=a/n;stick[1]=-b/n;joy.firstElementChild.style.transform="translate("+a/n*22+"px,"+b/n*22+"px)";
}
joy.onpointerdown=e=>{if(!api.ready)return;joy.setPointerCapture(e.pointerId);free(true);moving=1;steer(e);request()};
joy.onpointermove=e=>{if(moving&&joy.hasPointerCapture(e.pointerId))steer(e)};
joy.onlostpointercapture=()=>{moving=0;stick.fill(0);joy.firstElementChild.style.transform=""};
for(const b of $("climb").children){
 b.onpointerdown=e=>{if(!api.ready)return;b.setPointerCapture(e.pointerId);free(true);held.add(b.dataset.key);request()};
 b.onlostpointercapture=()=>held.delete(b.dataset.key);
}
function open(key,head){
 pause();
 for(const k of ["data","help","list","still"])$(k+"Pane").hidden=k!==key;
 panel.classList.toggle("side",key==="data");panel.classList.toggle("wide",key==="still");
 panel.querySelector("h2").textContent=tr(head);
 if(key==="still"){
  $("still").src=zone==="A"&&idx===2?"A-inside.webp":zone==="A"&&idx===7?"A-tail.webp":zone==="A"&&[1,3,8].includes(idx)?"A-court.webp":zone==="A"&&idx===6?"A-shore.webp":zone+".webp";$("still").alt=place.title;
 }
 panel.showModal();panel.querySelector(".scroll").scrollTop=0;
}
$("land").setAttribute("d",outlines.land);$("pond").setAttribute("d",outlines.pond);
const [x1,y1,x2,y2]=source.bounds;$("area").setAttribute("d","M"+x1+" "+(-y1)+"H"+x2+"V"+(-y2)+"H"+x1+"Z");
$("layers").onclick=()=>open("data","layers");$("help").onclick=()=>open("help","help");
$("photo").onclick=()=>open("still","photo");$("pov").onclick=()=>open("list","list");
$("close").onclick=()=>panel.close();
panel.addEventListener("click",e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}});
$("next").onclick=()=>go(idx+1);$("prev").onclick=()=>go(idx-1);$("home").onclick=()=>go(idx);$("play").onclick=toggle;
$("mode").onclick=()=>{if(api.study.plan)aim();free();orbit=!orbit;dist=clamp(Math.hypot(...sub(cam.eye,focus)),1.8,95);focus=add(cam.eye,scale(cam.forward,dist));caption();request()};
$("locale").onchange=()=>{lang=$("locale").value;localize();saveURL();request()};
addEventListener("resize",size);
addEventListener("blur",()=>{pointers.clear();pause()});
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
new ResizeObserver(()=>{document.documentElement.style.setProperty("--footer",$("controls").offsetHeight+"px");request()}).observe($("controls"));
function failed(error){
 api.error=String(error);api.ready=false;playing=false;console.error(error);
 $("load").className="error";$("load").hidden=false;$("load").textContent=tr("error");
}
window.parts={};
async function loadPart(label){
 await new Promise((yes,no)=>{const script=document.createElement("script");script.src=label+".js";script.onload=yes;script.onerror=()=>no(Error("Missing "+label));document.head.append(script)});
 const packed=window.parts[label];delete window.parts[label];
 const buf=Uint8Array.fromBase64?Uint8Array.fromBase64(packed):Uint8Array.from(atob(packed),c=>c.charCodeAt(0));
 const stream=new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"));
 return new Response(stream).json();
}
async function boot(){
 review=reviewUI({$,api,source,zone,param,request,resetCamera:()=>{aim();caption()},top:(which)=>{
  pause();manual=true;roll=0;orbit=false;
  const [x,y,X,Y]=zone==="A"?[12,57,151,105]:source.bounds;
  cam={eye:[(x+X)/2,(y+Y)/2,128],forward:[0,0,-1],mm:18,scale:1};
  if(which==="front")cam={eye:[20,83.964197,8.55],forward:[1,0,0],mm:18,scale:1};
  if(which==="side")cam={eye:[87.5,44,8.55],forward:[0,1,0],mm:18,scale:1};
  caption();
 }});
 aim();localize();size();canvas.style.backgroundImage="url("+zone+".webp)";
 const groups=(await Promise.all(["site","A","B","C","D"].map(loadPart))).flat();
 render=makeRenderer(groups,canvas,api,zone,hidden,failed);
 if(["light","axis","explode","invert"].some(k=>param.has(k)))api.reshade();
 if(param.get("plan")==="1")review.overhead();else if(zone==="A"&&["front","side"].includes(param.get("plan")))review.overhead(param.get("plan"));
 resumeFrame();draw();$("load").hidden=true;api.ready=true;api.startMs=Math.round(performance.now());api.go=n=>go(n-1);api.pause=pause;api.play=toggle;request();
 if(zone==="A"&&param.get('inspect')==='1'){$('layers').click();$('bim').scrollIntoView({block:'start'})}
}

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

const redrawShare=khFrame($('dataPane'),()=>loc,()=>{
 if(!api.ready)return
 const u=khURL(lang,{eye:cam.eye,forward:cam.forward,mm:cam.mm,scale:cam.scale,roll,focus,dist,orbit,manual,hide:[...hidden]})
 u.searchParams.set('view',idx+1)
 for(const name of ['plan','light','axis','invert','overlay','explode','section']){
  const x=api.study[name];if(x||x===0)u.searchParams.set(name,x===true?'1':x)
 }
 return u
})
function resumeFrame(){
 const p=khPose()
 if(!p||!v3(p.forward)||!v3(p.focus)||Math.abs(Math.hypot(...p.forward)-1)>.0001||!Number.isFinite(p.mm)||p.mm<1||p.mm>250||!Number.isFinite(p.roll)||!Number.isFinite(p.dist)||p.dist<=0||p.dist>3000||!p.hide.every(x=>Number.isInteger(x)&&x>=0&&x<source.layers.length))return
 if(api.study.plan&&(!Number.isFinite(p.scale)||p.scale<.09||p.scale>5))return
 hidden.clear();for(const h of p.hide)hidden.add(h)
 cam={eye:p.eye,forward:p.forward,mm:p.mm,scale:api.study.plan?p.scale:undefined}
 focus=p.focus;dist=p.dist;orbit=!!p.orbit;manual=!!p.manual;roll=p.roll
 yaw=Math.atan2(cam.forward[1],cam.forward[0]);pitch=Math.asin(clamp(cam.forward[2],-1,1))
 localize();api.reshade?.()
}

boot().catch(failed);
})();
