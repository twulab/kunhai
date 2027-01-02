/* KUNHAI information space: the drawing engine. Three.js, one vertex format for every model.
   Light: sky and lamp light was calculated once in Blender (Cycles) for the closed and the open state and is stored at every
   vertex; the page mixes the two and adds the sun with a live shadow. Units metres, z up. */
import * as T from 'three';
export {T};
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = x => {x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10);};
const V = (...a) => new T.Vector3(...a);
/* Blender's look "Medium High Contrast": contrast 1.2 around .4, in AgX's logarithmic steps, before its curve */
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('color = agxDefaultContrastApprox( color );', 'color = clamp( ( color - .4 ) * 1.2 + .4, 0.0, 1.0 );\n\tcolor = agxDefaultContrastApprox( color );');

/* ---------- how every part moves when the model opens (the same table as tools/bim/explode.py) ---------- */
const H = 47.1;
const RA = {'KH-A-PV-003': [0, .34, 50, 0, .1], 'KH-A-PV-004': [.02, .34, 50, 0, .1], 'KH-A-SEC-002': [0, .3, 52.5, 0, 0], 'KH-A-PV-001': [.1, .34, 43, 0, .1], 'KH-A-PV-002': [.18, .34, 37, 0, .08],
  'KH-A-TUB-001': [.24, .3, 33.5, 0, 0], 'KH-A-STR-001': [.28, .32, 30, 0, .05], 'KH-A-SEC-001': [.36, .32, 24, 0, .05], 'KH-A-STR-003': [.44, .32, 15.5, 0, 0], 'KH-A-GLS-001': [.52, .34, 0, 13.5, 0], 'KH-A-GLS-002': [.5, .34, 0, 10.5, 0],
  GAL: [.6, .3, 9, 0, 0], 'KH-A-STR-002': [.66, .28, 4, 0, 0], 'KH-A-STR-004': [.68, .26, 1.6, 0, 0], ENT: [.68, .3, 0, 0, 0], INT: [.7, .28, 0, 0, 0], 'KH-A-BAS-001': [.72, .28, 0, 0, 0], 'KH-A-BAS-002': [.72, .28, -5, 0, 0]};
const RS = {'F.paving': [0, 0, 0, 0, .7], 'F.pier': [0, 0, 1.3, 0, .66], 'F.deck': [0, 0, 3, 0, .6], 'F.step': [3, 0, 1.2, 0, .56], 'F.rail': [0, 0, 3.6, 1.3, .5], 'F.altar': [0, 0, 4, 0, .48], 'F.hall': [0, 0, 4.6, .9, .42], 'F.post': [0, 0, 5.4, 0, .36], 'F.sign': [1.6, 0, 8.2, 0, .3], 'F.lamp': [.8, 0, 7.2, 0, .3], 'F.beam': [0, 0, 8, 0, .26], 'F.eave': [0, 0, 10, 0, .16], 'F.tile': [0, 0, 12.6, 0, .08], 'F.ridge': [0, 0, 15.2, 0, 0],
  'W.basin': [0, 0, 0, 0, .5], 'W.post': [0, 0, 1.5, 0, .3], 'W.roof': [0, 0, 3.8, 0, .14]};
[['G1', .06, 1.4], ['G2', .1, -1.4]].forEach(([g, s, x]) => {for (const [k, dx, z, d] of [['roof', 0, 5.6, 0], ['kasagi', 0, 4, .08], ['bell', x, 2.4, .14], ['nuki', 0, 2.4, .2], ['post', 0, 1, .3], ['base', 0, 0, .42], ['path', 0, 0, .5]]) RS[g + '.' + k] = [dx, 0, z, 0, s + d];});
/* the tail's moves and the joint each part hangs on come with its own file (tools/bim/elementsT.py), so a tail of another size needs no change here */
const MOVE = {
  A(e, t, o) {
    const r = RA[e.item] || RA[e.sys], far = /PV|SEC|STR/.test(e.sys) ? .07 * (clamp(e.c[0], -H, H) + H) / (2 * H) : 0, p = t < 1 ? smooth((t - r[0] - far) / (r[1] - .07)) : 1; let x = 0, y = e.c[1] * r[4], z = r[2];
    if (r[3]) {if (e.tag === 'W') x -= r[3]; if (e.tag === 'E') x += r[3]; if (e.tag === 'S') y -= r[3]; if (e.tag === 'N') y += r[3];}
    if (e.sys === 'ENT') x -= 12; o[0] = x * p; o[1] = y * p; o[2] = z * p; return p;
  },
  S(e, t, o) {
    const [dx, dy, dz, r, s] = RS[e.item], p = t < 1 ? smooth((t - s) / .3) : 1, n = Math.max(.3, Math.hypot(e.c[0], e.c[1])); o[0] = (dx + e.c[0] / n * r) * p; o[1] = (dy + e.c[1] / n * r) * p; o[2] = dz * p; return p;
  },
T(e, t, o) {const [, s, l, x, y, z] = e.mv, p = t < 1 ? smooth((t - s) / l) : 1; o[0] = x * p; o[1] = y * p; o[2] = z * p; return p;}, G() {return 0;}
};

