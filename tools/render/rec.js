/* See a 3D page without a browser: runs the page's own code (stage.html + scene.js + whale.js) in Node with a WebGL that writes its calls down;
   play.py then replays them on Mesa's software OpenGL ES 3 and saves pictures. Same shaders, same model, same light as the site. No lawn blades.
     node tools/render/rec.js park views.json 1600 900 /tmp/a.bin && python3 tools/render/play.py /tmp/a.bin /tmp/a_
   views.json: [{"name":"tail","eye":[92,24,13],"aim":[141,82,17.5],"fov":68,"t":88,"at":3}]   fov: across, degrees. t: 88 day, 155 sunset, 203 night. at: seconds of the tail's swing.
   Needs once: apt-get install libegl1 libgles2 libgl1-mesa-dri libegl-mesa0; pip install PyOpenGL numpy pillow. */
const fs=require('fs'),path=require('path'),zlib=require('zlib');const [,,page,views,W,H,out]=process.argv,C=JSON.parse(fs.readFileSync(__dirname+'/const.json')),R=path.join(__dirname,'../../');
let html='';const ids={};
const fd=fs.openSync(out,'w');let pos=0;const calls=[];const blob=b=>{b=Buffer.from(b.buffer||b,b.byteOffset||0,b.byteLength);fs.writeSync(fd,b);const r={o:pos,n:b.length};pos+=b.length;return r};
let n=0;class O{constructor(k){this.k=k;this.i=++n}}
const pack=a=>a instanceof O?{h:a.i}:ArrayBuffer.isView(a)?{b:blob(a),t:a.constructor.name}:a instanceof ArrayBuffer?{b:blob(new Uint8Array(a)),t:'Uint8Array'}:a&&a.__img?{img:1}:a;
const gl=new Proxy({},{set(t,k,v){t[k]=v;return true},get(_t,k){ if(k in _t)return _t[k];
 if(k in C)return C[k]; if(k==='canvas')return canvas; if(k==='drawingBufferWidth')return +W; if(k==='drawingBufferHeight')return +H;
 return (...a)=>{
  if(/^create/.test(k)){const o=new O(k);calls.push([k,a.map(pack),o.i]);return o}
  if(k==='getUniformLocation'||k==='getAttribLocation'){const o=new O(k);calls.push([k,a.map(pack),o.i]);return o}
  if(k==='getShaderParameter'||k==='getProgramParameter'){calls.push([k,a.map(pack)]);return true}
  if(k==='getParameter')return a[0]===C.MAX_TEXTURE_SIZE?8192:16; if(k==='getError')return 0; if(k==='checkFramebufferStatus')return C.FRAMEBUFFER_COMPLETE; if(k==='isContextLost')return false; if(k==='getExtension')return k==='getExtension'&&/anisotropic/.test(a[0])?null:{}; if(k==='getShaderInfoLog'||k==='getProgramInfoLog')return ''; if(k==='getContextAttributes')return {};
  if(k==='readPixels'){return}
  calls.push([k,a.map(pack)])}}});
