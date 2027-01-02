/* Looking at KŪKŪ without a graphics card, step 1 of 2: runs /kuku.js on a stand-in page and writes down every WebGL call.
   node tools/kuku/replay.cjs kuku.js calls.json 420 715 2 "const k = KUKU.mount(box, {size: 118, sea(){}, whims: () => null}); tickTo(1); snap('rest'); k.play('wave'); tickTo(2); snap('wave')"
   then: python3 tools/kuku/replay.py calls.json out.png 2 picture-of-the-sea.png -      (needs PyOpenGL, numpy, pillow and Mesa's EGL)
   In the script: box, W, H, P(x, y, z) = page place to KŪKŪ place, tickTo(seconds), snap(name), resize(w, h). */
const fs=require('fs');const [,,file,out,W0,H0,D0,script]=process.argv,W=+W0,H=+H0;
const enums={"TEXTURE_2D":3553,"TEXTURE_MAG_FILTER":10240,"TEXTURE_MIN_FILTER":10241,"TRIANGLES":4,"LINK_STATUS":35714,"ONE":1,"REPEAT":10497,"ARRAY_BUFFER":34962,"ELEMENT_ARRAY_BUFFER":34963,"VERTEX_SHADER":35633,"UNSIGNED_BYTE":5121,"DEPTH_TEST":2929,"RGBA":6408,"TEXTURE0":33984,"DEPTH_BUFFER_BIT":256,"FLOAT":5126,"STATIC_DRAW":35044,"BLEND":3042,"POINTS":0,"LINEAR":9729,"CLAMP_TO_EDGE":33071,"LINEAR_MIPMAP_LINEAR":9987,"FRAGMENT_SHADER":35632,"TEXTURE_WRAP_T":10243,"TEXTURE_WRAP_S":10242,"COLOR_BUFFER_BIT":16384,"ONE_MINUS_SRC_ALPHA":771,"DYNAMIC_DRAW":35048,"UNSIGNED_SHORT":5123,"UNPACK_FLIP_Y_WEBGL":37440};const calls=[];let id=0,now=0;const raf=[];let cap=true;
const enc=v=>v==null?null:ArrayBuffer.isView(v)?{b:v.constructor.name,d:Buffer.from(v.buffer,v.byteOffset,v.byteLength).toString('base64')}:typeof v==='object'?(v.glid?{g:v.glid}:v.isCanvas?{c:[v.width,v.height]}:v):v;
const ret={createProgram:1,createShader:1,createBuffer:1,createTexture:1,createVertexArray:1,getUniformLocation:1};
const gl=new Proxy({},{get(_,n){if(n in enums)return enums[n];if(/^[A-Z_0-9]+$/.test(n))throw Error('no constant '+n);return (...a)=>{const r=ret[n]?{glid:++id}:n==='getProgramParameter'?true:n==='getExtension'?null:undefined;calls.push([n,r?r.glid||0:0,a.map(enc)]);return r;};}});
const ctx2=new Proxy({},{get:(t,n)=>n in t?t[n]:n==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):(...a)=>({addColorStop(){}}),set:(t,n,v)=>(t[n]=v,true)});
const el=()=>({isCanvas:true,width:300,height:150,style:{},setAttribute(){},append(){},remove(){},addEventListener(){},getContext:t=>t==='webgl2'?gl:ctx2});
const ros=[];global.window=global;global.document={createElement:el,hidden:false,addEventListener(){},removeEventListener(){}};global.devicePixelRatio=+D0;global.requestAnimationFrame=f=>{raf.push(f);return raf.length+1000*++id};global.cancelAnimationFrame=()=>{raf.length=0};
Object.defineProperty(global,'performance',{value:{now:()=>now},configurable:true});global.ResizeObserver=class{constructor(f){this.f=f;ros.push(f)}observe(){}disconnect(){}};let io;global.IntersectionObserver=class{constructor(f){io=f}observe(){}disconnect(){}};
let seed=3;Math.random=()=>(seed=(seed*16807)%2147483647)/2147483647;
(0,eval)(fs.readFileSync(file,'utf8'));const box={clientWidth:W,clientHeight:H,append(){}};
const P=(x,y,z=0)=>[x-W/2,H/2-y,z];
new Function('KUKU','box','W','H','P','tickTo','snap','resize','io',script)(KUKU,box,W,H,P,s=>{while(now<s*1000){now+=1000/60;const q=raf.splice(0);q.forEach(f=>f(now));}},n=>calls.push(['SNAP',0,[n]]),(w,h)=>{box.clientWidth=w;box.clientHeight=h;ros.forEach(f=>f())},v=>io([{isIntersecting:v}]));
fs.writeFileSync(out,JSON.stringify(calls));console.log(calls.length,'calls',(fs.statSync(out).size/1e6).toFixed(1)+' MB');
