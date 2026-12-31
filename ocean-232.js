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
 1672:{w:1672,h:941,x:784,y:529.9,angle:-.143,scale:1.20,
   edge:'M232 615Q231 598 266 583L386 520Q404 507 441 501L540 465Q562 458 587 458Q920 379 1155 366L1243 347Q1276 346 1253 358Q1254 371 1315 372Q1414 387 1434 346C1408 321 1330 307 1331 240Q1336 245 1383 250Q1466 250 1479 286C1518 240 1615 254 1640 217Q1654 280 1558 323Q1485 351 1464 373C1434 448 1248 550 1113 616L1376 743Q1424 774 1276 750L1014 667Q932 696 769 705L850 796Q868 822 747 777Q704 758 670 706Q405 691 305 673Q230 666 232 615Z'},
 941:{w:941,h:1672,x:412.6,y:918,angle:-.41,scale:1.13,
   edge:'M19 1089Q26 1062 115 985L214 911Q247 895 263 890Q473 754 615 698L662 663Q685 654 670 673Q776 670 788 607Q774 598 732 578Q685 548 695 529C712 550 769 515 807 547C817 517 889 505 917 469Q935 506 851 571Q813 602 811 646C805 716 705 870 633 929C737 960 800 1023 884 1046Q917 1067 810 1060Q708 1050 581 984Q527 1023 457 1043Q464 1091 516 1138Q540 1164 446 1137Q386 1120 355 1083Q41 1176 19 1089Z'}
}
let box, view, light, visible=false, low=false, paused=false, asleep=false
let timer=0, raf=0, now=0, previous=0, slow=0, economy=false, syncSize=false
let pointer=null, seekX=0,seekY=0
const looks=[
 [0,-.3,.18],[.94,-.3,.18],[1.59,-.96,-.23],[3.14,-.96,-.23],
 [4.22,.92,-.32],[5.82,.92,-.32],[6.55,.31,.31],[7.04,.31,.31],
 [7.97,-.32,.79],[9.7,-.32,.79],[10.66,-.93,-.55],[12.9,-.93,-.55],
 [13.7,.05,-.73],[14.35,.05,-.73],[15.17,.9,.45],[17.4,.9,.45],
 [18.35,-.48,-.54],[20.71,-.48,-.54],[21.55,-.8,.1],[22.25,-.8,.1],
 [23.12,.89,-.36],[25.1,.89,-.36],[26.1,-.3,.18],[27,-.3,.18]]