/* ---------- surfaces: colour (linear), roughness, metal, and a small pattern number used in the shader ---------- */
const M = {
  steel: [.80, .795, .77, .34, 0, 0], frame: [.76, .755, .735, .38, 0, 0], cap: [.82, .82, .80, .3, 0, 0], plate: [.42, .43, .43, .34, .9, 0], enamel: [.82, .80, .75, .26, 0, 0], stainless: [.62, .60, .56, .26, 1, 0], bronze: [.36, .22, .115, .32, 1, 0], dark: [.016, .030, .034, .45, 0, 0],
  porcelain: [.84, .81, .71, .18, 0, 0], glaze: [.075, .245, .235, .16, 0, 0], terracotta: [.33, .085, .042, .7, 0, 5], stone: [.56, .48, .37, .6, 0, 5], linen: [.052, .115, .125, .88, 0, 4], russet: [.36, .088, .042, .88, 0, 4], basalt: [.018, .034, .037, .42, 0, 0], leaf: [1, 1, 1, .5, 0, 9],
  oak: [.42, .24, .112, .45, 0, 1], oakdeep: [.34, .158, .062, .45, 0, 1], walnut: [.125, .062, .03, .45, 0, 1], light: [1, .62, .31, 1, 0, 8], led: [.42, .88, 1, 1, 0, 11], floor: [.50, .43, .345, .34, 0, 3], granite: [.50, .49, .46, .6, 0, 5], cream: [.70, .655, .53, .42, 0, 0], bellbronze: [.06, .046, .032, .38, 1, 0], iron: [.022, .028, .036, .42, .6, 0],
  copper: [.50, .215, .085, .32, 1, 0], tile: [.030, .052, .072, .28, .25, 0], soil: [.06, .042, .026, .95, 0, 5], gold: [.72, .47, .17, .24, 1, 0], fin: [.62, .74, .76, .3, .1, 0], lacquerwood: [.21, .062, .026, .3, 0, 0], lacquer: [1, 1, 1, .3, 0, 9], paint: [1, 1, 1, .34, 0, 9],
  pv: [.012, .030, .070, .2, .15, 2], glass: [.90, .955, .95, .04, 0, 7], carrier: [.86, .93, .93, .04, 0, 7], skin: [.10, .42, .47, .05, 0, 6],
  clay: [.50, .50, .485, .75, 0, 0], grass: [.072, .112, .088, .95, 0, 5], pave: [.40, .345, .265, .8, 0, 5], water: [.012, .040, .046, .06, 0, 10], asphalt: [.045, .048, .052, .85, 0, 5], mark: [.60, .56, .44, .8, 0, 0], curb: [.42, .41, .37, .8, 0, 0], foliage: [1, 1, 1, .8, 0, 9]
};
const GET = name => window.khBim && window.khBim.get ? window.khBim.get(name) : fetch(name);
const bytes = async (res, got) => {
  if (!res.ok) throw Error(res.url + ' ' + res.status); if (!res.body) return new Uint8Array(await res.arrayBuffer());
  const rd = res.body.getReader(), all = []; let n = 0; for (;;) {const {done, value} = await rd.read(); if (done) break; all.push(value); n += value.length; got(n);} const out = new Uint8Array(n); let i = 0; for (const a of all) {out.set(a, i); i += a.length;} return out;
};
/* the file keeps differences, low and high bytes apart (tools/bim/web.py); here they become corners and triangles again */
function unpack(b, B) {
  const n = b.n, o = b.o, col = (at, w, out, c, step) => {let v = 0; for (let i = 0; i < n; i++) {v = v + B[at + i] + (w > 1 ? B[at + n + i] << 8 : 0) & (w > 1 ? 65535 : 255); out[i * step + c] = v;}};
  const pos = new Int16Array(n * 4), nor = new Int8Array(n * 4), b0 = new Uint8Array(n * 4), b1 = new Uint8Array(n * 4), idx = new (b.w === 2 ? Uint16Array : Uint32Array)(b.t * 3), m = b.t * 3, q = o.idx[0]; let uv = null;
  for (let c = 0; c < 4; c++) col(o.pos[0] + c * n * 2, 2, pos, c, 4); for (let c = 0; c < 3; c++) {col(o.nor[0] + c * n, 1, nor, c, 4); col(o.b0[0] + c * n, 1, b0, c, 4); col(o.b1[0] + c * n, 1, b1, c, 4);} for (let i = 0; i < n * 4; i++) b1[i] += b0[i];
  for (let i = 0, top = 0; i < m; i++) {const d = B[q + i] | B[q + m + i] << 8 | B[q + 2 * m + i] << 16; idx[i] = top - d; if (!d) top++;}
  if (o.uv) {const u = new Uint8Array(n * 8); for (let c = 0; c < 8; c++) for (let i = 0; i < n; i++) u[i * 8 + c] = B[o.uv[0] + c * n + i]; uv = new Float32Array(u.buffer);}
  return {pos, nor, b0, b1, idx, uv};
}
const GROUND = {A: [220, 160], S: [72, 54], T: [80, 80], G: [520, 420]};      // metres covered by the picture of the light on the ground (tools/bim/bake.py)
const CAP = {steel: 1, frame: 1, cap: 1, plate: 1, basalt: 1, floor: 1, granite: 1, cream: 1, fin: 1};      // solids: where the section cuts them, the inside is drawn red, as on a drawing
const FLAT = {A: {floor: [-48.5, -24, 101, 40, .2]}, G: Object.fromEntries(['grass', 'pave', 'asphalt', 'mark'].map(m => [m, [-151, -114, 302, 228, 1.3]]))};      // surfaces whose light comes as one picture seen from above: corner, size, up to which height
const SEE = {glass: 1, carrier: 1, skin: 1};

