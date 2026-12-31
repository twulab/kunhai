// Dedicated reader for the two verified Blender exports. Reject unsupported transformations.
const bytes=new TextEncoder(), W='base', C='finish'
const check=(v,label='資產')=>{if(!v)throw Error(label+'與本案不相符，已停止載入')}
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v))
export async function hash(buf){
 if(!crypto.subtle)throw Error('需要 HTTPS 或 localhost 驗證檔案')
 const h=new Uint8Array(await crypto.subtle.digest('SHA-256',buf))
 return Array.from(h,v=>v.toString(16).padStart(2,'0')).join('')
}
const H=async a=>hash(bytes.encode(JSON.stringify(a)))
const load=async file=>{const r=await fetch(file,{cache:'no-cache'});if(!r.ok)throw Error('無法開啟 '+file);return r.arrayBuffer()}
function packedList(a){
 const b=new Uint8Array(a.reduce((n,x)=>n+x.byteLength,0));let i=0
 for(const v of a){b.set(new Uint8Array(v.buffer,v.byteOffset,v.byteLength),i);i+=v.byteLength}
 return b
}
async function readGLB(key,m){
 const buf=await load(key+'.glb')
 check(await hash(buf)===m.versions[key].sha256,'GLB 版本指紋')
 const header=new DataView(buf),size=header.getUint32(12,true),offset=28+size
 check(header.getUint32(0,true)===0x46546c67&&header.getUint32(4,true)===2&&header.getUint32(8,true)===buf.byteLength,'模型格式')
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,size)))
 const array=n=>{
  const a=doc.accessors[n],view=doc.bufferViews[a.bufferView]
  check(!view.byteStride&&!a.byteOffset&&view.buffer===0&&view.byteLength>0,'資料欄位')
  const T=({5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType]
  return new T(buf,offset+(view.byteOffset||0),view.byteLength/T.BYTES_PER_ELEMENT)
 }
 const all=[]
 for(const node of doc.nodes){
  const e=node.extras,{name}=node,shift=node.translation||[0,0,0]
  check(e.SourceRevision===m.source&&name===e.ElementID&&!node.rotation&&!node.scale&&!node.matrix&&!node.children,'物件識別')
  const [p]=doc.meshes[node.mesh].primitives
  const pos=array(p.attributes.POSITION),normal=array(p.attributes.NORMAL),index=array(p.indices),uv=p.attributes.TEXCOORD_0!=null?array(p.attributes.TEXCOORD_0):null
  const material=doc.materials[p.material].pbrMetallicRoughness
  const rgba=material.baseColorFactor||[1,1,1,1],metal=material.metallicFactor??1,rough=material.roughnessFactor??1
  const isTarget=name===m.element,bid=e['BIM-ID']
  const kind=bid==='KH-A-PV-001'?1:bid==='KH-A-GLS-001'?2:bid==='KH-A-PV-002'?3:0
  if(isTarget){
   check(bid===m.component&&index.length===2952,'門架')
   check(await hash(packedList([pos,normal,index]))===m.geometry,'幾何指紋')
   check(await H([1,0,0,0,0,1,0,0,0,0,1,0,...shift,1])===m.transform,'定位矩陣')
   check(await H([...rgba,metal,rough])===m.versions[key].material,'材質指紋')
  }
  all.push({name,bid,shift,pos,normal,index,uv,isTarget,rgba,metal,rough,kind,optional:e.Optional})
 }
 check(all.length===14&&all.filter(o=>o.isTarget).length===1,'第六榀識別')
 return all
}
export async function verify(m){
 check(m.source==='A.7309-R2'&&m.component==='KH-A-STR-003'&&m.element==='KH-A-STR-003/F06'&&m.drawing.sheet==='A2-01'&&m.drawing.date==='115/07/01'&&m.versions.base.revision==='A.7309-R2/F06-W'&&m.versions.finish.revision==='A.7309-R2/F06-C','案件版號')
 const [a,b,svg]=await Promise.all([readGLB(W,m),readGLB(C,m),load('reference.svg')])
 check(await hash(svg)===m.guide,'圖面參照')
 const eq=(a,b)=>a===b||a!=null&&b!=null&&a.length===b.length&&a.every((x,i)=>x===b[i])
 for(const q of a){
  const o=b.find(t=>t.name===q.name)
  check(o&&o.bid===q.bid&&eq(o.shift,q.shift)&&eq(o.pos,q.pos)&&eq(o.index,q.index)&&eq(o.normal,q.normal)&&eq(o.uv,q.uv),'跨版幾何')
  check((!eq(o.rgba,q.rgba)||o.metal!==q.metal||o.rough!==q.rough)===q.isTarget,'材質變更範圍')
  q.alt=o
 }
 return {meshes:a,reference:URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))}
}
const VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 p;
layout(location=1)in vec3 n;
layout(location=2)in vec2 tex;
uniform vec3 eye,right,up,front,shift;
uniform vec2 lens;
uniform int pass;
out vec3 world,normal,sh;
out vec2 uv;
void main(){
 world=p+shift;normal=n;uv=tex;
 vec3 u=world-vec3(0.,8.,0.);
 sh=vec3(dot(u,vec3(.848,0.,.53))/52.,dot(u,vec3(.410,.635,-.657))/40.,-dot(u,vec3(-.334,.775,.532))/62.);
 if(pass==1){gl_Position=vec4(sh,1.);return;}
 vec3 d=world-eye;
 float z=dot(d,front);
 gl_Position=vec4(lens*vec2(dot(d,right),dot(d,up)),1.00032*z-.16,z);
}`
const FS=`#version 300 es
precision highp float;precision highp int;
precision highp sampler2DShadow;
in vec3 world,normal,sh;
in vec2 uv;
uniform int pass,kind,emphasis;
uniform vec3 eye;
uniform vec4 tint;
uniform float metal,rough;
uniform sampler2DShadow depthMap;
out vec4 col;
float line(float f,float t){
 float d=max(.0001,fwidth(f));
 return 1.-smoothstep(t,t+d*.84,abs(fract(f+.5)-.5));
}
void main(){
 if(pass==1){col=vec4(1.);return;}
 if(pass==2){col=vec4(emphasis==1?1.:0.,0.,0.,1.);return;}
 vec3 v=normalize(eye-world), n=normalize(normal);
 if(dot(v,n)<0.)n=-n;
 vec3 sun=vec3(-.334,.775,.532);
 float sunlit=.0;
 vec3 q=sh*.5+.5;
 q.z-=.00024+.00051*(1.-max(dot(n,sun),0.));
 if(max(abs(sh.x),abs(sh.y))<.995){
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)sunlit+=texture(depthMap,q+vec3(float(i),float(j),0.)/2048.)/9.;
 }else sunlit=1.;
 float face=max(dot(v,n),0.),edge=pow(1.-face,3.);
 float diffuse=max(0.,dot(sun,n))*sunlit;
 vec3 tintDay=vec3(1.,.86,.674);
 vec3 ambient=mix(vec3(.27,.276,.289),vec3(.61,.742,.847),.5+.5*n.y);
 vec3 base=tint.rgb;
 float alpha=tint.a;
 if(kind==1){
  float cell=max(line(uv.x*5.,.022),line(uv.y*4.,.019));
  cell=max(cell,.35*line(uv.x*30.,.009)*(1.-smoothstep(.2,.8,fwidth(uv.x*30.))));
  cell=mix(cell,.059,smoothstep(.075,.54,max(fwidth(uv.x*5.),fwidth(uv.y*4.))));
  base=mix(vec3(.046,.101,.163),vec3(.88,.919,.91),cell);
  alpha=.59+.15*cell;
 }
 if(kind==2||kind==3)alpha+=.28*edge;
 if(kind==4){
  if(eye.y<0.)discard;
  float seam=max(line(world.x/1.5,.004),line(world.z/1.5,.004));
  float field=1.-smoothstep(10.,53.,length(world.xz));
  base=mix(vec3(.12,.17,.19),vec3(.46,.447,.391),field)*(1.-seam*.23);
  float shadow=abs(mod(world.x+4.2,8.4)-4.2);
  base*=1.-.33*exp(-.86*(pow(abs(abs(world.z)-12.2),2.)+shadow*shadow));
 }
 vec3 refl=reflect(-v,n);
 float spec=pow(max(dot(n,normalize(sun+v)),0.),mix(125.,16.,rough))*sunlit;
 float refLight=smoothstep(.03,.92,refl.y);
 vec3 color=base*(ambient+diffuse*tintDay*.99);
 color+=tintDay*(.22+.74*metal)*spec+base*(.27+.55*metal)*refLight+.044*edge;
 if(kind==2)color+=vec3(.13,.21,.31)*refLight;
 if(emphasis==1){color=vec3(.95,.064,.012)*(.9+.59*diffuse+.14*n.y)+vec3(1.,.32,.08)*edge;}
 if(emphasis==2){color=vec3(.022,.61,.57)*(.8+.57*diffuse+.18*n.y)+vec3(.09,.64,.72)*edge;}
 if(kind==4)color*=.65;
 float fog=1.-exp(-.000008*dot(world-eye,world-eye));
 color=mix(color,vec3(.67,.751,.80),min(.72,fog));
 color=pow(color/(color+vec3(.38)),vec3(.493));
 col=vec4(color,alpha);
}`
const dot=(a,b)=>a.reduce((y,v,i)=>y+v*b[i],0),sub=(a,b)=>a.map((v,i)=>v-b[i])
const sin=Math.sin,cos=Math.cos
export const presets={
 close:{target:[0,11.14,-9.27],yaw:.65,pitch:-.20,distance:6.1},
 arch:{target:[0,9,0],yaw:.11,pitch:-.10,distance:27},
 context:{target:[0,8,0],yaw:.78,pitch:.44,distance:98}
}
export function scene(canvas,payload,changed,pick){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true})
 if(!gl)throw Error('無法開啟 WebGL 2')
 const g=gl,program=g.createProgram()
 for(const [kind,src]of [[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){
  const s=g.createShader(kind);g.shaderSource(s,src);g.compileShader(s)
  if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s))
  g.attachShader(program,s)
 }
 g.linkProgram(program)
 if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program))
 g.useProgram(program)
 const U=Object.fromEntries('eye right up front shift lens pass kind emphasis tint metal rough depthMap'.split(' ').map(n=>[n,g.getUniformLocation(program,n)]))
 const parts=[]
 for(const p of payload.meshes.filter(q=>!q.optional).concat([{kind:4,pos:new Float32Array([-166,0,-166,166,0,-166,166,0,166,-166,0,166]),index:new Uint16Array([0,2,1,2,0,3]),normal:new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0]),shift:[0,0,0],rgba:[.4,.4,.4,1],metal:0,rough:.95}])){
  const vao=g.createVertexArray();g.bindVertexArray(vao)
  for(const [i,array]of [p.pos,p.normal,p.uv].entries()){
   if(!array)continue
   g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,array,g.STATIC_DRAW)
   g.vertexAttribPointer(i,i===2?2:3,g.FLOAT,false,0,0);g.enableVertexAttribArray(i)
  }
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,p.index,g.STATIC_DRAW)
  parts.push({vao,p,type:p.index instanceof Uint16Array?g.UNSIGNED_SHORT:g.UNSIGNED_INT})
 }
 parts.sort((a,b)=>Number(a.p.kind>0&&a.p.kind<4)-Number(b.p.kind>0&&b.p.kind<4))
 const T=g.TEXTURE_2D,F=g.FRAMEBUFFER
 g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL)
 const depth=g.createTexture();g.bindTexture(T,depth)
 g.texStorage2D(T,1,g.DEPTH_COMPONENT24,2048,2048)
 for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(T,k,g.LINEAR)
 for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(T,k,g.CLAMP_TO_EDGE)
 g.texParameteri(T,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE)
 const fb=g.createFramebuffer();g.bindFramebuffer(F,fb);g.framebufferTexture2D(F,g.DEPTH_ATTACHMENT,T,depth,0)
 g.drawBuffers([g.NONE]);g.readBuffer(g.NONE)
 if(g.checkFramebufferStatus(F)!==g.FRAMEBUFFER_COMPLETE)throw Error('無法建立陰影圖')
 let camera=structuredClone(presets.close),mode='base',focus=false,point=null,raf=0
 function batch(pass,version){
  g.uniform1i(U.pass,pass)
  for(const {p,vao,type} of parts){
   const translucent=p.kind>0&&p.kind<4
   if(pass&&translucent)continue
   const m=version===C&&p.alt?p.alt:p
   g.uniform3fv(U.shift,p.shift);g.uniform1i(U.kind,p.kind)
   g.uniform4fv(U.tint,m.rgba);g.uniform1f(U.metal,m.metal);g.uniform1f(U.rough,m.rough)
   g.uniform1i(U.emphasis,p.isTarget?(pass===2?1:focus?2:0):0)
   if(translucent){g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false)}
   g.bindVertexArray(vao);g.drawElements(g.TRIANGLES,p.index.length,type,0)
   if(translucent){g.depthMask(true);g.disable(g.BLEND)}
  }
 }
 g.bindTexture(T,null);g.viewport(0,0,2048,2048);g.clear(g.DEPTH_BUFFER_BIT);batch(1,W)
 g.bindFramebuffer(F,null);g.bindTexture(T,depth);g.uniform1i(U.depthMap,0)
 const clampView=()=>{camera.yaw= Math.atan2(sin(camera.yaw),cos(camera.yaw));camera.pitch=clamp(camera.pitch,-1.4,1.4);camera.distance=clamp(camera.distance,3,125)}
 function draw(hit=null){
  if(g.isContextLost())return
  const w=canvas.width,h=canvas.height
  const {yaw:y,pitch:p,distance:r,target:t}=camera
  const front=[cos(y)*cos(p),-sin(p),-sin(y)*cos(p)],right=[sin(y),0,cos(y)],up=[cos(y)*sin(p),cos(p),-sin(y)*sin(p)]
  const eye=t.map((x,i)=>x-r*front[i])
  for(const [k,v] of Object.entries({eye,front,right,up}))g.uniform3fv(U[k],v)
  g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
  const dual=mode==='pair',side=w/h>1.05
  const list=dual?[W,C]:[mode]
  let hitOK=false
  for(let i=0;i<list.length;i++){
   let width=dual&&side?Math.floor(w/2):w,height=dual&&!side?Math.floor(h/2):h
   const left=side?i*width:0,bottom=side?0:(list.length-i-1)*height
   const ratio=width/height,f=1.84*Math.min(1,ratio*(Math.abs(t[2])>5?1.52:1.04))
   g.viewport(left,bottom,width,height);g.uniform2f(U.lens,f/ratio,f)
   batch(hit?2:0,list[i])
  }
  if(hit){
   const [x,y]=hit,dx=Math.round(x*w/canvas.clientWidth),dy=Math.round(h-y*h/canvas.clientHeight),pad=Math.floor(6*w/canvas.clientWidth)
   const q=pad*2+1,buf=new Uint8Array(q*q*4)
   g.readPixels(clamp(dx-pad,0,w-q),clamp(dy-pad,0,h-q),q,q,g.RGBA,g.UNSIGNED_BYTE,buf)
   hitOK=buf.some((x,i)=>i%4===0&&x>150)
   draw();return hitOK
  }
  canvas.dataset.mode=mode;canvas.dataset.highlight=String(focus);canvas.dataset.camera=JSON.stringify(camera)
  canvas.dataset.layout=side?'across':'down'
  if(g.getError()!==g.NO_ERROR)throw Error('WebGL 無法繪製')
 }
 function redraw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})}
 function fit(){
  const w=canvas.clientWidth,h=canvas.clientHeight,s=Math.min(devicePixelRatio,2,2120/Math.max(w,h),Math.sqrt(2200000/(w*h)))
  canvas.width=Math.max(2,Math.round(s*w/2)*2);canvas.height=Math.max(2,Math.round(s*h/2)*2);redraw()
 }
 new ResizeObserver(fit).observe(canvas);fit()
 const points=new Map()
 let travel=0
 const adjust=(x,y,q=1)=>{camera.yaw+=x*.006;camera.pitch+=y*.005;camera.distance*=q;clampView();changed();redraw()}
 const span=()=>{const [a,b]=[...points.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{if(points.size>=2||e.button!==0)return;canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});travel=points.size>1?20:0}
 canvas.onpointermove=e=>{
  let a=points.get(e.pointerId);if(!a)return
  const d=points.size===2?span():0,x=e.clientX-a.x,y=e.clientY-a.y
  travel+=Math.abs(x)+Math.abs(y);a.x=e.clientX;a.y=e.clientY
  if(travel<4)return
  if(d>0)adjust(0,0,d/Math.max(1,span()));else adjust(-x,y)
 }
 canvas.onpointerup=e=>{
  if(points.size===1&&points.has(e.pointerId)&&travel<5){
   const b=canvas.getBoundingClientRect()
   pick(draw([e.clientX-b.left,e.clientY-b.top]))
  }
  points.delete(e.pointerId)
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>points.delete(e.pointerId)
 canvas.addEventListener('wheel',e=>{e.preventDefault();adjust(0,0,Math.exp(clamp(e.deltaY*.0015,-.45,.45)))},{passive:false})
 canvas.onkeydown=e=>{
  const cmd={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12],'+':[0,0,.82],'-':[0,0,1.22],Enter:[]}[e.key]
  if(cmd){e.preventDefault();cmd.length?adjust(...cmd):pick(true)}
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();document.dispatchEvent(new Event('kh-lost'))})
 canvas.addEventListener('webglcontextrestored',()=>location.reload())
 draw()
 return {camera:()=>structuredClone(camera),setCamera(c){camera=structuredClone(c);draw()},display(k,on){mode=k;focus=on;draw()},zoom(q){adjust(0,0,q)}}
}