const stub=()=>{const f=function(){};return new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return()=>'';if(k==='then')return undefined;if(k===Symbol.iterator)return function*(){};if(k==='textContent'||k==='value'||k==='innerHTML')return t[k]??'';if(k==='length')return 0;return k in t&&k!=='name'&&k!=='prototype'?t[k]:(t[k]=stub())},set(t,k,v){t[k]=v;return true},apply(){return stub()},construct(){return stub()}})};
const canvas=stub();canvas.width=+W;canvas.height=+H;canvas.getContext=()=>gl;canvas.addEventListener=()=>{};
const el={scene:canvas};global.window=globalThis;global.document=new Proxy({},{get(_,k){if(k==='getElementById')return id=>ids[id]!==undefined?{textContent:ids[id],remove(){}}:el[id]||(el[id]=stub());if(k==='documentElement')return{lang:'zh-Hant',style:{setProperty(){}},dataset:{}};if(k==='addEventListener')return()=>{};if(k==='querySelectorAll')return()=>[];if(k==='querySelector')return()=>null;if(k==='hidden')return false;if(k==='readyState')return 'loading';if(k==='currentScript')return{dataset:{}};if(k==='createTreeWalker')return()=>({nextNode(){return null}});return stub()}});
global.matchMedia=()=>({matches:false,addEventListener(){}});Object.defineProperty(global,'navigator',{value:{hardwareConcurrency:8,deviceMemory:8,userAgent:'x',platform:'x',maxTouchPoints:0},configurable:true});
global.location={pathname:'/'+page+'/',search:'',hash:'',href:'https://x/park/',origin:'https://x',reload(){}};global.addEventListener=()=>{};global.removeEventListener=()=>{};global.localStorage={getItem(){return null},setItem(){}};global.sessionStorage=global.localStorage;global.devicePixelRatio=1;global.innerWidth=+W;global.innerHeight=+H;global.ResizeObserver=class{observe(){}};global.MutationObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.cancelAnimationFrame=()=>{};global.Image=class{decode(){return Promise.resolve()}};global.Option=function(){return stub()};global.WebGL2RenderingContext=function(){};global.history={replaceState(){},pushState(){}};global.HTMLElement=class{};global.NodeFilter={SHOW_TEXT:4};global.Node={TEXT_NODE:3};global.Text=class{};global.Element=class{};global.customElements={define(){},get(){}};
const load=f=>require('vm').runInThisContext(fs.readFileSync(R+f,'utf8'),{filename:f});
const AD=page==='worlds/ad';let gg;
if(AD){
  for(const f of ['worlds/ad/places.js','worlds/ad/renderer.js','cars.js','surface.js','camera.js','scene.js','whale.js'])load(f);
  window.parts={};gg=['site','A','B','C','D'].flatMap(k=>{load('worlds/ad/'+k+'.js');return JSON.parse(zlib.gunzipSync(Buffer.from(window.parts[k],'base64')))});
}else{
for(const f of ['cars.js','surface.js','camera.js','scene.js',...(page==='tour'?['arc.js']:[]),'whale.js'])load(f);
html=window.khEdit(fs.readFileSync(R+page+'/stage.html','utf8'),'/'+page+'/');for(const m of html.matchAll(/<script id="(\w+)"[^>]*>([\s\S]*?)<\/script>/g))ids[m[1]]=m[2];
const S=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(s=>s.includes('function makeRenderer('));if(!S.length)throw Error('no renderer');
let js=S[0];const e1=js.match(/start\(\)\.catch\(failed\);|try\{run\(\);\}catch\(e\)\{failed\(e\);\}|run\(\)\.catch\(failed\);/);js=js.replace(e1[0],()=>'globalThis.__make=makeRenderer;');
(0,eval)(js);
}

const V=JSON.parse(fs.readFileSync(views));if(!AD){const mesh=fs.readdirSync(R+'park').find(f=>/^mesh-.*\.bin$/.test(f)),all=JSON.parse(zlib.gunzipSync(fs.readFileSync(R+'park/'+mesh)));gg=Array.isArray(all)?all:all.groups;}
const real=performance.now.bind(performance);
const api={study:{explode:0,light:'day',plan:false,axis:'off',section:0,invert:false,overlay:false,plane:[0,0,0,-1]},config:(0,eval)('typeof places==="undefined"?null:places.A.study')};const render=AD?window.makeRenderer(gg,canvas,api,'A',new Set(),e=>{throw e}):__make(gg);calls.push(['MARK',['setup']]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),norm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
for(const v of V){const f=norm(sub(v.aim,v.eye)),right=norm(cross(f,[0,0,1])),up=norm(cross(right,f)),h=1/Math.tan((v.fov||50)*Math.PI/360);if(v.at!=null)performance.now=()=>v.at*1000;else performance.now=real;render({eye:v.eye,forward:f,right,up,lens:[h,h*W/H],mm:18,scale:1},v.t??88);calls.push(['MARK',[v.name]])}
fs.closeSync(fd);fs.writeFileSync(out+'.json',JSON.stringify({W:+W,H:+H,calls}));console.log('calls',calls.length,'bytes',pos);