/* the studio: one wide soft panel above, strips at the sides (the same as in Blender, tools/bim/studio.py) */
function studio() {
  const w = 256, h = 128, d = new Float32Array(w * h * 4), sig = (t, e) => 1 / (1 + Math.exp((Math.abs(t) - e) * 26));
  const nrm = a => {const n = Math.hypot(...a); return a.map(v => v / n);}, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const panels = [[[-.35, -.55, .9], .62, .42, [4.6, 4.5, 4.3]], [[-.2, 1, .42], 1.1, .16, [1.9, 2.15, 2.4]], [[1, -.1, .35], .5, .2, [1.5, 1.7, 2]], [[-1, -.25, .25], .35, .3, [1.5, 1.35, 1.15]]].map(([c, a, b, k]) => {c = nrm(c); const x = nrm(cross([0, 0, 1], c)); return {c, x, y: cross(c, x), a, b, k};});
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const ph = ((i + .5) / w - .5) * 2 * Math.PI, la = ((j + .5) / h - .5) * Math.PI, e = [Math.cos(la) * Math.cos(ph), Math.sin(la), Math.cos(la) * Math.sin(ph)], up = e[2], o = (j * w + i) * 4;
    const c = [.16, .2, .235].map(v => v * (up > 0 ? .55 + .45 * up : .55 * Math.max(.14, 1 + up * 7)));      // below the horizon a surface sees the dark floor
    for (const p of panels) {const z = dot(e, p.c); if (z > 0) {const s = sig(dot(e, p.x) / Math.max(z, .001), p.a) * sig(dot(e, p.y) / Math.max(z, .001), p.b); for (let n = 0; n < 3; n++) c[n] += s * p.k[n];}}
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 1;
  }
  const t = new T.DataTexture(d, w, h, T.RGBAFormat, T.FloatType); t.mapping = T.EquirectangularReflectionMapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
}

const GL_VERT = `
attribute vec4 aP; attribute vec4 aB0; attribute vec4 aB1; uniform highp sampler2D uMove; uniform sampler2D uLook; uniform float uUnit, uOpen, uTime; uniform vec4 uBend; uniform vec3 uJA,uJB,uJV; uniform float uGhost;
varying vec3 vBake; varying vec3 vObj; flat varying vec4 vLook; flat varying vec4 vTint; varying vec3 vSite;
#ifdef PV
attribute vec2 aUv; varying vec2 vPv;
#endif
vec4 khMove; vec4 khLook;
void khRead(){int i=int(aP.w+(aP.w<0.?-.5:.5)); if(i<0)i+=65536; khMove=texelFetch(uMove,ivec2(i%256,i/256),0); khLook=texelFetch(uLook,ivec2(i%256,(i/256)*2),0); vTint=texelFetch(uLook,ivec2(i%256,(i/256)*2+1),0);}
vec3 khTurn(vec3 p,vec3 v,float a){float c=cos(a),s=sin(a);return p*c+cross(v,p)*s+v*dot(v,p)*(1.-c);}
vec3 khBend(vec3 p,bool dir){ if(uBend.w<.5)return p; float g=khMove.w; if(g<.5)return p; vec3 A=uJA,B=uJB,v=uJV; float a=uBend.x,b=uBend.x+uBend.y;
 if(dir)return khTurn(p,v,g>1.5?b:a); if(g<1.5)return A+khTurn(p-A,v,a); if(g<2.5)return A+khTurn(B-A,v,a)+khTurn(p-B,v,b); return A+khTurn(p-A,v,b);}
`;
const GL_POS = `vec3 transformed=khBend(aP.xyz*uUnit,false)+khMove.xyz; vObj=aP.xyz*uUnit; float khOff=step(.5,khLook.a)*(1.-khMove.w); `;
const GL_FRAG = `
varying vec3 vBake; varying vec3 vObj; flat varying vec4 vLook; flat varying vec4 vTint; varying vec3 vSite; uniform vec3 uPick; uniform float uTech, uPat, uTime, uOpen; uniform vec4 uCut; uniform float uCutOn, uShow; uniform sampler2D uF0, uF1; uniform vec4 uFR;
#ifdef PV
varying vec2 vPv;
#endif
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ln(float x,float w){float d=max(fwidth(x),1e-4),f=abs(fract(x-.5)-.5),we=max(w,d*.5);return mix((1.-smoothstep(we-d*.5,we+d*.6,f))*min(1.,w/we),2.*w,smoothstep(.3,.8,d));}   // a line keeps its share of the surface when it gets thinner than a pixel
`;

