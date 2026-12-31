// Kunhai • The original picture stays opaque. Only light and the palpebral opening move.
(()=>{
'use strict'
const find=s=>document.querySelector(s)
const frame=find('#pelagic'), root=find('#opening'), img=frame?.querySelector('img')
const button=find('#swim'), patch=find('#gaze')
let pass=find('#sun')
if(!img||!button||!pass||!patch||!window.ResizeObserver||!window.IntersectionObserver)return
const lid=patch.getContext('2d')
if(!lid)return
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),network=navigator.connection
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
function ramp(a,b,x){let k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
const sin=Math.sin, cos=Math.cos, tau=2*Math.PI
// Angles are the local lid axes in the two different painted compositions.
const layouts={
 1672:{w:1672,h:941,x:784,y:529.9,angle:-.143,scale:1,
   edge:'M232 615Q231 598 266 583L386 520Q404 507 441 501L540 465Q562 458 587 458Q920 379 1155 366L1243 347Q1276 346 1253 358Q1254 371 1315 372Q1414 387 1434 346C1408 321 1330 307 1331 240Q1336 245 1383 250Q1466 250 1479 286C1518 240 1615 254 1640 217Q1654 280 1558 323Q1485 351 1464 373C1434 448 1248 550 1113 616L1376 743Q1424 774 1276 750L1014 667Q932 696 769 705L850 796Q868 822 747 777Q704 758 670 706Q405 691 305 673Q230 666 232 615Z'},
 941:{w:941,h:1672,x:412.6,y:918,angle:-.41,scale:.92,
   edge:'M19 1089Q26 1062 115 985L214 911Q247 895 263 890Q473 754 615 698L662 663Q685 654 670 673Q776 670 788 607Q774 598 732 578Q685 548 695 529C712 550 769 515 807 547C817 517 889 505 917 469Q935 506 851 571Q813 602 811 646C805 716 705 870 633 929C737 960 800 1023 884 1046Q917 1067 810 1060Q708 1050 581 984Q527 1023 457 1043Q464 1091 516 1138Q540 1164 446 1137Q386 1120 355 1083Q41 1176 19 1089Z'}
}
let box, view, light, visible=false, low=false, paused=false, asleep=false
let timer=0, raf=0, now=0, previous=0, slow=0, economy=false, syncSize=false
let pointer=null, seekX=0,seekY=0
const looks=[[0,-.4,.22],[1.3,-.4,.22],[1.94,-.9,-.46],[4.2,-.9,-.46],[4.96,.73,-.4],[7.45,.73,-.4],[8.1,.18,.57],[11.3,.18,.57],[12.1,-.76,.02],[14,-.76,.02],[14.7,-.37,-.57],[18,-.37,-.57],[18.92,.87,.34],[21.1,.87,.34],[21.9,.36,-.49],[24.8,.36,-.49],[25.48,-.4,.22],[27,-.4,.22]]
function gaze(t,dt){
 const s=t%27, i=looks.findIndex(a=>a[0]>s)
 const a=looks[i-1],b=looks[i],k=ramp(a[0],b[0],s)
 let x=a[1]+(b[1]-a[1])*k, y=a[2]+(b[2]-a[2])*k
 if(pointer&&performance.now()-pointer.at<2800){
  x=clamp((pointer.x-box.cx)/box.w*2.75,-1,1)
  y=clamp((pointer.y-box.cy)/box.h*2.3,-1,1)
 }
 const smooth=dt?1-Math.exp(-dt*6):1
 seekX+=(x-seekX)*smooth;seekY+=(y-seekY)*smooth
 const shut=(start,duration)=>ramp(start,start+.36,s)*(1-ramp(start+.53,start+duration,s))
 const open=(.18+.82*ramp(.13,1.54,t))*(.92+.066*cos(t*1.43-2.3)-.065*seekY)
     *(1-shut(5.98,1.48))*(1-.59*shut(13.49,1.17))*(1-shut(21.02,1.56))
 paintEye(open,seekX,seekY,t)
}
function tint(g,stops){for(const [n,c] of stops)g.addColorStop(n,c);return g}
function paintEye(open,vx,vy,t){
 const c=lid
 c.setTransform(3,0,0,3,84,66);c.clearRect(-28,-22,56,44)
 c.rotate(view.angle);c.scale(view.scale,view.scale)
 function oval(x,y,w,h,col,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill()}
 function line(path,ink,w){c.strokeStyle=ink;c.lineWidth=w;c.stroke(new Path2D(path))}
 const g=(a,b,st)=>tint(c.createLinearGradient(0,a,0,b),st)
 const base=(x,y,r,k)=>tint(c.createRadialGradient(x,y,0,x,y,r),k)
 c.lineJoin=c.lineCap='round'
 // Softly shade the socket against the existing folds. Corners stay fixed through a blink.
 c.save();c.scale(1,.68)
 oval(0,0,20,20,base(0,0,20,[[0,'#0a3047'],[.52,'#092b42'],[.75,'#0b3049a3'],[1,'#11365000']]))
 c.restore()
 const up=1.6-10.1*open,down=1.6+5.93*open
 const top='M-12.5 .45C-7.9 '+(up-.7)+' 3.7 '+(up-1.4)+' 11.6 -.6'
 const foldA=up-.7,foldB=up-1.4
 const lowerA=down-.7+.35*open,lowerB=down-1.4+2.7*open
 const bottom='M-12.5 .45C-6.8 '+lowerA+' 4.7 '+lowerB+' 11.6 -.6'
 const rim=new Path2D(top+'C4.7 '+lowerB+' -6.8 '+lowerA+' -12.5 .45Z')
 c.save();c.clip(rim)
 c.fillStyle=g(-7,7,[[0,'#010e1a'],[.3,'#061623'],[.7,'#193243'],[1,'#457284']]);c.fillRect(-13,-9,26,18)
 const x=2.38*vx-.52*vy-.5,y=.91*vy+.23*vx+.1
 // Submerged cornea, dark limbus, muted umber iris and horizontally extended pupil.
 c.save();c.translate(x,y);c.scale(1,.94)
 oval(0,0,8.25,8.25,base(0,0,8.25,[[0,'#11171a'],[.45,'#1d2324'],[.72,'#505248'],[.9,'#23404c'],[1,'#020e1a']]))
 for(let n=0;n<44;n++){
  const a=n*2.399,r=5+.42*sin(n*9.7)
  c.beginPath();c.moveTo(r*cos(a),r*sin(a));c.lineTo(7.3*cos(a+.06),7.3*sin(a+.06))
  c.strokeStyle=n%3?'#0b213158':'#cfac764f';c.lineWidth=.39;c.stroke()
 }
 oval(0,.14,5.9,4.82,'#010914',-.05)
 c.restore()
 // The moving iris passes under the shadow of the upper lid. Sky reflections move less.
 c.fillStyle=g(up*.73,down*.8,[[0,'#000b19e8'],[.27,'#00142440'],[.6,'#02132300'],[1,'#15485e5e']]);c.fillRect(-13,-9,26,18)
 c.save();c.translate(.48*x,.35*y)
 c.fillStyle=g(-5,.4,[[0,'#55889400'],[.55,'#6cafbe73'],[1,'#14354900']])
 c.fill(new Path2D('M-7 .3Q-3 -5.6 5.9 -2.7L5 -1Q1 -2.3 -2 -.3Z'))
 const spec=.22*sin(t*1.58)
 line('M-2.1 -2.2Q.6 -3.8 4.7 -2.2','#a5e5e8a0',.68)
 oval(2.47+spec,-2.71,1.17,.785,'#bedee0',.16)
 oval(.51,-2.98,.43,.29,'#c1e4eb')
 line('M-5.1 2.9Q-3.3 5.2 .2 4.7','#8cb5be78',.63)
 c.restore();c.restore()
 // Model both rolling lids, including the closed seam and the lit lower waterline.
 c.fillStyle=g(-12,2,[[0,'#13517000'],[.27,'#24719399'],[.55,'#103c54f5'],[.84,'#0b3049'],[1,'#061f33']])
 c.fill(new Path2D(top+' Q6 -15 -4 -10 Q-10 -8 -12.5 .45Z'))
 c.save();c.translate(0,-1.35)
 line(top,tint(c.createLinearGradient(-12,0,12,0),[[0,'#154f6400'],[.45,'#457b92ba'],[.68,'#7db1c3a2'],[1,'#194e6900']]),1.28)
 c.translate(0,-2.67)
 line(top,'#00182b68',1.03)
 c.restore()
 c.save();c.translate(0,1.06)
 line(bottom,tint(c.createLinearGradient(-12,0,12,0),[[0,'#10385800'],[.42,'#32647f7a'],[.71,'#83b6c998'],[1,'#5494ac00']]),1.27)
 c.restore()
 // Broken secondary folds taper off into the original socket.
 for(let i=0;i<3;i++){
  c.save();c.translate(-1+i,.5-i*1.1)
  line('M-13 .2 Q-7 '+(up-2.1)+' .1 '+(up*.82-2.2)+' Q7 '+(up*.67-2.5)+' 12 -1',i===1?'#76acc626':'#00162449',.56)
  c.restore()
 }
 line(bottom,'#03203283',.74);line(top,'#001221da',1.07)
 // Blend the canthi and outer lid into the existing brush texture.
 c.scale(1,.74);c.globalCompositeOperation='destination-in'
 c.fillStyle=base(0,0,16,[[0,'#fff'],[.43,'#fff'],[.64,'#ffffffe2'],[.85,'#ffffff50'],[1,'#ffffff00']])
 c.fillRect(-42,-52,84,104);c.globalCompositeOperation='source-over'
}

// Coordinates are measured in units of the short side of each painting.
// Only radiance is written. The painting is never sampled as displacement geometry.
const waterShader = `precision highp float;
uniform vec4 area;
uniform float clock,tall;
uniform vec2 px;
uniform sampler2D flow,mask;
float n(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return texture2D(flow,(i+f+.5)/256.).r;
}
float fold(float f,float w){return 1.-smoothstep(0.,w,abs(f));}
float drift(vec2 p,float t,float k){
 vec2 s=vec2(.008*sin(5.*p.y+t*.46),.005*sin(t*.23+6.*p.x)+t*.013);
 vec2 u=(p+s)*k, g=floor(u),d=fract(u);
 vec3 z=texture2D(flow,(g+.5)/256.).rgb;
 float size=.019+.028*z.b;
 float a=length(d-.16-z.xy*.68);
 return (1.-smoothstep(0.,size,a))*smoothstep(.52,.8,z.r)*(.50+.49*sin(z.g*32.+t*1.1));
}
void main(){
 vec2 uv=gl_FragCoord.xy*px;uv.y=1.-uv.y;
 vec2 p=area.xy+area.zw*uv;
 float t=clock;
 float y=p.y;
 float sx=mix(1.58,.94,tall);
 float x=p.x-sx;
 float d=max(0.,y-.07);
 float wet=1.-smoothstep(.0,.87,texture2D(mask,uv).a);
 if(wet<.001){gl_FragColor=vec4(0.);return;}
 // Project a fan from a finite patch of sky above the surface, softening with depth.
 float a=(x+.57*y)/(.37+y);
 float ca=a+.053*(n(vec2(4.2*a-.093*t,t*.24))-.5);
 float sun=exp(-a*a*.95);
 float swell=n(vec2(5.1*ca+.16*t,.30*t+9.));
 float mid=n(vec2(16.*ca-.37*t,.36*t-18.));
 float fine=n(vec2(55.*ca+.47*t,t*.31));
 float line=n(vec2(106.*ca-.35*t,t*.43));
 float filter1=(.21+swell*1.15)*(.22+mid*.93)*(.62+fine*.58+line*.18);
 float plume=sun*exp(-d*2.27)*smoothstep(.035,.19,y);
 float shafts=plume*(.36*filter1+.15*smoothstep(.64,.99,mid*1.02)+.13*fine*fine-.128);
 float hollow=plume*(1.-smoothstep(.05,.39,filter1))*.34;
 // A shallow, counter-propagating swell. Perspective concentrates glints on wave crests.
 float flash=0.,trough=0.;
 float depth=y-min(area.y*.94,.28);
 if(depth<.28){
  float wave=.009*sin(8.*p.x-1.19*t)+.006*sin(14.6*p.x+1.51*t);
  vec2 w=vec2(p.x*7.,(depth+wave)*49.);
  float low=n(.55*w+vec2(-.42*t,.39*t));
  w+=vec2(1.1*low,.93*low+.54*n(.81*w+t*.24));
  float swell1=n(w+vec2(-.76*t,.52*t));
  float swell2=n(w*2.26+vec2(.65*t,.38*t));
  float grit=n(w*6.1-vec2(.69*t,t*.87));
  float h=.56*swell1+.35*swell2+.23*grit-.09;
  float lens=fold(h-.65,.083)*smoothstep(.37,.75,swell2);
  float edge=smoothstep(.57,.82,h);
  float field=(.29+.71*exp(-x*x*2.25))*(1.-smoothstep(.09,.28,depth));
  flash=field*(.44*lens+.68*edge+.12*low);
  trough=field*(1.-smoothstep(.23,.58,h))*.34;
 }
 // Refracted caustics are confined to the seabed.
 float bottom=smoothstep(mix(.64,1.,tall),mix(.9,1.58,tall),y)*wet;
 float focus=.0;
 if(bottom>.001){
  vec2 q=vec2(p.x*12.,y*21.+p.x*4.);
  vec2 m=vec2(n(q*.39-.29*t),n(q*.47+.23*t));
  float h=n(q+1.36*m+vec2(.24*t,-.37*t));
  float b=n(q*.85+1.15*m+vec2(-.46*t,.25*t));
  float f=fold(h-.49,.075),g=fold(b-.49,.065);
  focus=(f*.37+g*.13+1.18*f*g)*(.12+.88*m.y)*(.32*bottom);
 }
 float motes=(.38*drift(p,t,10.)+.22*drift(p,-.59*t,17.));
 float shine=(flash+max(0.,shafts)+focus+motes)*wet;
 float shade=(trough+hollow)*wet;
 vec3 ink=mix(vec3(.29,.92,1.),vec3(1.,.99,.84),clamp(.43+flash+shine*.51-.48*y,0.,1.));
 vec3 rgb=ink*shine+vec3(.0,.155,.24)*shade;
 gl_FragColor=vec4(rgb/max(.001,shine+shade),min(.79,shine+shade));
}`
function makeSurface(){
 const c=pass
 const gl=c.getContext('webgl',{depth:false,alpha:true,stencil:false,antialias:false,premultipliedAlpha:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true})
 if(!gl)throw Error('No accelerated context')
 const pipe=gl.createProgram()
 for(const [type,code] of [[gl.VERTEX_SHADER,'attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}'],[gl.FRAGMENT_SHADER,waterShader]]){
  const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(pipe,s);gl.deleteShader(s)
 }
 gl.linkProgram(pipe);if(!gl.getProgramParameter(pipe,gl.LINK_STATUS))throw Error('Shader link failed')
 gl.useProgram(pipe)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const v=gl.getAttribLocation(pipe,'pos')
 gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0)
 const u=s=>gl.getUniformLocation(pipe,s),time=u('clock')
 const field=new Uint8Array(256*256*4)
 let seed=193217
 for(let i=0;i<field.length;i++){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;field[i]=seed>>>24}
 function texture(unit,name,wrap){
  gl.activeTexture(gl.TEXTURE0+unit)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap)
  gl.uniform1i(u(name),unit)
 }
 texture(0,'flow',gl.REPEAT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,field)
 texture(1,'mask',gl.CLAMP_TO_EDGE)
 const stencil=document.createElement('canvas')
 c.addEventListener('webglcontextlost',()=>{if(c===pass){fallback();syncSize=true;schedule()}})
 return {
  resize(){
   const {w,h,left,top,scale}=box
   gl.viewport(0,0,c.width,c.height)
   gl.uniform4f(u('area'),-left/scale/941,-top/scale/941,w/scale/941,h/scale/941)
   gl.uniform1f(u('tall'),view.w===941?1:0)
   gl.uniform2f(u('px'),1/c.width,1/c.height)
   stencil.width=Math.ceil(c.width*.51);stencil.height=Math.ceil(c.height*.51)
   const s=stencil.getContext('2d')
   s.scale(stencil.width/w,stencil.height/h);s.translate(left,top);s.scale(scale,scale)
   const silhouette=new Path2D(view.edge)
   s.lineWidth=13;s.lineJoin='round';s.shadowBlur=2.5;s.shadowColor='#000c';s.fill(silhouette);s.stroke(silhouette)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,stencil)
  },
  draw(t){gl.uniform1f(time,t);gl.drawArrays(gl.TRIANGLES,0,3)}
 }
}
// No GPU or context loss: a smaller, composited fan of light and a moving surface.
function fallback(){
 const replacement=pass.cloneNode(false)
 pass.replaceWith(replacement);pass=replacement
 const c=pass.getContext('2d')
 if(!c){pass.hidden=true;light=null;return}
 economy=true
 light={resize(){},draw(t){
  const {w,h,left,top,scale}=box
  c.setTransform(pass.width/w,0,0,pass.height/h,0,0);c.clearRect(0,0,w,h)
  c.save();c.translate(left,top);c.scale(scale,scale)
  const cut=new Path2D(view.edge);cut.rect(-10,-10,view.w+20,view.h+20);c.clip(cut,'evenodd')
  const sx=view.w*.92
  for(let i=0;i<26;i++){
   c.save();c.translate(sx-122+sin(4*i)*90,65)
   c.rotate(-.2+i*.052+sin(t*.64+2*i)*.037)
   const L=(460+180*cos(4.3*i))*(view.w===941?1.5:1),w=6+28*(1+sin(i*3.35))
   const g=tint(c.createLinearGradient(0,0,0,L),[[0,'#ffffff00'],[.19,'#defff6'],[1,'#4ac3ff00']])
   c.globalAlpha=.026+.025*cos(.92*t+i*17)
   c.fillStyle=g;c.beginPath();c.moveTo(-w*.4,0);c.lineTo(w*.4,0);c.lineTo(w*1.9,L);c.lineTo(-w*1.9,L);c.fill()
   c.restore()
  }
  for(let i=1;i<=115;i++){
   const x=sx-445+465*cos(i*3.29)+sin(t*.89+i)*23,y=65+74*sin(13*i)+9*sin(x*.063+t*1.2)-.82*top/scale
   c.fillStyle='#dffffa';c.globalAlpha=.12+.12*sin(t*1.53+i)
   c.beginPath();c.ellipse(x,y,9+7*sin(i),1.4+sin(t+i),.14*sin(i*1.25),0,tau);c.fill()
  }
  c.restore()
  c.save();c.translate(left,top);c.scale(scale,scale)
  c.globalCompositeOperation='destination-out';c.lineWidth=13;c.stroke(new Path2D(view.edge));c.restore()
 }}
}

