import fs from 'fs';import zlib from 'zlib';
const R='/home/claude/kunhai/worlds/ad/';
for(const k of ['site','A']){
 globalThis.window={parts:{}};
 const src=fs.readFileSync(R+k+'.js','utf8'); console.log(k,src.slice(0,80),src.length);
 const i=src.search(/["'`][A-Za-z0-9+/=]{1000}/),q=src[i],j=src.indexOf(q,i+1);
 const g=JSON.parse(zlib.gunzipSync(Buffer.from(src.slice(i+1,j),'base64')));
 fs.writeFileSync(k+'.json',JSON.stringify(g));
 console.log(Array.isArray(g)?g.length:Object.keys(g));
 for(const x of g.slice(0,90)){const o={};for(const[a,b]of Object.entries(x))o[a]=typeof b==='string'&&b.length>90?'b64:'+b.length:Array.isArray(b)&&b.length>12?'arr'+b.length:b;
  if(x.data){const v=new Float32Array(new Uint8Array(Buffer.from(x.data,'base64')).buffer);let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let n=0;n<v.length;n+=4)for(let c=0;c<3;c++){mn[c]=Math.min(mn[c],v[n+c]);mx[c]=Math.max(mx[c],v[n+c])}o.tri=v.length/12;o.mn=mn.map(z=>+z.toFixed(1));o.mx=mx.map(z=>+z.toFixed(1));o.w=v[3]}
  console.log(JSON.stringify(o).slice(0,330))}
}
