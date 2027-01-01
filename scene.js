/* KUNHAI 3D 場景 / scene. Loaded before stage.js by /park/, /park/lake/site/, /tour/ and /voyage/flight/, which share one renderer.
   khEdit() gets the text of stage.html before it is shown and puts in: this file's shaders, real car shapes (cars.js) in place of the block
   cars, lawn blades, a sharper shadow map, and drawing only what the camera can see. If a page no longer has the text this looks for,
   the page is shown as it is. Building sizes and positions are not touched. Put ?plain=1 in the address to see the page without it. */
(() => {
'use strict';
const text = f => {const s = f.toString(); return s.slice(s.indexOf('/*') + 2, s.lastIndexOf('*/')).trim() + '\n';};
const coarse = matchMedia('(pointer:coarse)').matches, high = !coarse && (navigator.hardwareConcurrency || 4) >= 4 && (navigator.deviceMemory || 8) >= 4;

const VERTEX = text(() => {/*
#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 position;
layout(location=1) in vec3 rgb;
layout(location=2) in vec3 offset;
layout(location=3) in vec2 spinSize;
layout(location=4) in vec3 plateNormal;
layout(location=5) in vec2 mask;      // cars: distance to the edge of a window or lamp, paint or plastic
layout(location=6) in vec4 paint;     // cars: colour, lights on. trees: height of the crown's middle
out vec3 pos, albedo, satinNormal;
out vec3 khCar;
uniform vec3 eye, forward, right, up;
uniform vec2 lens;
uniform mat3 sunlight;
uniform bool shadowPass;
uniform highp int material;
void main(){
  khCar=vec3(mask,paint.x);
  if(material==-2){
    vec2 clip=vec2(gl_VertexID==1 ? 3. : -1.,gl_VertexID==2 ? 3. : -1.);
    albedo=forward+right*(clip.x/lens.x)+up*(clip.y/lens.y);
    pos=satinNormal=vec3(0.);
    gl_Position=vec4(clip,1.,1.);
    return;
  }
  float c=cos(spinSize.x), s=sin(spinSize.x);
  vec3 local=position*spinSize.y;
  if(material==19){                   // lawn blades sink into the ground with distance
    float far=distance(eye.xy,offset.xy)/paint.x;
    local.z*=1.-smoothstep(.55,1.,far);
    khCar=vec3(position.z/.11,far,0.);
  }
  pos=offset+vec3(mat2(c,s,-s,c)*local.xy,local.z);
  satinNormal=vec3(mat2(c,s,-s,c)*plateNormal.xy,plateNormal.z);
  if(material==2&&spinSize!=vec2(0.,1.))satinNormal=(pos-offset)/spinSize.y-vec3(0.,0.,paint.x);
  if(material==18)khCar.z=dot(floor(paint.rgb*vec3(31.,63.,31.)+.5),vec3(2048.,32.,1.))+paint.a*65536.;
  if(material==20){khCar=vec3(paint.xy,0.);satinNormal=vec3(position.xy,0.);}
  albedo=rgb;
  if(shadowPass) {
    gl_Position=vec4(sunlight*(pos-vec3(0.,0.,4.)),1.);
  } else {
    vec3 d=pos-eye;
    float z=dot(d,forward);
    // Perspective frustum, near 0.148 and far 1800 metres.
    gl_Position=vec4(lens*vec2(dot(d,right),dot(d,up)),1.000164*z-.295,z);
  }
}
*/});

// Which ground a visitor sees from above, and its height: blades only grow where the lawn is really open.
const GROUND = text(() => {/*
#version 300 es
precision highp float;
precision highp int;
in vec3 pos, albedo;
uniform int material;
out vec4 fragColor;
void main(){
  float h=clamp((pos.z+2.)/8.,0.,1.)*65535.;
  fragColor=vec4(material==0?1.:0.,floor(h/256.)/255.,mod(h,256.)/255.,1.);
}
*/});

const ATLAS = text(() => {/*
#version 300 es
precision highp float;
precision highp int;
in vec3 pos, albedo;
uniform int material;
out vec4 fragColor;
void main(){
  float guideFlag=material==3 ? 1. : albedo.r*.77;
  fragColor=vec4(guideFlag,albedo.g,clamp(pos.z/32.,0.,1.),material==1 ? 1. : 0.);
}
*/});

const SURFACE = window.khSurface || '';   // surface.js

/* ---- what goes into the page's renderer ---- */
// Shared by both renderers: buffers, cars with their shade, lawn.
const TOOLS = text(() => {/*
const decode=str=>{
      if(Uint8Array.fromBase64)return Uint8Array.fromBase64(str);
      const data=atob(str),raw=new Uint8Array(data.length);
      for(let i=0;i<data.length;i++)raw[i]=data.charCodeAt(i);
      return raw;
    };
    const put=raw=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,raw,gl.STATIC_DRAW);bytes+=raw.byteLength;return b;};
    const shape=b=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);attrib(0,3,gl.FLOAT,false,16,0);attrib(1,3,gl.UNSIGNED_BYTE,true,16,12);};
    // Triangles that meet share their corners: the card works out each corner once, and the model takes less memory.
    const weld=(raw,extra)=>{
      const words=r=>new Uint32Array(r.buffer,r.byteOffset,r.byteLength>>2),n=raw.byteLength/16;
      if(raw.byteOffset&3)raw=raw.slice();
      const a=words(raw),x=extra?words(extra):null,w=x?x.length/n:0,ix=new Uint32Array(n);let size=64,k=0;while(size<n*1.5)size*=2;
      const seen=new Uint32Array(size);
      for(let i=0;i<n;i++){
        const p=i*4;let h=Math.imul(a[p],0x9E3779B1)^Math.imul(a[p+1],0x85EBCA77)^Math.imul(a[p+2],0xC2B2AE3D)^Math.imul(a[p+3],0x27D4EB2F);
        h=Math.imul(h^h>>>15,0x2C1B3C6D);h=(h^h>>>13)&size-1;
        for(;;h=h+1&size-1){
          const s=seen[h];
          if(!s){seen[h]=k+1;for(let j=0;j<4;j++)a[k*4+j]=a[p+j];for(let j=0;j<w;j++)x[k*w+j]=x[i*w+j];ix[i]=k++;break;}
          const q=(s-1)*4;
          if(a[q]!==a[p]||a[q+1]!==a[p+1]||a[q+2]!==a[p+2]||a[q+3]!==a[p+3])continue;
          let same=true;for(let j=0;j<w&&same;j++)same=x[(s-1)*w+j]===x[i*w+j];
          if(same){ix[i]=s-1;break;}
        }
      }
      const list=k<65536?new Uint16Array(ix):ix,index=gl.createBuffer();
      gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,list,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bytes+=list.byteLength;
      return {raw:a.subarray(0,k*4),extra:x&&x.subarray(0,k*w),index,type:k<65536?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT};
    };
    const link=(vao,q)=>{gl.bindVertexArray(vao);if(q){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q.index);vao.type=q.type;}return vao;};
    const tri=(vao,count,copies)=>vao.type?gl.drawElementsInstanced(gl.TRIANGLES,count,vao.type,0,copies):gl.drawArraysInstanced(gl.TRIANGLES,0,count,copies);
    const seat=(b,first=0)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);attrib(2,3,gl.FLOAT,false,20,20*first,1);attrib(3,2,gl.FLOAT,false,20,20*first+12,1);};
*/});
const FLEET = text(() => {/*
const clearFirst=()=>{const i=meshes.findIndex(m=>m.kind===5||m.kind===6||m.kind===16);return i<0?meshes.length:i;};
    for(const c of kh.fleet()){
      // one car (or the sheet of shade under all of them): near, middle and far shape
      const bind=(d,x,q)=>{
        const vao=link(gl.createVertexArray(),q);shape(d);
        if(x){gl.bindBuffer(gl.ARRAY_BUFFER,x);attrib(4,3,gl.FLOAT,false,20,0);attrib(5,2,gl.FLOAT,false,20,12);}
        return vao;
      };
      c.shapes.forEach(q=>{if(q.d)return;q.n=q.data.length/16;q.w=weld(q.data,q.extra);q.d=put(q.w.raw);if(q.extra)q.x=put(q.w.extra);});
      const seats=put(c.seats),levels=c.shapes.map(q=>{
        const vao=bind(q.d,q.x,q.w);gl.bindBuffer(gl.ARRAY_BUFFER,seats);
        attrib(2,3,gl.FLOAT,false,36,0,1);attrib(3,2,gl.FLOAT,false,36,12,1);attrib(6,4,gl.FLOAT,false,36,20,1);
        return [vao,q.n];
      });
      gl.bindVertexArray(null);
      const copies=c.seats.length/9,[vao,count]=levels.at(-1);triangles+=copies*count/3;
      meshes.splice(clearFirst(),0,{vao,count,far:count,copies,levels,at:c.at,rows:true,zone:'A',layer:7,kind:c.kind});
    }
    // which of a car's shapes to draw, or none when it is out of the picture
    const carFor=(m,eye)=>{const d=Math.hypot(eye[0]-m.at[0],eye[1]-m.at[1],eye[2]-1);return d>650?null:m.levels[d<kh.near[0]?0:d<kh.near[1]?1:2];};
*/});
const GROW = text(() => {/*
// Lawn blades: look straight down once, keep the places where the lawn itself is on top.
    function grow(size){
      const T=gl.TEXTURE_2D,tex=gl.createTexture(),f=gl.createFramebuffer(),z=gl.createRenderbuffer(),px=new Uint8Array(size*size*4);
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(T,tex);gl.texStorage2D(T,1,gl.RGBA8,size,size);
      gl.bindRenderbuffer(gl.RENDERBUFFER,z);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
      gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T,tex,0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);
      gl.viewport(0,0,size,size);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.useProgram(ground.prog);gl.uniform1i(ground.shadowPass,1);if(ground.lightCenter)gl.uniform3fv(ground.lightCenter,[0,0,4]);
      gl.uniformMatrix3fv(ground.sunlight,false,[1/192,0,0,0,1/192,0,0,0,-1/40]);draw(ground);
      gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,px);
      gl.deleteFramebuffer(f);gl.deleteRenderbuffer(z);gl.deleteTexture(tex);gl.activeTexture(gl.TEXTURE1);
      const lawn=kh.lawn(px,size);if(!lawn)return;
      const count=lawn.data.length/16,w=weld(lawn.data),vertices=put(w.raw),buffer=put(lawn.seats);
      for(const tile of lawn.tiles){const own=link(gl.createVertexArray(),w);shape(vertices);seat(buffer,tile[0]);tile[4]=own;}
      gl.bindVertexArray(null);
      meshes.splice(clearFirst(),0,{vao:lawn.tiles[0][4],count,far:count,copies:0,tiles:lawn.tiles,blades:true,reach:lawn.reach,crown:lawn.reach,kind:19,instanced:true});
    }
*/});
// Meshes: trees sorted so that distant ones skip their twigs, culling data for pages that had none, cars and their contact shade.
const MESHES = text(() => {/*
groups.sort((a,b)=>Number(["glass","pv"].includes(a.kind))-Number(["glass","pv"].includes(b.kind)));
    const kh=window.khScene,ground=program("ground");
@TOOLS@
    const meshes=groups.filter(g=>g.data&&g.instances!=="").map(g=>{
      let raw=decode(g.data),far=0;
      if(raw.length%48)throw Error("Invalid triangle count");
      if(!g.instances)raw=kh.clear(raw,g.kind);
      else if(g.kind==="tree")[raw,far]=kh.twigs(raw);
      const box=kh.extent(raw),count=raw.length/16,w=g.kind==="fin"?null:weld(raw),vao=gl.createVertexArray();
      link(vao,w);const vertices=put(w?w.raw:raw);
      shape(vertices);if(!w)finNormals(raw);
      let copies=1,buffer=null,tiles=null;
      if(g.instances){
        let seeds=decode(g.instances);
        if(seeds.length%20)throw Error("Incomplete geometry");
        [seeds,tiles]=g.tiles?[seeds,g.tiles]:kh.tiles(seeds,32);
        copies=seeds.length/20;buffer=put(seeds);seat(buffer);
        for(const tile of tiles){
          const own=link(gl.createVertexArray(),w);
          shape(vertices);seat(buffer,tile[0]);tile[4]=own;
        }
      }
      triangles+=copies*count/3;
      gl.bindVertexArray(null);
      const small=g.small??box.top<1.5;
      return {vao,count,far:far||count,copies,tiles,small,reach:g.tiles?(small?116:246):(small?190:900),crown:g.kind==="tree"&&g.instances&&!small?box.top*.62:0,
        location:g.instances?null:g.center||box.middle,span:g.radius||box.radius,concept:!!g.concept,restore:!!g.restore,delta:g.delta,kind:kinds.indexOf(g.kind),instanced:!!g.instances};
    });
    if(!triangles)throw Error("No geometry");
@FLEET@
*/});

const DRAW = text(() => {/*
let view,submitted=0;
    function kept(p,c,r){
      if(p!==lit)return true;
      const d=sub(c,view.eye),ahead=dot(d,view.forward);
      if(ahead < -r)return false;
      return Math.abs(dot(d,view.right))*view.lens[0]<ahead+r*Math.hypot(1,view.lens[0]) &&
        Math.abs(dot(d,view.up))*view.lens[1]<ahead+r*Math.hypot(1,view.lens[1]);
    }
    function draw(p){
      let skyPending=p===lit;
      for(const m of meshes){
        if((m.concept&&api.concepts===false)||(m.restore&&api.concepts))continue;
        if(m.location&&!m.delta&&!kept(p,m.location,m.span))continue;
        if(p!==lit&&(m.kind===13||m.kind===14||m.kind>18))continue;
        if(p===depth && (m.kind===1||m.kind===5))continue;
        if((p===atlas||p===ground) && m.kind===5)continue;
        if(p===ground && (m.kind===2||m.kind===18))continue;
        if(skyPending && (m.kind===5||m.kind===6)){horizon();skyPending=false;}
        if(p===lit)hue.turn(m.kind);else if(p!==depth)gl.uniform1i(p.material,m.kind);
        const blend=m.kind===5||m.kind===20||(p===lit&&m.kind===6);
        if(blend){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}
        gl.bindVertexArray(m.vao);
        if(m.rows){
          let n=m.count,v=m.vao;
          if(p===lit&&m.at){const q=kept(p,m.at.slice(0,3),m.at[3])&&carFor(m,view.eye);if(!q){if(blend){gl.depthMask(true);gl.disable(gl.BLEND);}continue;}[v,n]=q;gl.bindVertexArray(v);}
          tri(v,n,m.copies);submitted+=n*m.copies/3;
        }else if(m.instanced){
          gl.vertexAttrib4f(6,m.crown,0,0,0);
          if(p!==lit)tri(m.vao,m.count,m.copies);
          else for(const [first,n,x,y,tile] of m.tiles){
            if(!kept(p,[x,y,m.blades?0:4],m.blades?7:45))continue;
            const away=Math.hypot(view.eye[0]-x,view.eye[1]-y),high=m.blades?view.eye[2]:0;
            if(Math.hypot(away,high)>(m.blades?m.reach+6:m.reach+view.eye[2]*1.1))continue;
            const count=away+view.eye[2]>95?m.far:m.count;
            gl.bindVertexArray(tile);
            tri(tile,count,n);
            submitted+=count*n/3;
          }
        }else{
          const f=m.delta?api.pvPosition||0:0,d=m.delta||[0,0,0];
          gl.vertexAttrib3f(2,f*d[0],f*d[1],f*d[2]);
          gl.vertexAttrib2f(3,0,1);gl.vertexAttrib4f(6,0,0,0,0);
          tri(m.vao,m.count,1);submitted+=m.count/3;
        }
        if(blend){gl.depthMask(true);gl.disable(gl.BLEND);}
      }
      if(skyPending)horizon();
      hue.back();gl.bindVertexArray(null);
    }
@GROW@
*/});

/* ---- data for it ---- */
// Where the block cars stood (site metres, heading in degrees) and what stands there now. lights: cars on the road
const SPOTS = [
  ['suv', -34, 137.56, -9.63, [214, 214, 210], 1], ['sedan', 8, 135.4, -9.63, [44, 49, 56], 1], ['hatch', 28, 136.27, 170.37, [140, 145, 150], 1], ['sedan', 87, 130.01, 170.37, [104, 16, 20], 1],
  ['suv', 124, 115.59, -9.63, [32, 50, 78], 1], ['sedan', 170, 116.42, 170.37, [212, 212, 208], 1], ['bus', 70, 119.91, -9.63, [214, 215, 211], 1],
  ['suv', 60.72, 110.05, 80.37, [216, 216, 212], 0], ['hatch', 65.63, 109.22, 80.37, [112, 16, 18], 0], ['sedan', 72.99, 107.97, 80.37, [70, 84, 98], 0], ['suv', 75.45, 107.56, 80.37, [150, 154, 158], 0],
  ['sedan', 82.81, 106.3, 80.37, [216, 216, 212], 0], ['hatch', 92.63, 104.63, 80.37, [38, 62, 88], 0]];
const f32 = raw => new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
const KH = {high, near: high ? [20, 58] : [0, 26],
  beat: high ? 12 : 30, top: 1920, late: 0,
  wide() {const c = document.querySelector('#scene'), px = (c?.clientWidth || 0) * (window.devicePixelRatio || 1); return Math.min(KH.top, high && px > 1400 ? 1920 : high && px > 1100 ? 1600 : 1280);},
  slow(ms) {KH.late = Math.max(0, KH.late + (ms > 46 ? 1 : -2)); if (KH.late < 30 || KH.top <= 960) return false; KH.late = 0; KH.top = {1920: 1600, 1600: 1280, 1280: 960}[KH.wide()] || 960; return true;},
  // Take the block cars out of the wall, steel, tyre and lamp meshes.
  clear(raw, kind) {
    if (!/^(wall|steel|curb|mark|glass|lamp|stone|paint|metal)$/.test(kind)) return raw;
    const f = f32(raw), out = new Uint8Array(raw.length); let n = 0, hit = 0;
    const boxes = SPOTS.map(([t, x, y, a]) => ({x, y, c: Math.cos(a * Math.PI / 180), s: Math.sin(a * Math.PI / 180), l: t === 'bus' ? 4.02 : 2.36, w: t === 'bus' ? 1.3 : 1.04}));
    for (let i = 0; i < f.length; i += 12) {
      const x = (f[i] + f[i + 4] + f[i + 8]) / 3, y = (f[i + 1] + f[i + 5] + f[i + 9]) / 3, z = (f[i + 2] + f[i + 6] + f[i + 10]) / 3;
      if (y > 100 && y < 141 && z > (/mark|paint/.test(kind) ? .2 : .118) && z < 3.1) {
        const b = boxes.find(b => Math.abs((x - b.x) * b.c + (y - b.y) * b.s) < b.l && Math.abs((y - b.y) * b.c - (x - b.x) * b.s) < b.w);
        if (b) {b.hit = 1; hit++; continue;}
      }
      out.set(raw.subarray(i * 4, i * 4 + 48), n); n += 48;
    }
    if (hit) KH.found = (KH.found || 0) + hit;
    return hit ? out.slice(0, n) : raw;
  },
  // One small program per family of materials, so that a wall never works through the sums for water, leaves or car paint.
  // The page keeps setting its light and camera on `lit`; turn() hands them on to the program that draws next.
  suit(gl, vertex, text, names, sets) {
    const last = {}, real = {}; let ver = 0, now;
    const make = (kinds, most) => {
      const has = n => most ? !kinds.includes(n) : kinds.includes(n), sh = gl.createShader(gl.FRAGMENT_SHADER), prog = gl.createProgram();
      gl.shaderSource(sh, text.replace(/\bmaterial==(-?\d+)\b/g, (m, n) => has(+n) ? kinds.length === 1 && !most ? 'true' : m : 'false').replace(/material>=10 *&& *material<=12/g, m => has(10) || has(11) || has(12) ? m : 'false'));
      gl.compileShader(sh); gl.attachShader(prog, vertex); gl.attachShader(prog, sh); gl.linkProgram(prog);
      return {prog, sh, seen: {}};
    };
    const lit = make(sets.flat(), true), all = sets.map(k => make(k)), which = {};
    for (const p of [lit, ...all]) {
      if (!gl.getProgramParameter(p.prog, gl.LINK_STATUS)) throw Error('surface ' + gl.getShaderInfoLog(p.sh) + gl.getProgramInfoLog(p.prog));
      for (const k of names) p[k] = gl.getUniformLocation(p.prog, k);
    }
    for (const k of names) if (k !== 'material') {lit[k] ??= {off: true}; lit[k].kh = k;}
    sets.forEach((k, i) => k.forEach(n => which[n] = all[i]));
    for (const n of ['uniform1i', 'uniform1f', 'uniform2fv', 'uniform3fv', 'uniform3f', 'uniform4f', 'uniform4fv', 'uniformMatrix3fv']) {
      real[n] = gl[n].bind(gl);
      gl[n] = (at, ...a) => {if (at && at.kh) {last[at.kh] = [n, a.map(v => v.slice ? v.slice() : v), ++ver]; if (at.off) return;} real[n](at, ...a);};
    }
    now = lit;
    return {lit,
      turn(kind) {
        const p = which[kind] || lit;
        if (p !== now) gl.useProgram((now = p).prog);
        if (p !== lit) for (const k in last) {const [n, a, v] = last[k]; if (p.seen[k] !== v) {p.seen[k] = v; if (p[k]) real[n](p[k], ...a);}}
        if (p.material) real.uniform1i(p.material, kind);
      },
      back() {if (now !== lit) gl.useProgram((now = lit).prog);}};
  },
  // Leaves, then trunk, then twigs. The second number is how many vertices a distant tree needs.
  twigs(raw) {
    const f = f32(raw), part = [[], [], []];
    for (let i = 0; i < raw.length; i += 48) {
      const leaf = raw[i + 13] > raw[i + 12] * .96, z = Math.min(f[i / 4 + 2], f[i / 4 + 6], f[i / 4 + 10]);
      part[leaf ? 0 : z < 2.3 ? 1 : 2].push(i);
    }
    const out = new Uint8Array(raw.length); let n = 0;
    for (const p of part) for (const i of p) {out.set(raw.subarray(i, i + 48), n); n += 48;}
    return [out, (part[0].length + part[1].length) * 3];
  },
  crown(str) {const top = KH.extent(Uint8Array.from(atob(str), c => c.charCodeAt(0))).top; return top < 1.5 ? 0 : top * .62;},
  extent(raw) {
    const f = f32(raw), a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (let i = 0; i < f.length; i += 4) for (let k = 0; k < 3; k++) {const v = f[i + k]; if (v < a[k]) a[k] = v; if (v > b[k]) b[k] = v;}
    return {middle: a.map((v, k) => (v + b[k]) / 2), radius: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2, top: b[2]};
  },
  tiles(raw, cell) {
    const f = f32(raw.slice()), m = new Map();
    for (let i = 0; i < f.length; i += 5) {const k = Math.floor(f[i] / cell) + ',' + Math.floor(f[i + 1] / cell); if (!m.has(k)) m.set(k, []); m.get(k).push(i);}
    const out = new Float32Array(f.length), tiles = []; let n = 0;
    for (const list of m.values()) {
      let x = 0, y = 0; const first = n / 5;
      for (const i of list) {out.set(f.subarray(i, i + 5), n); n += 5; x += f[i]; y += f[i + 1];}
      tiles.push([first, list.length, x / list.length, y / list.length]);
    }
    return [new Uint8Array(out.buffer), tiles];
  },
  fleet() {
    if (!KH.found || !window.khCars) return [];           // no block cars on this page: add none
    const sets = [0, 1, 2].map(l => high || l ? window.khCars(l) : null), rad = Math.PI / 180, types = sets[2];
    const out = SPOTS.map(([t, x, y, a, c, on]) => ({kind: 18, at: [x, y, 1, t === 'bus' ? 4.6 : 2.9], shapes: sets.map(s => (s || sets[1])[t]),
      seats: new Float32Array([x, y, .12, a * rad, 1, ...c.map(v => v / 255), on])}));
    const quad = new Uint8Array(96), q = new Float32Array(quad.buffer);
    [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(([x, y], i) => q.set([x * 5, y * 2.4, 0], i * 4));
    out.push({kind: 20, shapes: [{data: quad}], seats: new Float32Array(SPOTS.flatMap(([t, x, y, a]) => [x, y, .134, a * rad, 1, ...types[t].half, 0, 0]))});
    return out;
  },
  lawn(px, size) {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const gap = high ? .5 : .85, reach = high ? 26 : 11, at = (x, y) => (Math.floor((y / 384 + .5) * size) * size + Math.floor((x / 384 + .5) * size)) * 4, seats = [];
    for (let y = -188; y < 188; y += gap) for (let x = -188; x < 188; x += gap) {
      const u = x + rnd() * gap, v = y + rnd() * gap, i = at(u, v), a = rnd(), s = rnd();
      if (px[i] < 128) continue;
      const z = (px[i + 1] * 256 + px[i + 2]) / 65535 * 8 - 2;
      if (z < -.075 || z > 1.4) continue;
      seats.push(u, v, z - .012, a * 6.283, .72 + .5 * s);
    }
    if (seats.length < 50) return null;
    const [raw, tiles] = KH.tiles(new Uint8Array(new Float32Array(seats).buffer), 8);
    const n = high ? 46 : 64, data = new Uint8Array(n * 48), f = new Float32Array(data.buffer);
    for (let b = 0; b < n; b++) {
      const x = (rnd() - .5) * gap * 1.5, y = (rnd() - .5) * gap * 1.5, a = rnd() * 6.283, w = (high ? .008 : .013) * (.7 + .6 * rnd()), h = .05 + .06 * rnd(), l = .055 * rnd(), c = Math.cos(a), s = Math.sin(a), d = rnd() * 6.283;
      [[x - c * w, y - s * w, 0], [x + c * w, y + s * w, 0], [x + Math.cos(d) * l, y + Math.sin(d) * l, h]].forEach((p, k) => {f.set(p, b * 12 + k * 4); data.set([96 + rnd() * 10, 111 + rnd() * 10, 60], b * 48 + k * 16 + 12);});
    }
    return {data, seats: raw, tiles, reach};
  }
};
window.khScene = KH;

window.khEdit = (html, path) => {
  const off = new URLSearchParams(location.search).has('plain');
  if (!off && /^\/worlds\/ad\/(index\.html)?$/.test(path)) return html.replace('<script src="renderer.js" defer></' + 'script>', m => '<script src="/cars.js" defer></' + 'script><script src="/surface.js" defer></' + 'script><script src="/camera.js" defer></' + 'script>' + m + '<script src="/scene.js" defer></' + 'script>');
  if (off || !/^\/(park|park\/lake\/site|tour|voyage\/flight)\/(index\.html)?$/.test(path)) return html;
  if (!SURFACE) return html;
  const page = html; let lost = '';
  const put = (from, to, upto) => {
    const i = html.indexOf(from), j = upto ? html.indexOf(upto, i) : i + from.length;
    if (i < 0 || j < 0) {lost = lost || from; return;}
    html = html.slice(0, i) + to + html.slice(j);
  };
  const draw = DRAW.replace('@GROW@', () => GROW);
  const flags = '#define HIGH ' + +high + '\n#define GOLD ' + +/lake/.test(path) + '\n';
  const shader = (id, type, body) => {const i = html.indexOf('<script id="' + id + '"'), a = html.indexOf('>', i) + 1, b = html.indexOf('</' + 'script>', a); if (i < 0) {lost = id; return;} html = html.slice(0, a) + body + html.slice(b);};
  shader('vertex', 'x-vertex', VERTEX); shader('atlas', 'x-fragment', ATLAS); shader('surface', 'x-fragment', SURFACE.replace('\n', '\n' + flags));
  put('<script id="surface"', '<script id="ground" type="x-shader/x-fragment">' + GROUND + '</' + 'script>\n<script id="surface"');
  if (!html.includes('"siteMap","khPhase"]')) put('"siteMap"]', '"siteMap","khPhase"]');
  put('groups.sort((a,b)=>', MESHES.replace('@TOOLS@', () => TOOLS).replace('@FLEET@', () => FLEET), 'if(!triangles)throw Error("No geometry");');
  put('if(!triangles)throw Error("No geometry");', '');
  if (html.includes('let view,submitted=0;')) put('let view,submitted=0;', draw, 'const size=2048;'); else put('function draw(p){', draw, 'const size=2048;');
  put('const size=2048;', 'const size=' + (high ? 'gl.getParameter(gl.MAX_TEXTURE_SIZE)>=8192?4096:2048' : '2048') + ';');
  put('draw(atlas);', 'draw(atlas);\n    grow(1536);gl.bindFramebuffer(gl.FRAMEBUFFER,topFB);');
  put('const lit=program("surface"), ', 'const hue=window.khScene.suit(gl,vertex,$("surface").textContent,' + (/for\(const key of (\["shadowPass"[^\]]*\])/.exec(html) || [])[1] + ',[[-2],[1],[2,19],[18,20],[0,3,10,11,12]]),lit=hue.lit, ');
  put('gl.uniform1i(lit.material,-2);', 'hue.turn(-2);');
  put('return (cam,t)=>{', 'return (cam,t)=>{\n      view=cam;submitted=0;');
  // films that run in the page: full HD on a big screen, every frame the machine can give, and a step down when it cannot keep up
  if (/tour|flight/.test(path)) {
    put('(mobile?960:1280)', '(mobile?960:window.khScene.wide())');
    put('if(canvas.width!==w ||', '$("auto").textContent=$("auto").textContent.replace("720p",w*9/16+"p");\n      if(canvas.width!==w ||');
    put(html.includes('if(elapsed>=39){') ? 'if(elapsed>=39){' : 'if(elapsed>=30){', 'if(elapsed>=window.khScene.beat){\n        if(window.khScene.slow(elapsed))size();');
  }
  if (/park/.test(path) && high) put('1750000', '2100000');
  put('</head>', '<script src="/cars.js"></' + 'script><script src="/scene.js"></' + 'script></head>');
  if (lost) {console.warn('scene.js: this page has changed, shown without the new scene. Missing:', lost); return page;}
  return window.khMoves ? window.khMoves(html, path) : html;   // camera.js, when the page loads it
};

/* ---- /worlds/ad/ has the same renderer in renderer.js, with layers, section planes and its own light settings ---- */
function worlds() {
  const P = shaderSource, slice = (a, b) => {const i = SURFACE.indexOf(a), j = SURFACE.indexOf(b, i); if (i < 0 || j < 0) throw Error(a); return SURFACE.slice(i, j);};
  const swap = (s, a, b, upto) => {const i = s.indexOf(a), j = upto ? s.indexOf(upto, i) : i + a.length; if (i < 0 || j < 0) throw Error(a); return s.slice(0, i) + b + s.slice(j);};
  let s = P.surface, v = P.vertex, f = makeRenderer.toString();
  s = swap(s, 'in vec3 pos, albedo, sunPos;', '#define HIGH ' + +high + '\n#define GOLD 0\n#define khPhase vec4(mood.y,0.,mood.z,mood.w)\nin vec3 pos, albedo, khCar;\nuniform mat3 sunlight;\nuniform vec3 lightCenter;\n#define sunPos (sunlight*(pos-lightCenter))');
  s = swap(s, 'float lightAt(', slice('// value noise and its slope', 'void main(){').replace('.00016+.00035*(1.-ndl)', '.000023+.000133*(1.-ndl)'), 'uniform vec4 slicePlane;');
  s = swap(s, 'vec3 clearSky=skyRadiance(direction);', 'vec3 clearSky=skyView(direction);\n    clearSky+=mix(vec3(6.,5.1,3.8),vec3(5.72,2.1,.52),khPhase.x)*smoothstep(.999929,.999969,dot(direction,sun))*khSolar();\n    ', 'fragColor=vec4(tone(clearSky),1.);');
  s = swap(s, 'if(planeDist>0.)discard;', 'if(planeDist>0.)discard;\n' + slice('  if(material==20){', '  vec3 dp=eye-pos;'));
  s = swap(s, '  if(material==8 && dot(', slice('  if((material==8||material==18)', '  float wide='), '  float wide=');
  s = swap(s, 'float gloss=.016, power=28., alpha=1., wet=0., leaf=0.;', slice('float gloss=.016', '  float exposure='));
  s = swap(s, '  if(material==0){', slice('  if(material==0){\n    vec2 p=mat2(.883', '  }else if(material==4){'), '  }else if(material==4){');
  s = swap(s, 'alpha=clamp(.32', 'vec3 w=slope(vec2(pos.x+pos.y*.7,pos.z)*.62);n=normalize(n+.018*vec3(w.y,w.y*.7,w.z));\n    alpha=clamp(.32');
  s = swap(s, 'gloss=.31; power=41.;\n  }', 'gloss=.31; power=41.;\n' + slice('  }else if(material==18){', '\n\n  // Local context') + '\n  if(material==0&&pos.z<-.08)khFarm(pos.xy,wide,base,gloss,power);');
  s = swap(s, 'if(material==2||material==12)ndl=mix(ndl,.21+.79*ndl,leaf);', 'if(material==2||material==12)ndl=mix(ndl,.16+.84*ndl,leaf)*mix(1.,hollow,leaf);\n  if(material==19)ndl=.25+.75*ndl;');
  s = swap(s, '(.68+.32*max(0.,n.z))*localShade;', '(.60+.40*max(0.,n.z))*localShade*hollow+vec3(.150,.135,.085)*(.5-.5*n.z)*localShade*hollow;');
  s = swap(s, 'if(material==15)color+=vec3(.268,.227,.17);', 'if(material==15)color+=vec3(.120,.104,.082);');
  s = swap(s, 'float fresnel=pow(1.-clamp(dot(n,v),0.,1.),4.);', 'float fresnel=pow(1.-clamp(dot(n,v),0.,1.),material==1||material==18?5.:4.);');
  s = swap(s, 'env=pondReflection(ray,env,wide);\n      weight=.102;', 'ray.z=max(ray.z,.02);env=pondReflection(ray,env,wide);\n      weight=.024;');
  s = swap(s, 'weight=.31;\n      env*=vec3(.79,.93,.98);', 'weight=.20;\n      env=mix(env,around(ray),.9)*vec3(.84,.94,.98);');
  s = swap(s, 'env*=mix(mix(vec3(1.),vec3(.91,.57,.48),mood.y),vec3(.063,.117,.215),mood.z);', '');
  s = swap(s, 'color=mix(color,env*(.61+.39*exposure)*localShade,weight+(.76-weight)*fresnel);', slice('color=mix(color,env*(material==1', '\n'));
  s = swap(s, 'color+=gloss*key*exposure*pow(max(0.,dot(n,h)),power);', slice('color+=gloss*key*exposure', '\n\n  if(khPhase.w>0.){'));
  s = swap(s, 'float haze=.164*(1.-exp(-max(0.,dist-44.)*.0021))', 'float haze=.125*(1.-exp(-max(0.,dist-60.)*.0019))');
  s = swap(s, 'color=mix(color,mix(mix(vec3(1.20,1.37,1.46)', 'color=mix(color,khSkyline(-v),clamp(haze,0.,1.));', '\n  float edge=');
  v = swap(v, 'out vec3 satinNormal;', 'layout(location=5) in vec2 mask;\nlayout(location=6) in vec4 paint;\nout vec3 satinNormal, khCar;\nvec3 sunPos;');
  v = swap(v, 'void main(){', 'void main(){\n  khCar=vec3(mask,paint.x);');
  v = swap(v, 'out vec3 pos, albedo, sunPos;', 'out vec3 pos, albedo;');
  const body = VERTEX.slice(VERTEX.indexOf('  vec3 local='), VERTEX.indexOf('  satinNormal=vec3(mat2'));
  v = swap(v, '  pos=offset+vec3(mat2(c,s,-s,c)*position.xy,position.z)*spinSize.y;', body);
  v = swap(v, '  albedo=rgb;\n  sunPos', VERTEX.slice(VERTEX.indexOf('  if(material==2&&spinSize'), VERTEX.indexOf('  albedo=rgb;')) + '  albedo=rgb;\n  sunPos');
  f = swap(f, 'atlas=program("atlas");', 'atlas=program("atlas"),ground=program("ground"),kh=window.khScene;\n' + TOOLS.replace('const decode', 'const decodeAll'));
  f = swap(f, 'return {vao,count,copies,stream,', 'return {crown:g.kind==="tree"&&g.instances?kh.crown(g.data):0,vao,count,copies,stream,');
  f = swap(f, 'if(!triangles)throw Error("No geometry");', 'if(!triangles)throw Error("No geometry");\n' + FLEET + GROW);
  f = swap(f, 'if(elevation && (m.zone', 'if(m.kind>18&&p!==lit||m.kind===19&&(!cam||cam.ortho)||p===ground&&(m.kind===2||m.kind===18||m.kind===5))continue;\n        if(elevation && (m.zone');
  f = f.split('(m.kind===5||m.kind===16||m.kind===6)){gl.enable').join('(m.kind===5||m.kind===16||m.kind===6||m.kind===20)){gl.enable').split('(m.kind===5||m.kind===16||m.kind===6)){gl.depthMask(true)').join('(m.kind===5||m.kind===16||m.kind===6||m.kind===20)){gl.depthMask(true)');
  f = swap(f, 'const instances=m.instanced?', 'const instances=m.rows?m.copies:m.blades?1:m.instanced?');
  f = swap(f, 'const st=api.study,active=m.zone===zone;', 'const st=api.study,active=m.zone===zone;gl.vertexAttrib4f(6,m.crown||0,0,0,0);');
  f = swap(f, 'if(m.instanced)gl.drawArraysInstanced(gl.TRIANGLES,0,m.count,instances);', 'if(m.rows){const q=p===lit&&m.at?inFrame(m.at[0]-cam.eye[0],m.at[1]-cam.eye[1],1-cam.eye[2],m.at[3],cam)&&carFor(m,cam.eye):[m.vao,m.count];if(q){gl.bindVertexArray(q[0]);tri(q[0],q[1],m.copies);}}\n        else if(m.blades){for(const [,n,x,y,tile] of m.tiles){\n          const a=x-cam.eye[0],b=y-cam.eye[1];if(Math.hypot(a,b,cam.eye[2])>m.reach+6||!inFrame(a,b,-cam.eye[2],7,cam))continue;\n          gl.bindVertexArray(tile);tri(tile,m.count,n);rendered+=m.count*n/3;\n        }}\n        else if(m.instanced)tri(m.vao,m.count,instances);');
  f = swap(f, 'gl.drawArrays(gl.TRIANGLES,0,m.count);', 'tri(m.vao,m.count,1);');
  f = swap(f, 'const count=upload(g.data,16,g.kind==="fin");', 'let count,w=null;if(g.kind==="fin")count=upload(g.data,16,true);else{const raw=decodeAll(g.data);count=raw.length/16;w=weld(raw);link(vao,w);put(w.raw);}');
  f = swap(f, 'canopy();\n    gl.activeTexture(gl.TEXTURE0);', 'canopy();grow(1536);gl.bindFramebuffer(gl.FRAMEBUFFER,null);\n    gl.activeTexture(gl.TEXTURE0);');
  f = swap(f, 'const lit=program("surface"), ', 'const hue=window.khScene.suit(gl,vertex,shaderSource.surface,' + /for\(const key of (\["slicePlane"[^\]]*\])/.exec(f)[1] + ',[[-2],[1],[2,12,19],[18,20],[0,3]]),lit=hue.lit, ');
  f = swap(f, 'gl.uniform1i(lit.material,-2);', 'hue.turn(-2);');
  f = swap(f, 'gl.uniform1f(p.lift,lift);', 'if(p===lit)hue.back();gl.uniform1f(p.lift,lift);');
  f = swap(f, 'if(p!==depth)gl.uniform1i(p.material,m.kind);', 'if(p===lit)hue.turn(m.kind);else if(p!==depth)gl.uniform1i(p.material,m.kind);');
  f = swap(f, 'if(skyPending)horizon();', 'if(skyPending)horizon();\n      hue.back();');
  const made = (0, eval)('(' + f + ')');
  P.surface = s; P.vertex = v; P.ground = GROUND;
  window.makeRenderer = (groups, ...rest) => {
    for (const g of groups) if (g.layer === 7 && g.data && !g.instances) {
      const was = Uint8Array.from(atob(g.data), c => c.charCodeAt(0)), now = KH.clear(was, g.kind);
      if (now !== was) {let t = ''; for (let i = 0; i < now.length; i += 8192) t += String.fromCharCode(...now.subarray(i, i + 8192)); g.data = btoa(t);}
    }
    return made(groups, ...rest);
  };
}
if (typeof shaderSource !== 'undefined' && typeof makeRenderer === 'function' && !window.khWorlds && !new URLSearchParams(location.search).has('plain')) {
  window.khWorlds = true;
  const old = {...shaderSource};
  try {worlds();} catch (e) {Object.assign(shaderSource, old); console.warn('scene.js: renderer.js has changed, shown without the new scene. Missing:', e.message);}
}
})();
