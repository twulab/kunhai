// places of the site's trees: x y z turn size kind -> trees.json
import fs from 'fs';import zlib from 'zlib';
process.chdir('/home/claude/kunhai');
const f=fs.readdirSync('park').find(f=>/^mesh-.*bin$/.test(f));const all=JSON.parse(zlib.gunzipSync(fs.readFileSync('park/'+f)));const g=Array.isArray(all)?all:all.groups;
globalThis.window=globalThis;globalThis.matchMedia=()=>({matches:false,addEventListener(){}});globalThis.addEventListener=()=>{};globalThis.location={pathname:'/',search:''};globalThis.document={documentElement:{lang:'zh-Hant'},readyState:'loading',addEventListener(){},getElementById:()=>null};(0,eval)(fs.readFileSync('whale.js','utf8'));
const out=[];let k=0;
for(const q of g){if(!q.instances)continue;const b=khWhale.bytes(q),v=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),at=khWhale.bytes({data:q.instances}),p=new Float32Array(at.buffer.slice(at.byteOffset,at.byteOffset+at.length));let lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<v.length;i+=4)for(let c=0;c<3;c++){lo[c]=Math.min(lo[c],v[i+c]);hi[c]=Math.max(hi[c],v[i+c]);}
const l=[];for(let i=0;i<p.length;i+=5)if(p[i+4]>.01)l.push([...p.slice(i,i+5)].map(x=>+x.toFixed(3)));out.push({k:k++,lo,hi,tris:b.length/48,at:l});console.log(lo.map(x=>x.toFixed(2)).join(),hi.map(x=>x.toFixed(2)).join(),l.length,l[0]);}
fs.writeFileSync('/home/user/work/b/trees.json',JSON.stringify(out));