export class Engine {
  constructor(canvas, {low = false, gl, plan = false} = {}) {
    this.low = low; this.canvas = canvas; this.assets = {}; this.time = 0; this.cam = new T.PerspectiveCamera(26, 1, 1, 2600); this.cam.up.set(0, 0, 1);
    const s = this.scene = new T.Scene();
    /* plan: everything but the picture, to look at the page's layout in a browser that has no WebGL (?plan) */
    if (plan) this.r = {shadowMap: {}, info: {reset() {}, render: {}}, setPixelRatio() {}, setSize() {}, render() {}}; else {
    const r = this.r = new T.WebGLRenderer({canvas, context: gl, antialias: true, alpha: true, powerPreference: 'high-performance'}); r.toneMapping = T.AgXToneMapping; r.toneMappingExposure = 1.15; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; r.setClearColor(0, 0); r.info.autoReset = false;
    const pm = new T.PMREMGenerator(r); s.environment = pm.fromEquirectangular(studio()).texture; s.environmentIntensity = .55; pm.dispose();
    }
    const sun = this.sun = new T.DirectionalLight(new T.Color(1, .955, .89), 2.6), a = 238 * Math.PI / 180, e = 46 * Math.PI / 180; this.sunDir = V(Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)); sun.castShadow = true; sun.shadow.mapSize.set(low ? 2048 : 4096, low ? 2048 : 4096); sun.shadow.radius = 3; sun.shadow.bias = -.0004; s.add(sun, sun.target);
    this.u = {uTime: {value: 0}, uPick: {value: new T.Color(.64, .006, .010)}, uTech: {value: 0}, uCut: {value: new T.Vector4(0, 1, 0, 0)}, uCutOn: {value: 0}};
  }
  /* one material for a surface. kind: solid, ghost, depth or id */
  material(asset, name, kind) {
    const [r, g, b, rough, metal, pat] = M[name], see = SEE[name], u = this.u, ghost = kind === 'ghost', id = kind === 'id', depth = kind === 'depth'; let m;
    if (id || ghost) m = new T.MeshBasicMaterial({color: 0xffffff}); else if (depth) m = new T.MeshDepthMaterial({depthPacking: T.RGBADepthPacking});
    else if (name === 'pv' || name === 'porcelain' || name === 'tile') m = new T.MeshPhysicalMaterial({clearcoat: name === 'pv' ? 1 : .6, clearcoatRoughness: name === 'pv' ? .03 : .12}); else m = new T.MeshStandardMaterial();
    if (kind === 'solid') {m.color.setRGB(r, g, b, T.LinearSRGBColorSpace); m.roughness = rough; m.metalness = metal; if (pat === 8) m.toneMapped = true;}
    m.side = T.DoubleSide; if (depth) m.side = T.DoubleSide; if (see && kind === 'solid') Object.assign(m, {transparent: true, depthWrite: false, opacity: name === 'skin' ? .46 : .10}); if (name === 'pv' && kind === 'solid') Object.assign(m, {transparent: true, opacity: .80, depthWrite: true}); if (ghost) Object.assign(m, {transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, toneMapped: false}); if (id) {m.toneMapped = false; m.blending = T.NoBlending;}
    m.defines = {...(m.defines || {}), ...(name === 'pv' ? {PV: 1} : {}), ...(FLAT[asset.key]?.[name] && asset.u.uF0.value ? {FLOORMAP: FLAT[asset.key][name][4].toFixed(2)} : {})}; const kindN = ghost ? 1 : id ? 2 : 0;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u, asset.u, {uPat: {value: pat}, uGhost: {value: kindN}});
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GL_VERT).replace('void main() {', 'void main() { khRead();')
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=khBend(normalize(normal.xyz),true);').replace('#include <begin_vertex>', GL_POS + `
  vBake=mix(aB0.rgb*aB0.rgb,aB1.rgb*aB1.rgb,uOpen)*2.; vLook=khLook; vSite=(modelMatrix*vec4(transformed,1.)).xyz;
  #ifdef PV
  vPv=aUv;
  #endif`).replace('#include <project_vertex>', `#include <project_vertex>
  {float g=khLook.g; bool off=khLook.a<.5||(uGhost<.5&&g>.5)||(uGhost>.5&&uGhost<1.5&&g<.5); if(off)gl_Position=vec4(2.,2.,2.,1.);}`);
      let f = sh.fragmentShader; if (!/#include <common>/.test(f)) f = '#include <common>\n' + f; f = f.replace('#include <common>', '#include <common>\n' + GL_FRAG);
      const cut = 'if(uCutOn>.5&&dot(uCut.xyz,vSite)>uCut.w)discard;if(uShow<.995&&ign(gl_FragCoord.xy)>uShow)discard;\n';
      if (depth) f = f.replace('#include <clipping_planes_fragment>', cut);
      else if (id) f = f.replace(/void main\(\) \{/, 'void main() {' + cut).replace('#include <opaque_fragment>', 'gl_FragColor=vec4(vTint.a,0.,0.,1.);');
      else if (ghost) f = f.replace(/void main\(\) \{/, 'void main() {' + cut).replace('#include <opaque_fragment>', 'vec3 gn=normalize(cross(dFdx(vSite),dFdy(vSite)));float fr=1.-abs(dot(gn,normalize(cameraPosition-vSite)));gl_FragColor=vec4(vec3(.20,.42,.50)*(.004+.06*pow(fr,3.)),0.);');
      else f = f.replace(/void main\(\) \{/, 'void main() {' + cut).replace('#include <color_fragment>', `
  #include <color_fragment>
  vec3 kA=diffuseColor.rgb; float kRough=0.; vec3 kN=vec3(0.);
  if(uPat>8.5&&uPat<9.5)kA=pow(vTint.rgb,vec3(2.2));
  if(uPat>.5&&uPat<1.5){vec3 q=vObj*vec3(1.1,13.,13.);float n=vn(q+vn(q*.35)*2.2)*.6+vn(q*3.1)*.28+vn(q*vec3(4.,9.,9.))*.12;kA*=.62+.82*n;kRough=.12*(n-.5);}
  if(uPat>2.5&&uPat<3.5){vec2 q=vSite.xy/vec2(1.2,.6);q.x+=.5*mod(floor(q.y),2.);float tone=h21(floor(q));float j=max(ln(q.x,.0042),ln(q.y,.0084));float n=vn(vSite*1.7)*.5+vn(vSite*6.)*.3+vn(vSite*19.)*.2;kA*=(.90+.16*tone)*(.80+.40*n);kA=mix(kA,kA*.42,j);kRough=.10*(n-.5)+.2*j;}
  if(uPat>3.5&&uPat<4.5){float n=vn(vObj*60.)*.6+vn(vObj*180.)*.4;kA*=.72+.56*n;}
  if(uPat>4.5&&uPat<5.5){float n=vn(vSite*2.3)*.5+vn(vSite*9.)*.3+vn(vSite*37.)*.2;kA*=.74+.52*n;}
  #ifdef PV
  {float cell=max(ln(vPv.x*5.,.016),ln(vPv.y*4.,.015));float bus=.5*ln(vPv.x*30.,.04)*(1.-smoothstep(.25,.7,fwidth(vPv.x*30.)));float l=max(cell,bus);vec2 id=floor(vPv*vec2(5.,4.));kA=mix(kA*(.8+.5*h21(id)),vec3(.46,.52,.56),l);diffuseColor.a=mix(diffuseColor.a,.94,cell);}
  #endif
  kA=mix(kA,pow(vTint.rgb,vec3(2.2))*.72,uTech*(uPat>8.5&&uPat<9.5?0.:1.)*step(.5,vLook.b));
  kA=mix(kA,uPick,vLook.r*.82); diffuseColor.rgb=kA;`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  if(uPat>9.5&&uPat<10.5){vec3 q=vec3(vSite.xy*.42,uTime*.22);float d=.12,a=vn(q)+.5*vn(q*2.3+7.),b=vn(q+vec3(d,0.,0.))+.5*vn((q+vec3(d,0.,0.))*2.3+7.),c=vn(q+vec3(0.,d,0.))+.5*vn((q+vec3(0.,d,0.))*2.3+7.);normal=normalize(normal+(viewMatrix*vec4((a-b)/d,(a-c)/d,0.,0.)).xyz*.085);}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor=clamp(roughnessFactor+kRough,.03,1.);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor*=1.-max(vLook.r,uTech*step(.5,vLook.b));')
        .replace('#include <lights_fragment_maps>', `
  vec3 kB=vBake;
  #ifdef FLOORMAP
  if(vObj.z<FLOORMAP){vec2 fuv=(vObj.xy-uFR.xy)/uFR.zw;vec3 f0=texture2D(uF0,fuv).rgb,f1=texture2D(uF1,fuv).rgb;kB=mix(f0*f0,f1*f1,uOpen)*2.;}
  #endif
  float kLum=dot(kB,vec3(.33)); float kAo=clamp(kLum*1.9,.10,1.);
  irradiance+=kB*PI*${see ? '0.' : '1.'};
  #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
    radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*kAo*mix(vec3(1.),kB/max(kLum,.02),.5);
    #ifdef USE_CLEARCOAT
    clearcoatRadiance+=getIBLRadiance(geometryViewDir,geometryClearcoatNormal,material.clearcoatRoughness)*mix(kAo,1.,.5);
    #endif
  #endif`).replace('#include <opaque_fragment>', `
  if(uPat>7.5&&uPat<8.5)outgoingLight=mix(vec3(1.,.60,.29)*6.5,uPick*2.,vLook.r);
  if(uPat>10.5)outgoingLight=mix(vec3(.42,.88,1.)*(1.5+1.3*sin(uTime*.8-vSite.z*.55)),uPick*2.,vLook.r);
  if(uPat>5.5&&uPat<7.5){float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);vec3 sp=reflectedLight.directSpecular+reflectedLight.indirectSpecular;diffuseColor.a=clamp(diffuseColor.a+.34*fr+dot(sp,vec3(.4)),0.,.95);outgoingLight=sp/max(diffuseColor.a,.05)+(uPat<6.5?kA*(.55+.8*kLum):kA*.05);if(vLook.r>.5){outgoingLight=mix(outgoingLight,uPick,.6);diffuseColor.a=max(diffuseColor.a,.45);}}
  if(vLook.r>.5)outgoingLight+=uPick*.10;
  ${CAP[name] ? 'if(uCutOn>.5&&!gl_FrontFacing){outgoingLight=vec3(.52,.012,.016);}' : ''}
  #include <opaque_fragment>`);
      sh.fragmentShader = f;
    };
    m.customProgramCacheKey = () => [name === 'pv' ? 1 : 0, see ? 1 : 0, CAP[name] ? 1 : 0, kind, m.type, m.defines.FLOORMAP || 0].join(); return m;
  }
  async picture(url) {
    const b = await (await GET(url)).blob(), im = await createImageBitmap(b, {imageOrientation: 'flipY'}).catch(() => createImageBitmap(b)), t = new T.Texture(im); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
  }
  async load(key, base, got = () => {}) {
    const pics = Promise.all([...[0, key === 'G' ? 0 : 1].map(t => this.picture(base + 'ground' + key + t + '.webp')), ...(FLAT[key] ? (key === 'A' ? [0, 1] : [0]).map(t => this.picture(base + 'floor' + key + t + '.webp')) : [])]);
    const js = await (await GET(base + key + '.json')).json(), res = await GET(base + key + '.bin.gz'); let raw;
    const body = await bytes(res, got); raw = body[0] === 31 && body[1] === 139 ? await new Response(new Blob([body]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : body.buffer; return this.add(key, js, raw, await pics);
  }
  add(key, js, raw, pics = []) {
    const n = js.els.length, rows = Math.ceil(n / 256), move = new Float32Array(256 * rows * 4), look = new Uint8Array(256 * rows * 2 * 4), A = {key, js, n, open: 0, group: new T.Group(), els: [], meshes: [], move, look};
    A.els = js.els.map((e, i) => {const item = js.items[e[0]], o = {i, asset: key, item, sys: key === 'A' ? item.slice(5, 8) : item.split('.')[0], tag: js.tags[e[1]], c: [e[2], e[3], e[4]], s: [e[5], e[6], e[7]], tint: e[8]}; if (js.mv) {o.mv = js.mv[i]; o.g = o.mv[0];} const k = ((i / 256 | 0) * 2 * 256 + i % 256) * 4, q = k + 1024; look[k + 3] = 255; if (o.tint !== undefined) {look[q] = o.tint >> 16; look[q + 1] = o.tint >> 8 & 255; look[q + 2] = o.tint & 255;} return o;});
    A.moveTex = new T.DataTexture(move, 256, rows, T.RGBAFormat, T.FloatType); A.lookTex = new T.DataTexture(look, 256, rows * 2, T.RGBAFormat, T.UnsignedByteType); A.moveTex.needsUpdate = A.lookTex.needsUpdate = true;
    A.u = {uMove: {value: A.moveTex}, uLook: {value: A.lookTex}, uUnit: {value: js.scale}, uOpen: {value: 0}, uShow: {value: 1}, uF0: {value: pics[2] || null}, uF1: {value: pics[3] || pics[2] || null}, uFR: {value: new T.Vector4(...(FLAT[key] ? Object.values(FLAT[key])[0].slice(0, 4) : [0, 0, 1, 1]))}, uBend: {value: new T.Vector4(0, 0, 0, js.jt ? 1 : 0)}, ...Object.fromEntries(['uJA', 'uJB', 'uJV'].map((n, i) => [n, {value: new T.Vector3(...(js.jt ? js.jt[i] : [0, 0, 1]))}]))}; const depth = new Map();
    for (const b of js.batches) {
      const g = new T.BufferGeometry(), d = unpack(b, new Uint8Array(raw)); g.setAttribute('position', new T.BufferAttribute(d.pos, 4)); g.setAttribute('aP', g.attributes.position); g.setAttribute('normal', new T.BufferAttribute(d.nor, 4, true)); g.setAttribute('aB0', new T.BufferAttribute(d.b0, 4, true)); g.setAttribute('aB1', new T.BufferAttribute(d.b1, 4, true)); if (b.o.uv) g.setAttribute('aUv', new T.BufferAttribute(d.uv, 2)); g.setIndex(new T.BufferAttribute(d.idx, 1)); g.boundingSphere = new T.Sphere(V(), 1e5);
      const mesh = new T.Mesh(g, this.material(A, b.m, 'solid')); mesh.name = b.m; mesh.frustumCulled = false; mesh.castShadow = !SEE[b.m] && b.m !== 'light' && b.m !== 'led' && b.m !== 'water'; mesh.receiveShadow = !SEE[b.m]; mesh.customDepthMaterial = this.material(A, b.m, 'depth'); mesh.renderOrder = {glass: 4, carrier: 5, skin: 4, pv: 6}[b.m] || 1; mesh.userData = {solid: mesh.material, ghost: null, id: null, mat: b.m}; A.group.add(mesh); A.meshes.push(mesh);
      const gh = new T.Mesh(g, this.material(A, b.m, 'ghost')); gh.frustumCulled = false; gh.renderOrder = 9; gh.visible = false; gh.userData.ghost = true; A.group.add(gh); mesh.userData.gh = gh;
    }
    const led = A.meshes.find(m => m.name === 'led'); if (led && typeof this.r.compile === 'function') A.group.add(this.glow(A, led.geometry));
    A.group.position.set(...js.origin); this.scene.add(A.group); if (pics[0]) this.ground(A, pics); this.assets[key] = A; this.open(key, 0); return A;
  }
  /* every small lamp on the tail's weave also gets a soft shine around it, on the same joints and moves as the lamp itself */
  glow(A, g) {
    const P = g.attributes.position.array, I = g.index.array, n = P.length / 4, up = new Int32Array(n).map((_, i) => i), top = i => {while (up[i] !== i) i = up[i] = up[up[i]]; return i;}, at = new Map();
    for (let i = 0; i < n; i++) {const k = P[i * 4] + ',' + P[i * 4 + 1] + ',' + P[i * 4 + 2]; if (at.has(k)) up[i] = at.get(k); else at.set(k, i);} for (let i = 0; i < I.length; i += 3) {const a = top(I[i]); up[top(I[i + 1])] = a; up[top(I[i + 2])] = a;}
    const sum = new Map(); for (let i = 0; i < n; i++) {const e = P[i * 4 + 3] & 65535; if (A.els[e].item === 'T.LED-1') continue; const t = top(i), s = sum.get(t) || sum.set(t, [0, 0, 0, 0, e]).get(t); s[0] += P[i * 4]; s[1] += P[i * 4 + 1]; s[2] += P[i * 4 + 2]; s[3]++;}
    const d = new Float32Array(sum.size * 4); let k = 0; for (const s of sum.values()) {d[k++] = s[0] / s[3]; d[k++] = s[1] / s[3]; d[k++] = s[2] / s[3]; d[k++] = s[4];}
    const q = new T.BufferGeometry(); q.setAttribute('aP', new T.BufferAttribute(d, 4)); q.setAttribute('position', q.attributes.aP); this.u.uPx = this.u.uPx || {value: this.px || 1000};
    const m = new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, toneMapped: false, uniforms: {...this.u, ...A.u, uGhost: {value: 0}},
      vertexShader: '#include <common>\nuniform float uPx,uShow; varying float vI;' + GL_VERT + `void main(){khRead(); vec3 p=khBend(aP.xyz*uUnit,false)+khMove.xyz; vec4 s=modelMatrix*vec4(p,1.),v=viewMatrix*s; v.z+=.35; gl_Position=projectionMatrix*v; float w=-v.z,size=uPx*.62/w; gl_PointSize=clamp(size,3.,60.);
  vI=(.55+.45*sin(uTime*.8-s.z*.55))*uShow*min(1.,size/5.); if(khLook.a<.5||khLook.g>.5)gl_Position=vec4(2.,2.,2.,1.); vBake=vObj=vSite=vec3(0.); vLook=khLook;}`,
      fragmentShader: 'varying float vI; void main(){float r=length(gl_PointCoord-.5)*2.; float a=pow(max(0.,1.-r),2.6); gl_FragColor=vec4(vec3(.16,.50,.62)*a*vI,0.);}'});
    const o = new T.Points(q, m); o.frustumCulled = false; o.renderOrder = 8; return o;
  }
  /* the dark studio floor under a model. It melts into the backdrop, so there is no horizon line. */
  ground(A, [p0, p1]) {
    const [w, h] = GROUND[A.key], m = new T.MeshStandardMaterial({color: new T.Color().setRGB(.020, .027, .031, T.LinearSRGBColorSpace), roughness: .42, transparent: true, depthWrite: false});
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, {uOpen: A.u.uOpen, uShow: A.u.uShow, uG0: {value: p0}, uG1: {value: p1}, uGs: {value: new T.Vector2(w, h)}, uCut: this.u.uCut, uCutOn: this.u.uCutOn});
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG; varying vec3 vS; uniform vec2 uGs;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vG=position.xy/uGs+.5; vS=(modelMatrix*vec4(position,1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vG; varying vec3 vS; uniform sampler2D uG0,uG1; uniform float uOpen,uShow,uCutOn; uniform vec4 uCut;').replace('#include <lights_fragment_maps>', `
  {vec3 a=texture2D(uG0,clamp(vG,0.002,.998)).rgb,b=texture2D(uG1,clamp(vG,0.002,.998)).rgb;if(uCutOn>.5){vec3 c=texture2D(uG0,vec2(.10)).rgb;a=mix(a,c,smoothstep(0.,7.,dot(uCut.xyz,vS)-uCut.w));}vec3 l=mix(a*a,b*b,uOpen)*2.;irradiance+=l*PI;radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*clamp(dot(l,vec3(.5)),0.,1.)*.20;}`)
        .replace('#include <opaque_fragment>', 'float gr=length((vG-.5)*2.);diffuseColor.a=(1.-smoothstep(.30,1.,gr))*uShow;\n#include <opaque_fragment>');
    };
    const g = new T.Mesh(new T.PlaneGeometry(w, h), m); g.receiveShadow = true; g.renderOrder = -1; g.frustumCulled = false; A.group.add(g); A.floor = g;
  }
  show(key, v) {const A = this.assets[key]; if (!A) return; A.u.uShow.value = v; A.group.visible = v > .004;}
  bend(a, b) {const A = this.assets.T; if (A) {A.u.uBend.value.x = a; A.u.uBend.value.y = b;}}
  open(key, t) {
    const A = this.assets[key]; if (!A) return; A.open = t; A.u.uOpen.value = smooth(t); if (A.floor) A.floor.position.z = A.js.z[0] + (A.js.z[1] - A.js.z[0]) * smooth((t - .6) / .4); const st = this.stretch || 1; const f = MOVE[key] || MOVE.G, o = [0, 0, 0]; for (const e of A.els) {e.p = f(e, t, o); const k = e.i * 4; A.move[k] = o[0]; A.move[k + 1] = o[1]; A.move[k + 2] = o[2] > 0 ? o[2] * st : o[2]; A.move[k + 3] = e.g || 0;} A.moveTex.needsUpdate = true; this.shade();
  }
  shade() {this.r.shadowMap.needsUpdate = true;}
  /* look(e) -> {hide, ghost, pick, tint} */
  look(key, fn) {
    const A = this.assets[key]; if (!A) return; const L = A.look; let gh = false; for (const e of A.els) {const v = fn(e) || {}, k = ((e.i / 256 | 0) * 512 + e.i % 256) * 4, q = k + 1024; L[k] = v.pick ? 255 : 0; L[k + 1] = v.ghost ? 255 : 0; L[k + 2] = v.tint !== undefined ? 255 : 0; L[k + 3] = v.hide ? 0 : 255; const c = v.tint !== undefined ? v.tint : e.tint ?? 0xffffff; L[q] = c >> 16; L[q + 1] = c >> 8 & 255; L[q + 2] = c & 255; L[q + 3] = 0; gh = gh || v.ghost; e.off = !!v.hide; e.ghost = !!v.ghost;} for (const m of A.meshes) m.userData.gh.visible = gh; A.lookTex.needsUpdate = true; this.shade();
  }
  at(e) {const A = this.assets[e.asset], k = e.i * 4, o = A.js.origin; return [o[0] + e.c[0] + A.move[k], o[1] + e.c[1] + A.move[k + 1], o[2] + e.c[2] + A.move[k + 2]];}
  light(c, r) {const s = this.sun, k = s.shadow.camera; s.target.position.set(...c); s.position.copy(s.target.position).addScaledVector(this.sunDir, r * 2.2); k.left = k.bottom = -r; k.right = k.top = r; k.near = .1; k.far = r * 5; k.updateProjectionMatrix(); s.shadow.normalBias = r * .0011; this.shade();}
  /* the triangles of every part, for touching: they lie one after the other in the index */
  ranges(A) {
    if (A.rng) return; A.rng = A.els.map(() => []);
    for (const m of A.meshes) {const P = m.geometry.attributes.position.array, I = m.geometry.index.array; let was = -1, r; for (let i = 0; i < I.length; i += 3) {const e = P[I[i] * 4 + 3] & 65535; if (e !== was) {r = [P, I, i, i, SEE[m.userData.mat] ? 1 : 0]; A.rng[e].push(r); was = e;} r[3] = i + 3;}}
  }
  ray(x, y) {const q = V(x / this.w * 2 - 1, 1 - y / this.h * 2, .5).unproject(this.cam), o = this.cam.position; q.sub(o).normalize(); return [o.x, o.y, o.z, q.x, q.y, q.z];}
  hit([ox, oy, oz, dx, dy, dz], keys) {
    let best = Infinity, got = null; const cut = this.u.uCutOn.value > .5 ? this.u.uCut.value : null;
    for (const key of keys) {
      const A = this.assets[key]; if (!A || !A.group.visible) continue; this.ranges(A); const u = A.js.scale, O = A.js.origin;
      for (const e of A.els) {
        if (e.off || e.ghost) continue; const k = e.i * 4, mx = O[0] + A.move[k], my = O[1] + A.move[k + 1], mz = O[2] + A.move[k + 2], px = ox - mx, py = oy - my, pz = oz - mz, h = e.s; let t0 = 0, t1 = best, ok = true;
        for (const [p, d, c, s] of [[px, dx, e.c[0], h[0]], [py, dy, e.c[1], h[1]], [pz, dz, e.c[2], h[2]]]) {const a = (c - s / 2 - .03 - p) / d, b = (c + s / 2 + .03 - p) / d; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); if (!(t0 <= t1)) {ok = false; break;}} if (!ok) continue;
        for (const [P, I, from, to] of A.rng[e.i]) for (let i = from; i < to; i += 3) {
          const a = I[i] * 4, b = I[i + 1] * 4, c = I[i + 2] * 4, ax = P[a] * u, ay = P[a + 1] * u, az = P[a + 2] * u, ux = P[b] * u - ax, uy = P[b + 1] * u - ay, uz = P[b + 2] * u - az, vx = P[c] * u - ax, vy = P[c + 1] * u - ay, vz = P[c + 2] * u - az, hx = dy * vz - dz * vy, hy = dz * vx - dx * vz, hz = dx * vy - dy * vx, det = ux * hx + uy * hy + uz * hz; if (Math.abs(det) < 1e-12) continue;
          const tx = px - ax, ty = py - ay, tz = pz - az, w = (tx * hx + ty * hy + tz * hz) / det; if (w < 0 || w > 1) continue; const qx = ty * uz - tz * uy, qy = tz * ux - tx * uz, qz = tx * uy - ty * ux, v = (dx * qx + dy * qy + dz * qz) / det; if (v < 0 || v + w > 1) continue; const t = (vx * qx + vy * qy + vz * qz) / det;
          if (t > .1 && t < best) {if (cut && cut.x * (ox + dx * t) + cut.y * (oy + dy * t) + cut.z * (oz + dz * t) > cut.w) continue; best = t; got = e;}
        }
      }
    }
    return got && {e: got, t: best};
  }
  /* thin bars are hard to touch: look around the finger too */
  pick(x, y, keys, wide = 0) {let h = this.hit(this.ray(x, y), keys); if (h || !wide) return h && h.e; for (const r of [wide * .5, wide]) {let b = null; for (let i = 0; i < 8; i++) {const q = this.hit(this.ray(x + r * Math.cos(i * .785), y + r * Math.sin(i * .785)), keys); if (q && (!b || q.t < b.t)) b = q;} if (b) return b.e;} return null;}
  size(w, h, dpr) {this.w = w; this.h = h; this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (this.u.uPx) this.u.uPx.value = h * dpr / 2 / Math.tan(this.cam.fov * Math.PI / 360); this.px = h * dpr / 2 / Math.tan(this.cam.fov * Math.PI / 360);}
  draw() {this.u.uTime.value = this.time; this.r.info.reset(); this.r.render(this.scene, this.cam);}
}