function gaze(t,dt){
 const s=t%27, i=looks.findIndex(a=>a[0]>s)
 const a=looks[i-1],b=looks[i],k=ramp(a[0],b[0],s)
 let x=a[1]+(b[1]-a[1])*k, y=a[2]+(b[2]-a[2])*k
 if(pointer&&performance.now()-pointer.at<1650){
  x=clamp((pointer.x-box.cx)/box.w*2.75,-1,1)
  y=clamp((pointer.y-box.cy)/box.h*2.3,-1,1)
 }
 const smooth=dt?1-Math.exp(-dt*6):1
 seekX+=(x-seekX)*smooth;seekY+=(y-seekY)*smooth
 const shut=(start,duration)=>ramp(start,start+.36,s)*(1-ramp(start+.53,start+duration,s))
 const open=(.18+.82*ramp(.13,1.54,t))*(.92+.066*cos(t*1.43-2.3)-.044*seekY)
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
 const lowerA=down-.7+.35*open,lowerB=down-1.4+2.7*open
 const bottom='M-12.5 .45C-6.8 '+lowerA+' 4.7 '+lowerB+' 11.6 -.6'
 const rim=new Path2D(top+'C4.7 '+lowerB+' -6.8 '+lowerA+' -12.5 .45Z')
 c.save();c.clip(rim)
 c.fillStyle=g(-7,7,[[0,'#010e1a'],[.3,'#122a38'],[.7,'#284653'],[1,'#5b7e87']]);c.fillRect(-13,-9,26,18)
 const x=4.25*vx-.42*vy-.35,y=1.49*vy+.4*vx+.18
 // Submerged cornea, dark limbus, muted umber iris and horizontally extended pupil.
 c.save();c.translate(x,y);c.rotate(.095*vx);c.scale(1-.093*vx*vx,.94)
 oval(0,0,8.25,8.25,base(0,0,8.25,[[0,'#11171a'],[.45,'#1d2324'],[.72,'#77674d'],[.9,'#3d5e69'],[1,'#020e1a']]))
 for(let n=0;n<44;n++){
  const a=n*2.399,r=5+.42*sin(n*9.7)
  c.beginPath();c.moveTo(r*cos(a),r*sin(a));c.lineTo(7.3*cos(a+.06),7.3*sin(a+.06))
  c.strokeStyle=n%3?'#0b213158':'#cfac764f';c.lineWidth=.39;c.stroke()
 }
 oval(0,.14,5.42,4.62,'#010914',-.05)
 c.restore()
 // The moving iris passes under the shadow of the upper lid. Sky reflections move less.
 c.fillStyle=g(up*.73,down*.8,[[0,'#000b19e8'],[.27,'#00142440'],[.6,'#02132300'],[1,'#15485e5e']]);c.fillRect(-13,-9,26,18)
 c.save();c.translate(.55*x,.39*y)
 c.fillStyle=g(-5,.4,[[0,'#55889400'],[.55,'#6cafbe73'],[1,'#14354900']])
 c.fill(new Path2D('M-7 .3Q-3 -5.6 5.9 -2.7L5 -1Q1 -2.3 -2 -.3Z'))
 const spec=.22*sin(t*1.58)
 line('M-2.1 -2.2Q.6 -3.8 4.7 -2.2','#a5e5e8a0',.68)
 oval(2.47+spec,-2.71,1.12,.71,'#bedee0',.16)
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
 float wet=1.-smoothstep(.01,.98,texture2D(mask,uv).a);
 if(wet<.001){gl_FragColor=vec4(0.);return;}
 // A broad skylight and a smaller opening in the ripples. Their angles
 // follow the painted highlight. Diffuse light loses contrast with depth.
 float angle=(x+.39*y)/(.51+y);
 float ca=angle+.043*(n(vec2(3.4*angle-.10*t,.21*t))-.5);
 float off=(x+.28+.64*y)/(.62+y);
 float sun=exp(-angle*angle*2.45);
 float side=exp(-off*off*4.75);
 float swell=n(vec2(4.8*ca+.15*t,.21*t+9.));
 float mid=n(vec2(13.*ca-.26*t,.31*t-18.));
 float fine=n(vec2(37.*ca+.39*t,t*.31));
 float rim=n(vec2(12.7*off-.21*t,t*.24+2.));
 float plume=exp(-d*2.52)*smoothstep(.055,.20,y);
 float scatter=(.18+.79*swell)*(.34+.75*mid);
 float shafts=plume*(sun*(.235*scatter+.10*mid*mid+.074*fine)+side*(.127*rim*rim+.029));
 float hollow=plume*(sun*.127*(1.-smoothstep(.11,.6,scatter))+side*.043*(1.-rim));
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
  flash=field*(.32*lens+.52*edge+.10*low);
  trough=field*(1.-smoothstep(.23,.58,h))*.24;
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
  focus=(f*.37+g*.13+1.18*f*g)*(.12+.88*m.y)*(.24*bottom);
 }
 float motes=(.38*drift(p,t,10.)+.22*drift(p,-.59*t,17.));
 float shine=(flash+max(0.,shafts)+focus+motes)*wet;
 float shade=(trough+hollow)*wet;
 vec3 ink=mix(vec3(.29,.92,1.),vec3(1.,.99,.84),clamp(.43+flash+shine*.51-.48*y,0.,1.));
 vec3 rgb=ink*shine+vec3(.0,.155,.24)*shade;
 // Supply associated colour to the compositor. RGB can never exceed coverage.
 float optical=shine+shade;
 float alpha=min(.56,optical);
 gl_FragColor=vec4(min(rgb*(alpha/max(.0001,optical)),vec3(alpha)),alpha);
}`
// The original pixels are never cut out. A soft penumbra on the water side
// of the contour removes the hard boundary of the light pass at any display scale.
// Rasterized only when the artwork geometry changes. Shared by both renderers.
function shadeMask(stencil,w,h,left,top,scale){
 const ctx=stencil.getContext('2d')
 ctx.save();ctx.scale(stencil.width/w,stencil.height/h)
 ctx.translate(left,top);ctx.scale(scale,scale)
 const silhouette=new Path2D(view.edge)
 ctx.lineJoin='round';ctx.lineCap='round'
 for(let i=20;i>=0;i--){
  ctx.globalAlpha=1/(i+1)
  ctx.lineWidth=13+i*2.75
  ctx.stroke(silhouette)
 }
 ctx.globalAlpha=1;ctx.fill(silhouette);ctx.restore()
}
function makeSurface(){
 const c=pass
 const gl=c.getContext('webgl',{depth:false,alpha:true,stencil:false,antialias:false,premultipliedAlpha:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:true})
 if(!gl)throw Error('No accelerated context')
 const pipe=gl.createProgram()
 for(const [type,code] of [[gl.VERTEX_SHADER,'attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}'],[gl.FRAGMENT_SHADER,waterShader]]){
  const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(pipe,s);gl.deleteShader(s)
 }
 gl.linkProgram(pipe);if(!gl.getProgramParameter(pipe,gl.LINK_STATUS))throw Error('Shader link failed')
 gl.useProgram(pipe)
 // Unlit pixels must remain black even in an 8-bit transparent compositing pass.
 gl.disable(gl.DITHER)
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
   stencil.width=c.width;stencil.height=c.height
   shadeMask(stencil,w,h,left,top,scale)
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
 const shade=document.createElement('canvas')
 light={resize(){
  shade.width=pass.width;shade.height=pass.height
  shadeMask(shade,box.w,box.h,box.left,box.top,box.scale)
 },draw(t){
  const {w,h,left,top,scale}=box
  c.setTransform(pass.width/w,0,0,pass.height/h,0,0);c.clearRect(0,0,w,h)
  c.save();c.translate(left,top);c.scale(scale,scale)
  const sx=view.w*.92
  for(let i=0;i<26;i++){
   c.save();c.translate(sx-122+sin(4*i)*90,65)
   c.rotate(-.07+i*.036+sin(t*.64+2*i)*.028)
   const L=(460+180*cos(4.3*i))*(view.w===941?1.5:1),w=6+28*(1+sin(i*3.35))
   const g=tint(c.createLinearGradient(0,0,0,L),[[0,'#ffffff00'],[.19,'#defff6'],[1,'#4ac3ff00']])
   c.globalAlpha=.017+.016*cos(.92*t+i*17)
   c.fillStyle=g;c.beginPath();c.moveTo(-w*.4,0);c.lineTo(w*.4,0);c.lineTo(w*1.9,L);c.lineTo(-w*1.9,L);c.fill()
   c.restore()
  }
  for(let i=1;i<=115;i++){
   const x=sx-445+465*cos(i*3.29)+sin(t*.89+i)*23,y=65+74*sin(13*i)+9*sin(x*.063+t*1.2)-.82*top/scale
   c.fillStyle='#dffffa';c.globalAlpha=.12+.12*sin(t*1.53+i)
   c.beginPath();c.ellipse(x,y,9+7*sin(i),1.4+sin(t+i),.14*sin(i*1.25),0,tau);c.fill()
  }
  c.restore()
  c.save();c.resetTransform();c.globalCompositeOperation='destination-out'
  c.drawImage(shade,0,0);c.restore()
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

