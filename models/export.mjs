/* node models/export.mjs [folder] [--plants]   writes the site's own 3D models as .glb files with layers that have names.
   Source: /park/mesh-*.bin (the meshes of 全園漫遊) + whale.js (first torii, kinetic tail). Nothing is measured here: see WHALE.md.
   Every node is one layer: name "鯨尾｜尾翼（關節 B）", extras {id:"T/flukes", zone:"T", en:"..."}. The root node turns the site's axes
   (x east, y north, z up, metres) into glTF's. Inside the layers the numbers are site coordinates, so files fit together without moving anything. */
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import {fileURLToPath} from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = process.argv[2] || path.join(root, 'models');
globalThis.window = globalThis; globalThis.matchMedia = () => ({matches: false, addEventListener() {}}); globalThis.addEventListener = () => {};
globalThis.location = {pathname: '/', search: ''}; globalThis.document = {documentElement: {lang: 'zh-Hant'}, readyState: 'loading', addEventListener() {}, getElementById: () => null};
(0, eval)(fs.readFileSync(path.join(root, 'whale.js'), 'utf8'));
const mesh = fs.readdirSync(path.join(root, 'park')).find(f => /^mesh-.*\.bin$/.test(f)), all = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(root, 'park', mesh)))), groups = Array.isArray(all) ? all : all.groups;
const parts = khWhale.parts(groups), linear = Uint8Array.from({length: 256}, (_, i) => {const c = i / 255; return Math.round(255 * (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4));});
function weld(raw) {
  const n = raw.length / 16, w = new Uint32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), size = 1 << Math.ceil(Math.log2(n * 2 + 2)), table = new Int32Array(size).fill(-1), index = new Uint32Array(n), keep = [];
  for (let i = 0; i < n; i++) {
    const a = i * 4; let h = (Math.imul(w[a], 73856093) ^ Math.imul(w[a + 1], 19349663) ^ Math.imul(w[a + 2], 83492791) ^ w[a + 3]) >>> 0 & size - 1;
    for (;; h = h + 1 & size - 1) {const k = table[h]; if (k < 0) {table[h] = keep.length; index[i] = keep.length; keep.push(a); break;} const b = keep[k]; if (w[b] === w[a] && w[b + 1] === w[a + 1] && w[b + 2] === w[a + 2] && w[b + 3] === w[a + 3]) {index[i] = k; break;}}
  }
  const f = new Float32Array(w.buffer), c = new Uint8Array(w.buffer), pos = new Float32Array(keep.length * 3), col = new Uint8Array(keep.length * 4);
  keep.forEach((a, i) => {pos.set(f.subarray(a, a + 3), i * 3); for (let k = 0; k < 3; k++) col[i * 4 + k] = linear[c[a * 4 + 12 + k]]; col[i * 4 + 3] = 255;});
  return {pos, col, index};
}
/* trees and reeds are one shape repeated: each place is x, y, z, turn, size */
function spread(g) {
  const raw = khWhale.bytes(g); if (!g.instances) return raw;
  const at = khWhale.bytes({data: g.instances}), p = new Float32Array(at.buffer.slice(at.byteOffset, at.byteOffset + at.length)), base = raw.slice(), v = new Float32Array(base.buffer), res = new Uint8Array(base.length * (p.length / 5)), q = new Float32Array(res.buffer); let m = 0;
  for (let i = 0; i < p.length; i += 5) {if (p[i + 4] < .01) continue; res.set(base, m); const c = Math.cos(p[i + 3]), s = Math.sin(p[i + 3]), k = p[i + 4]; for (let j = 0; j < v.length; j += 4) {q[m / 4 + j] = p[i] + k * (c * v[j] - s * v[j + 1]); q[m / 4 + j + 1] = p[i + 1] + k * (s * v[j] + c * v[j + 1]); q[m / 4 + j + 2] = p[i + 2] + k * v[j + 2];} m += base.length;}
  return res.subarray(0, m);
}
const LOOK = {glass: {alphaMode: 'BLEND', pbrMetallicRoughness: {baseColorFactor: [1, 1, 1, .35], metallicFactor: 0, roughnessFactor: .05}}, water: {pbrMetallicRoughness: {metallicFactor: 0, roughnessFactor: .08}}, pv: {pbrMetallicRoughness: {metallicFactor: .2, roughnessFactor: .2}}, steel: {pbrMetallicRoughness: {metallicFactor: .5, roughnessFactor: .4}}, fin: {pbrMetallicRoughness: {metallicFactor: .4, roughnessFactor: .35}}};
function write(file, list, plants) {
  const bin = []; let size = 0; const g = {asset: {version: '2.0', generator: 'kunhai models/export.mjs'}, scene: 0, scenes: [{nodes: [0]}], nodes: [{name: '鯤海園區', rotation: [-Math.SQRT1_2, 0, 0, Math.SQRT1_2], children: []}], meshes: [], materials: [], accessors: [], bufferViews: [], buffers: []}, mats = {};
  const put = (a, target) => {const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - b.length % 4) % 4; g.bufferViews.push({buffer: 0, byteOffset: size, byteLength: b.length, target}); bin.push(b, Buffer.alloc(pad)); size += b.length + pad; return g.bufferViews.length - 1;};
  for (const p of list) {
    const prims = [];
    for (const q of p.groups) {
      if (q.instances && !plants) continue; const raw = spread(q); if (!raw.length) continue; const {pos, col, index} = weld(raw), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < pos.length; i++) {lo[i % 3] = Math.min(lo[i % 3], pos[i]); hi[i % 3] = Math.max(hi[i % 3], pos[i]);}
      if (mats[p.kind] === undefined) {mats[p.kind] = g.materials.length; g.materials.push({name: p.kind, doubleSided: true, ...(LOOK[p.kind] || {pbrMetallicRoughness: {metallicFactor: 0, roughnessFactor: .85}})});}
      g.accessors.push({bufferView: put(pos, 34962), componentType: 5126, count: pos.length / 3, type: 'VEC3', min: lo, max: hi}, {bufferView: put(col, 34962), componentType: 5121, normalized: true, count: col.length / 4, type: 'VEC4'}, {bufferView: put(index, 34963), componentType: 5125, count: index.length, type: 'SCALAR'});
      const a = g.accessors.length; prims.push({attributes: {POSITION: a - 3, COLOR_0: a - 2}, indices: a - 1, material: mats[p.kind]});
    }
    if (!prims.length) continue; g.meshes.push({name: p.name, primitives: prims}); g.nodes[0].children.push(g.nodes.length); g.nodes.push({name: p.name, mesh: g.meshes.length - 1, extras: {id: p.id, zone: p.zone, en: p.en}});
  }
  if (list.some(p => p.zone === 'T')) {const T = khWhale.TAIL, k = T.span / 24, w = T.turn, at = ([x, z]) => [T.at[0] + x * k * Math.cos(w), T.at[1] + x * k * Math.sin(w), z * k]; g.nodes[0].extras = {width: T.span, joints: {A: at(T.a), B: at(T.b), axis: [-Math.sin(w), Math.cos(w), 0]}};}
  g.buffers.push({byteLength: size}); let json = Buffer.from(JSON.stringify(g)); json = Buffer.concat([json, Buffer.alloc((4 - json.length % 4) % 4, 32)]);
  const head = Buffer.alloc(20), mid = Buffer.alloc(8); head.write('glTF'); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + json.length + size, 8); head.writeUInt32LE(json.length, 12); head.writeUInt32LE(0x4E4F534A, 16); mid.writeUInt32LE(size, 0); mid.writeUInt32LE(0x004E4942, 4);
  fs.mkdirSync(out, {recursive: true}); fs.writeFileSync(path.join(out, file), Buffer.concat([head, json, mid, ...bin])); console.log(file.padEnd(18), ((28 + json.length + size) / 1e6).toFixed(1) + ' MB', g.nodes.length - 1 + ' layers');
}
const of = (...z) => parts.filter(p => z.includes(p.zone));
const plants = process.argv.includes('--plants');      // trees and reeds of the whole site make ground.glb about 150 MB
write('tail.glb', of('T')); write('shrine.glb', of('F', 'W')); write('torii.glb', of('G', 'G1')); write('restaurant.glb', of('A'));
write('ground.glb', of('site', 'road'), plants); write('others.glb', of('B', 'C', 'D', 'E', 'H', 'I', 'J'), plants);