const labels=[['暫停水波與光影','繼續水波與光影'],['Pause water and light','Resume water and light'],['波と光を一時停止','波と光を再開'],['물결과 빛 일시 정지','물결과 빛 재생']]
function label(){
 const l=Math.max(0,['zh-Hant','en','ja','ko'].indexOf(document.documentElement.lang))
 button.title=labels[l][Number(paused)]
 button.setAttribute('aria-label',button.title);button.classList.toggle('paused',paused)
}
let mobile=false, frozen=false,ready=false
function size(){
 const w=frame.clientWidth,h=frame.clientHeight
 view=img.complete&&layouts[img.naturalWidth]
 if(!view||view.h!==img.naturalHeight||!w||!h){ready=false;return}
 const scale=Math.max(w/view.w,h/view.h)
 const [ox,oy]=getComputedStyle(img).objectPosition.split(' ').map(s=>parseFloat(s)/100)
 const left=(w-view.w*scale)*ox,top=(h-view.h*scale)*oy
 const cx=left+view.x*scale,cy=top+view.y*scale
 box={w,h,left,top,cx,cy,scale}
 Object.assign(patch.style,{width:56*scale+'px',height:44*scale+'px',left:(cx-28*scale)+'px',top:(cy-22*scale)+'px'})
 mobile=Math.min(w,h)<560||navigator.hardwareConcurrency<5
 ready=true;syncSize=true
}
function configure(){
 if(!light)try{light=makeSurface()}catch{fallback()}
 const {w,h}=box,quota=economy?86000:mobile?148000:w<1200?255000:388000
 const r=Math.min(1,Math.sqrt(quota/(w*h)))
 pass.width=Math.round(w*r);pass.height=Math.round(h*r)
 light?.resize();syncSize=false
}
function paint(dt){
 if(syncSize)configure()
 light?.draw(now);gaze(now,dt)
}
function tick(ms){
 if(!raf)return
 const dt=previous?ms-previous:0
 if(previous&&dt>125&&!economy&&++slow>6){economy=true;syncSize=true}
 previous=ms;now+=Math.min(dt,180)/1000
 paint(dt*.001)
 const fps=economy?10:mobile?18:22
 timer=setTimeout(()=>{raf=requestAnimationFrame(tick)},1000/fps-8)
}
function schedule(){
 clearTimeout(timer);cancelAnimationFrame(raf);raf=previous=0
 frozen=!!(reduce.matches||network?.saveData||low)
 const blocked=document.hidden||asleep||!visible||!!find('dialog[open]')
 button.hidden=frozen||!ready
 frame.classList.toggle('still',frozen)
 if(frozen||!ready){pass.hidden=patch.hidden=true;return}
 if(blocked){if(syncSize)pass.hidden=patch.hidden=true;return}
 if(paused&&!syncSize){pass.hidden=!light;patch.hidden=false;return}
 if(syncSize)paint(0)
 pass.hidden=!light;patch.hidden=false
 if(!paused)raf=requestAnimationFrame(tick)
}
function fit(){size();schedule()}
button.onclick=()=>{paused=!paused;label();schedule()}
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
 root.addEventListener('pointermove',e=>{
  if(frozen||paused||!visible||!ready)return
  const dx=(.5-e.clientX/innerWidth)*18,dy=(.5-e.clientY/innerHeight)*14
  frame.style.setProperty('--mx',dx+'px');frame.style.setProperty('--my',dy+'px')
  pointer={x:e.clientX+12-dx,y:e.clientY+scrollY+12-dy,at:performance.now()}
 },{passive:true})
 root.addEventListener('pointerleave',()=>pointer=null)
}
const dialogs=new MutationObserver(schedule)
document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributeFilter:['open']}))
new IntersectionObserver(([e])=>{visible=e.isIntersecting&&e.intersectionRatio>0;schedule()},{threshold:.001}).observe(root)
new ResizeObserver(fit).observe(frame)
img.addEventListener('load',fit)
img.addEventListener('error',fit)
document.addEventListener('kunhai-language',label)
document.addEventListener('visibilitychange',schedule)
window.addEventListener('pagehide',()=>{asleep=true;schedule()})
window.addEventListener('pageshow',()=>{asleep=false;fit()})
reduce.addEventListener('change',schedule)
network?.addEventListener('change',schedule)
navigator.getBattery?.().then(b=>{
 function power(){low=!b.charging&&b.level<=.2;schedule()}
 b.addEventListener('levelchange',power);b.addEventListener('chargingchange',power);power()
}).catch(()=>{})
label();fit()
})()

