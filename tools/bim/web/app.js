/* KUNHAI exploded view, BIM and information space: the page's own code. Drawing engine: engine.js. Words: text.js. */
import {Engine, T, clamp} from './engine.js';
import {L, UI, STAT, STATC, LAYERS, SYS, PLACES, ISSUES, ZONES, STILLS, sysOf, layerOf, nameOf, where} from './text.js';

const $ = s => document.querySelector(s), q0 = new URLSearchParams(location.search), root = document.documentElement;
const l = Math.max(0, L.indexOf(q0.get('lang') || (() => {try {return localStorage.getItem('kunhai.lang');} catch {}})())); root.lang = L[l]; const t = a => a[l];
const BASE = (window.khBim && window.khBim.base) || './', calm = matchMedia('(prefers-reduced-motion:reduce)'), touch = matchMedia('(pointer:coarse)');
const el = (tag, cls, html) => {const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n;};
const IC = {space: 'M3 13c3-6 9-7 13-4 2 1.500 3.500 1 5-1-.3 6-3 10-9 10-4 0-7-2-9-5zM7.500 12.500v.01', explode: 'M12 3l7 3.500-7 3.500-7-3.500zM5 11.500l7 3.500 7-3.500M5 16.500l7 3.500 7-3.500', bim: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9', play: 'M8 5.500v13l10.500-6.500z', fold: 'M12 3v6m0 0L9 6.500M12 9l3-2.500M12 21v-6m0 0l-3 2.500m3-2.500l3 2.500M4 12h16', close: 'M6 6l12 12M18 6L6 18', pic: 'M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 16M15.500 9v.01', eye: 'M2.500 12C5 7.500 8.500 5.500 12 5.500s7 2 9.500 6.500c-2.500 4.500-6 6.500-9.500 6.500S5 16.500 2.500 12zM12 9a3 3 0 100 6 3 3 0 000-6z', axes: 'M7 3v18M17 3v18M3 8h18M3 16h18', cut: 'M4 7l8-4 8 4v10l-8 4-8-4zM12 3v18', prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', home: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', pin: 'M12 21c-4-5-6-8-6-11a6 6 0 1112 0c0 3-2 6-6 11zM12 8v4', only: 'M4 6h16M7 12h10M10 18h4'};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`, hex = c => '#' + c.toString(16).padStart(6, '0');

/* ---------- what the page is showing ---------- */
const S = {m: 'space', k: 'A', open: 0, part: null, place: null, issue: null, iso: null, color: 'sys', xray: false, cut: '', cutv: 1, axes: false, pins: 'places', zone: null};
const MODELS = ['A', 'S', 'T'], ALL = {space: ['G', 'A', 'S', 'T']};
let en, W = 0, H = 0, wide = true, low = false, dirty = true, ready = false, gone = false; const loaded = new Set(), have = {};

/* ---------- camera: six numbers on critically damped springs, plus the middle of the free part of the screen ---------- */
const cur = {x: 32, y: 40, z: 0, d: 420, az: -60, el: 10, ox: 0, oy: 0}, goal = {...cur}, vel = {}, KEYS = Object.keys(cur); let stiff = 2.6, lastTouch = 0;
for (const k of KEYS) vel[k] = 0;
const rad = a => a * Math.PI / 180;
function axesOf(az, e) {const a = rad(az), b = rad(e), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return {f: [-cb * ca, -cb * sa, -sb], r: [-sa, ca, 0], u: [-sb * ca, -sb * sa, cb]};}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
let inset = {t: 90, r: 20, b: 120, l: 20}, solid = [];      // solid: what the names beside the model must not cover
/* the distance and the middle at which every point is just inside the free part of the screen */
function fit(pts, az, e, pad = 1.06) {
  const {f, r, u} = axesOf(az, e), F = H / 2 / Math.tan(rad(en.cam.fov / 2)), tx = (W - inset.l - inset.r) / 2 / F / pad, ty = (H - inset.t - inset.b) / 2 / F / pad; let c = [0, 0, 0]; for (const p of pts) for (let i = 0; i < 3; i++) c[i] += p[i] / pts.length; let d = 10;
  for (let k = 0; k < 14; k++) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; d = 1;
    for (const p of pts) {const v = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], x = dot(v, r), y = dot(v, u), z = dot(v, f); d = Math.max(d, Math.abs(x) / tx - z, Math.abs(y) / ty - z);}
    for (const p of pts) {const v = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], z = d + dot(v, f), x = dot(v, r) / z, y = dot(v, u) / z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);}
    const mx = (x0 + x1) / 2 * d, my = (y0 + y1) / 2 * d; for (let i = 0; i < 3; i++) c[i] += r[i] * mx + u[i] * my; if (Math.abs(mx) + Math.abs(my) < .002 * d) break;
  }
  return {x: c[0], y: c[1], z: c[2], d};
}
function boundsOf(k, test = () => true) {
  const A = en.assets[k], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], O = A.js.origin;
  for (const e of A.els) if (test(e)) {const m = e.i * 4; for (let i = 0; i < 3; i++) {const c = O[i] + e.c[i] + A.move[m + i]; lo[i] = Math.min(lo[i], c - e.s[i] / 2); hi[i] = Math.max(hi[i], c + e.s[i] / 2);}} return lo[0] > hi[0] ? null : [lo, hi];
}
const WHALE = [[-92, -30, 0], [-84, 30, 14], [-72, 92, 0], [24, -18, 0], [96, 16, 0], [33, 68, 17], [128, 66, 17], [128, 100, 17], [136, 63.5, 22], [147, 89.5, 22], [156, 78, 0], [60, 118, 0]];
const tall = () => W / Math.max(H, 1) < .8;
const VIEWS = {space: () => tall() ? [-13, 40] : [-50, 23], A: () => tall() ? [-132, 21] : [-118, 17], S: () => tall() ? [-24, 17] : [-38, 16], T: () => tall() ? [-46, 7] : [-50, 6]};
const ends = {};
/* the corners that stand furthest out in 26 directions: a much closer hull than one big box */
const DIR = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) DIR.push([x, y, z]);
function hull(k) {
  const A = en.assets[k], O = A.js.origin, best = DIR.map(() => [-1e9, null]); for (const e of A.els) {if (k === 'T' && /SITE|SAF|PAD|SWG|BIK|LED-1$/.test(e.item)) continue; const m = e.i * 4, c = [O[0] + e.c[0] + A.move[m], O[1] + e.c[1] + A.move[m + 1], O[2] + e.c[2] + A.move[m + 2]]; DIR.forEach((d, i) => {const p = c.map((v, j) => v + e.s[j] / 2 * (d[j] || 0)), v = dot(p, d) / Math.hypot(...d); if (v > best[i][0]) best[i] = [v, p];});} if (k === 'T') for (const [x, y] of [[-10, 0], [10, 0], [0, 10], [0, -10]]) best.push([0, [O[0] + x, O[1] + y, O[2]]]); const P = best.map(b => b[1]); if (S.m === 'bim' && S.cut && k === S.k) {const c = en.u.uCut.value, i = c.x ? 0 : 1, s = c.x || c.y; for (const p of P) if (p[i] * s > c.w) p[i] = c.w / s;} return P;      // cut open: the picture is framed for what is left
}
/* both ends of the explosion are measured once, so that the picture follows the slider without jumping */
/* how far apart the layers go: as far as the screen has room for, without making the model smaller (an upright phone has more height to use) */
let spreadKey = '';
function spread(k) {
  const key = [k, W, H, inset.t, inset.b, inset.l, inset.r].join(); if (key === spreadKey || !en.assets[k]) return; spreadKey = key; const A = en.assets[k], now = A.open, [az, el] = VIEWS[k](); let d0 = 0, best = 1;
  for (const s of [1, 1.2, 1.45, 1.75, 2.1, 2.5]) {en.stretch = s; en.open(k, 1); const d = fit(hull(k), az, el, 1.1).d; if (!d0) d0 = d; if (d <= d0 * 1.07) best = s;} en.stretch = best; en.open(k, now); ends.key = '';
}
function frameOf(k) {if (S.m === 'explode') spread(k); const key = [k, goal.az.toFixed(0), goal.el.toFixed(0), W, H, inset.t, inset.b, inset.l, inset.r, en.stretch, S.cut || '', S.cut ? Math.round(S.cutv * 5) : 0].join(); if (ends.key !== key) {const now = en.assets[k].open; en.open(k, 0); const a = hull(k); en.open(k, 1); const b = hull(k); en.open(k, now); ends.key = key; ends.a = fit(a, goal.az, goal.el, 1.12); ends.b = fit(b, goal.az, goal.el, W > 900 ? 1.1 : 1.05);} const e = clamp(S.open * 1.15); const s = e * e * (3 - 2 * e), o = {}; for (const i of 'xyzd') o[i] = ends.a[i] + (ends.b[i] - ends.a[i]) * s; return o;}
let follow = true, zoom = 1;
function aim(why) {
  if (!ready) return; if (why === 'new') {follow = true; zoom = 1;}
  if (!follow) return; let f;
  const P = S.place && PLACES.find(p => p.id === S.place), I = S.issue && ISSUES.find(p => p.id === S.issue);
  if (S.m === 'space') {
    if (P) {if (why === 'new') Object.assign(goal, turn(P.az, P.el)); const c = [P.at[0], P.at[1], P.at[2] * .45]; f = fit(ball(c, P.r), goal.az, goal.el);}
    else if (I) {if (why === 'new') Object.assign(goal, turn({A: -112, S: -140, T: -136}[I.k], 16)); f = fit(ball([I.at[0], I.at[1], I.at[2] * .7], I.k === 'A' ? 34 : I.k === 'T' ? 19 : 13), goal.az, goal.el);}
    else {if (why === 'new') Object.assign(goal, turn(...VIEWS.space())); f = fit(WHALE, goal.az, goal.el, 1.0);}
  } else {
    if (why === 'new' && !S.part) Object.assign(goal, turn(...VIEWS[S.k]()));
    if (S.part && S.near) {const e = S.part, c = en.at(e), r = Math.max(1.6, Math.hypot(...e.s) * .62); f = fit(ball(c, Math.min(r, 30)), goal.az, goal.el);} else f = frameOf(S.k);
  }
  Object.assign(goal, f); goal.d *= zoom; dirty = true;
}
const ball = (c, r) => [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(v => c.map((x, i) => x + v[i] * r));
const turn = (az, e) => ({az: cur.az + ((az - cur.az + 540) % 360 - 180), el: e});
function step(dt) {
  let move = 0; const c = W / 2, m = H / 2; goal.ox = c - (inset.l + (W - inset.r)) / 2; goal.oy = m - (inset.t + (H - inset.b)) / 2;
  const w = stiff; for (const k of KEYS) {const x = cur[k] - goal[k], e = Math.exp(-w * dt), v = vel[k], a = (v + w * x) * dt; cur[k] = goal[k] + (x + a) * e; vel[k] = (v - w * a) * e; const s = k === 'd' ? cur.d : /[xyz]/.test(k[0]) && k.length === 1 ? cur.d * .6 : /o/.test(k) ? 200 : 40; move = Math.max(move, Math.abs(cur[k] - goal[k]) / s, Math.abs(vel[k]) / s * .3);}
  const {f} = axesOf(cur.az, cur.el), C = en.cam; C.position.set(cur.x - f[0] * cur.d, cur.y - f[1] * cur.d, cur.z - f[2] * cur.d); const floor = S.m === 'space' ? 1.2 : en.assets[S.k] ? en.assets[S.k].js.origin[2] + en.assets[S.k].floor.position.z + .5 : 0; if (C.position.z < floor) C.position.z = floor;
  C.lookAt(cur.x, cur.y, cur.z); C.near = Math.max(.15, cur.d * .03); C.far = cur.d * 6 + 900; C.setViewOffset(W, H, cur.ox, cur.oy, W, H); C.updateMatrixWorld(); if (move > .0004) dirty = true; return move;
}

/* ---------- build the page ---------- */
document.title = t(UI.title) + (l === 0 ? '｜鯤海' : ' | KUNHAI');
const tags = $('#tags'), lines = $('#lines'), modes = $('#modes'), models = $('#models'), dock = $('#dock'), legend = $('#legend'), info = $('#info');
for (const m of ['space', 'explode', 'bim']) {const b = el('button', '', ic(m) + `<span>${t(UI.modes[m])}</span>`); b.type = 'button'; b.dataset.m = m; b.onclick = () => go({m, ...(m === 'space' ? {place: null, issue: null} : {})}); modes.append(b);}
for (const k of MODELS) {const b = el('button', 'pill', t(UI.models[k])); b.type = 'button'; b.dataset.k = k; b.onclick = () => go({k}); models.append(b);}
$('#stills').innerHTML = ic('pic'); $('#stills').setAttribute('aria-label', t(UI.stills)); $('#stills').onclick = () => still(0);
$('#home').innerHTML = ic('home'); $('#home').setAttribute('aria-label', t(UI.far)); $('#home').onclick = () => {S.near = false; if (S.m === 'space') go({place: null, issue: null, zone: null}); else {set({part: null}); aim('new');}};
$('#note').innerHTML = t(UI.note).replace(/[，,、].*/, '<i>$&</i>');

/* ---------- state changes: the address keeps the step, so the browser's back leads one step back ---------- */
const url = () => {const p = new URLSearchParams(); if (q0.get('lang')) p.set('lang', q0.get('lang')); if (S.m !== 'space') {p.set('m', S.m); p.set('k', S.k); if (S.iso) p.set('only', S.iso); if (S.part) p.set('part', S.part.id);} else {if (S.place) p.set('place', S.place); if (S.issue) p.set('open', S.issue);} const s = p.toString(); return location.pathname + (s ? '?' + s : '');};
function read() {const p = new URLSearchParams(location.search), m = p.get('m'); return {m: UI.modes[m] ? m : 'space', k: MODELS.includes(p.get('k')) ? p.get('k') : 'A', place: PLACES.some(x => x.id === p.get('place')) ? p.get('place') : null, issue: ISSUES.some(x => x.id === p.get('open')) ? p.get('open') : null, iso: p.get('only'), want: p.get('part')};}
function go(n, push = true) {
  const was = {m: S.m, k: S.k}; if (n.m && n.m !== S.m || n.k && n.k !== S.k) Object.assign(S, {part: null, near: false, iso: null, cut: '', cutv: 1, zone: null}, n.m && n.m !== 'space' ? {place: null, issue: null} : {}); Object.assign(S, n); if (S.issue) S.pins = 'issues'; else if (S.place) S.pins = 'places';
  if (push) history.pushState({n: (history.state?.n || 0) + 1}, '', url()); enter(was);
}
/* back in the site's frame first undoes the steps taken on this page */
document.addEventListener('kh-back', e => {if (history.state?.n > 0) {e.preventDefault(); history.back();}});
addEventListener('popstate', () => {const r = read(), was = {m: S.m, k: S.k}; Object.assign(S, {part: null, near: false, zone: null}, r); if (r.want) S.part = find(S.k, r.want); enter(was);});
/* small changes inside a step do not need a step of their own */
function set(n, keep = true) {Object.assign(S, n); if (keep) history.replaceState(history.state?.n ? history.state : {n: 0}, '', url()); paint(); panel(); dirty = true;}
const find = (k, id) => en.assets[k] && en.assets[k].els.find(e => e.id === id) || null;

let fades = [], run = null;
const show = {G: 0, A: 0, S: 0, T: 0};
async function enter(was = {}) {
  const need = S.m === 'space' ? ALL.space : [S.k], fresh = S.m !== was.m || S.k !== was.k; controls(); panel();
  /* the site opens as soon as the ground and the restaurant are here; the shrine and the tail join a moment later */
  const first = S.m === 'space' ? ['G', 'A'] : need; if (first.some(k => have[k] !== true)) {const m = S.m, k0 = S.k; await Promise.all(first.map(k => load(k))); if (first.some(k => have[k] !== true)) return; if (S.m !== m || S.k !== k0) return;}
  for (const k of need) if (have[k] !== true) load(k, true).then(() => join(k));
  if (S.want) {S.part = find(S.k, S.want); S.want = null; panel();}
  const on = S.m === 'space' ? ALL.space : [S.k]; if (fresh) {if (was.m !== 'explode' || S.m !== 'explode' || was.k !== S.k) {stop(); if (S.m !== 'explode') slideTo(0, was.m === 'explode' && was.k === S.k ? .9 : 0); else if (!S.part) {S.open = 0; en.open(S.k, 0); slideTo(1, calm.matches ? 0 : 5.2, 700);} else {S.open = 1; en.open(S.k, 1);}} for (const k of MODELS) if (k !== S.k || S.m === 'space') en.open(k, 0); sunFor();}
  fades = Object.keys(show).map(k => [k, show[k], on.includes(k) ? 1 : 0]).filter(f => f[1] !== f[2] && en.assets[f[0]]); fadeT = 0; for (const f of fades) if (f[2]) en.show(f[0], Math.max(.01, f[1]));
  en.u.uTech.value = S.m === 'bim' ? en.u.uTech.value : 0; paint(); measure(); stiff = 2.6; aim('new'); reveal(); dirty = true;
}
function join(k) {if (S.m !== 'space' || !en.assets[k] || show[k] > 0) return; for (const f of fades) {show[f[0]] = f[2]; en.show(f[0], f[2]);} fades = [[k, 0, 1]]; fadeT = 0; en.open(k, 0); en.show(k, .01); paint(); sunFor(); dirty = true;}
let fadeT = 1;
function sunFor() {if (S.m === 'space') en.light([38, 42, 0], 158); else {const A = en.assets[S.k], O = A.js.origin; en.light([O[0], O[1], O[2] + {A: 16, S: 6, T: 17}[S.k]], {A: 78, S: 27, T: 38}[S.k]);}}
const cutNow = () => {const on = S.m === 'bim' && S.cut, A = en.assets[S.k]; en.u.uCutOn.value = on ? 1 : 0; if (!on || !A) {en.shade(); return;} const b = boundsOf(S.k), i = S.cut === 'x' ? 0 : 1, sg = S.cut === 'x' ? 1 : -1, a = b[0][i], z = b[1][i], v = a + (z - a) * S.cutv, w = sg > 0 ? v : a + z - v; en.u.uCut.value.set(i ? 0 : sg, i ? sg : 0, 0, sg * w); en.shade(); dirty = true;};
/* which parts are solid, see-through, tinted or picked */
function paint() {
  if (!ready) return; const ks = S.m === 'space' ? MODELS : [S.k];
  for (const k of ks) {if (!en.assets[k]) continue; const sys = Object.fromEntries(SYS[k].map(s => [s[0], s])), iso = S.m !== 'space' && S.iso;
    en.look(k, e => {const on = !iso || e.sy === iso || e.la === iso, o = {}; if (S.part === e) o.pick = true; else if (!on) o.ghost = true; else if (S.m === 'bim' && S.xray && !S.part && !iso) o.ghost = e.sy === 'PV' || e.sy === 'SEC' || e.sy === 'GLS' || e.sy === 'weave' || e.sy === 'roof' || e.sy === 'BAS'; if (S.m === 'bim' && S.color !== 'mat' && !o.ghost) o.tint = S.color === 'sys' ? sys[e.sy][1] : STATC[sys[e.sy][2]]; return o;});}
  if (en.assets.G) en.look('G', e => ({pick: S.zone && e.item === 'Z.' + S.zone})); en.u.uPick.value.setRGB(...(S.m === 'bim' && S.color === 'stat' ? [1, .92, .72] : [.64, .006, .010])); cutNow(); grid(); dirty = true;
}

/* ---------- the slider of the exploded view ---------- */
function slideTo(to, sec = 0, wait = 0) {stop(); if (!sec) {S.open = to; en.open(S.k, to); knob(); aim(); return;} run = {from: S.open, to, sec: sec * Math.max(.25, Math.abs(to - S.open)), t: -wait / 1000}; knob(); dirty = true;}
const stop = () => {run = null;};
function knob() {const r = $('#amount'); if (!r) return; r.value = S.open * 1000; r.style.setProperty('--v', S.open * 100 + '%'); const b = $('#play'), out = (run ? run.to : S.open) > .5; b.innerHTML = ic(out ? 'fold' : 'play') + `<span>${t(out ? UI.back : UI.play)}</span>`; b.setAttribute('aria-label', t(out ? UI.back : UI.play));}

/* ---------- the tools at the lower edge ---------- */
const seg = (name, list, now, f) => {const g = el('div', 'seg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', name); for (const [v, n] of list) {const b = el('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', v === now()); b.onclick = () => {f(v); for (const c of g.children) c.setAttribute('aria-pressed', c === b);}; g.append(b);} return g;};
const toggle = (i, name, now, f) => {const b = el('button', 'round', ic(i) + `<span>${name}</span>`); b.type = 'button'; b.setAttribute('aria-label', name); b.setAttribute('aria-pressed', now()); b.onclick = () => {f(); b.setAttribute('aria-pressed', now());}; return b;};
function range(id, name, v, f) {const r = el('input'); r.type = 'range'; r.id = id; r.min = 0; r.max = 1000; r.value = v * 1000; r.style.setProperty('--v', v * 100 + '%'); r.setAttribute('aria-label', name); r.oninput = () => {r.style.setProperty('--v', r.value / 10 + '%'); f(r.value / 1000);}; return r;}
function controls() {
  for (const b of modes.children) b.setAttribute('aria-pressed', b.dataset.m === S.m); for (const b of models.children) b.setAttribute('aria-pressed', b.dataset.k === S.k); document.body.dataset.m = S.m; models.hidden = S.m === 'space'; dock.replaceChildren(); legend.replaceChildren(); legend.hidden = S.m !== 'bim';
  if (S.m === 'space') dock.append(seg(t(UI.places), [['places', t(UI.places)], ['issues', `${t(UI.issues)} <b>${ISSUES.length}</b>`]], () => S.pins, v => {S.pins = v; if (S.place || S.issue) go({place: null, issue: null}); else pinsNow(); dirty = true;}));
  if (S.m === 'explode') {const b = el('button', 'main'); b.type = 'button'; b.id = 'play'; b.onclick = () => {follow = true; slideTo((run ? run.to : S.open) > .5 ? 0 : 1, 5.2);}; dock.append(b, range('amount', t(UI.amount), S.open, v => {stop(); S.open = v; en.open(S.k, v); follow = follow || !S.near; aim(); knob(); dirty = true;})); knob();}
  if (S.m === 'bim') {
    dock.append(seg(t(UI.color), [['sys', t(UI.bySys)], ['stat', t(UI.byStat)], ['mat', t(UI.byMat)]], () => S.color, v => {S.color = v; S.iso = null; set({}); legendNow();}), toggle('eye', t(UI.xray), () => S.xray, () => set({xray: !S.xray})), toggle('cut', t(UI.cut), () => !!S.cut, () => {S.cut = S.cut === '' ? 'x' : S.cut === 'x' ? 'y' : ''; S.cutv = .6; cutbar(); cutNow(); if (S.cut) {Object.assign(goal, turn(S.cut === 'x' ? (tall() ? -48 : -30) : tall() ? -128 : -104, 14)); follow = true; stiff = 2.6; aim('same');}}));
    if (S.k === 'A') dock.append(toggle('axes', t(UI.axes), () => S.axes, () => set({axes: !S.axes}))); legendNow(); cutbar();
  }
  pinsNow(); measure();
}
function cutbar() {$('#cutbar')?.remove(); if (!S.cut) {measure(); return;} const r = range('cutbar', t(UI.cut), S.cutv, v => {S.cutv = v; cutNow();}); dock.append(r); measure();}
function legendNow() {
  legend.replaceChildren(); const A = en && en.assets[S.k], n = {}, list = S.color === 'stat' ? Object.keys(STAT).map(k => [k, STATC[k], t(STAT[k]), SYS[S.k].filter(s => s[2] === k).map(s => s[0])]) : SYS[S.k].map(s => [s[0], S.color === 'mat' ? null : s[1], t(s[3]), [s[0]]]);
  if (A) for (const e of A.els) n[e.sy] = (n[e.sy] || 0) + 1;
  for (const [k, c, name, sy] of list) {const num = sy.reduce((a, s) => a + (n[s] || 0), 0), b = el('button', 'item', `<i style="background:${c === null ? 'transparent;box-shadow:inset 0 0 0 1.5px #ffffff80' : hex(c)}"></i><span>${name}</span><em>${num || ''}</em>`); b.type = 'button'; if (S.color === 'stat') {b.disabled = !num; b.classList.add('still');} else {b.setAttribute('aria-pressed', S.iso === k); b.onclick = () => {set({iso: S.iso === k ? null : k, part: null}); legendNow();};} legend.append(b);}
}

/* ---------- the card about a part, a place or an open point ---------- */
const act = (n, f, kind = '') => {const b = typeof f === 'string' ? el('a', 'act ' + kind, n) : el('button', 'act ' + kind, n); if (typeof f === 'string') b.href = f + (f.includes('?') ? '&' : '?') + 'lang=' + L[l]; else {b.type = 'button'; b.onclick = f;} return b;};
const num = v => (v < .1 ? v.toFixed(3) : v.toFixed(2)).replace(/^-/, ''), chip = k => `<span class="chip ${k}">${t(STAT[k])}</span>`;
function panel() {
  info.replaceChildren(); const P = S.m === 'space' && PLACES.find(p => p.id === S.place), I = S.m === 'space' && ISSUES.find(p => p.id === S.issue), e = S.part, z = S.m === 'space' && S.zone; info.hidden = !(P || I || e || z); document.body.classList.toggle('card', !info.hidden); if (info.hidden) {measure(); return;}
  const top = el('div', 'top'), x = el('button', 'x', ic('close')), body = el('div', 'body'), acts = el('div', 'acts'); x.type = 'button'; x.setAttribute('aria-label', t(UI.close)); x.onclick = () => {if (P || I) go({place: null, issue: null}); else {const was = S.near; set({part: null, zone: null, near: false}); if (was) aim('same');}};
  if (P) {top.append(el('h2', '', t(P.n))); body.append(el('p', '', t(P.d))); if (P.k) acts.append(act(ic('explode') + t(UI.open), () => go({m: 'explode', k: P.k}), 'first'), act(ic('bim') + t(UI.bim), () => go({m: 'bim', k: P.k, iso: P.only || null}))); if (P.go) acts.append(act(t(P.go[1]), P.go[0]));}
  else if (I) {top.append(el('h2', '', chip('open') + t(I.n))); body.append(el('p', '', t(I.d))); if (I.go) acts.append(act(ic('bim') + t(UI.look), () => {const o = I.go[1]; go({m: I.go[0], k: I.k, iso: o.iso || null, axes: !!o.axes, color: o.stat ? 'stat' : 'sys', ...(o.cut ? {cut: o.cut, cutv: .55} : {})});}, 'first')); if (I.url) acts.append(act(t(UI.draw), I.url, 'first')); else if (I.k === 'A') acts.append(act(t(UI.draw), '/review/'));}
  else if (z) {top.append(el('h2', '', t(ZONES[z][0]))); acts.append(act(t(ZONES.go), ZONES[z][1], 'first'));}
  else {
    const k = e.asset, sy = SYS[k].find(s => s[0] === e.sy), la = layerOf(k, e.item), pos = where(k, e, l), A = en.assets[k], same = A.els.filter(o => o.item === e.item).length, row = (a, b) => b ? `<dt>${t(a)}</dt><dd>${b}</dd>` : '';
    top.append(el('h2', '', chip(sy[2]) + t(nameOf(e.item)))); if (la) body.append(el('p', '', t(la[3])));
    body.append(el('dl', '', row(UI.id, `<code>${e.id}</code>`) + row(UI.pos, pos) + row(UI.size, e.s.map(num).join(' × ') + ' ' + t(UI.m)) + row(UI.count, same + (t(UI.pcs) ? ' ' + t(UI.pcs) : '')) + row(UI.src, t(sy[5]))), el('p', 'why', t(sy[4])), el('p', 'small', t(UI.caveat)));
    acts.append(act(S.near ? t(UI.far) : t(UI.near), () => {S.near = !S.near; follow = true; zoom = 1; stiff = 3; aim('same'); panel();}, 'first'), act(ic('only') + (S.iso === e.sy || S.iso === e.la ? t(UI.allback) : t(UI.only)), () => {set({iso: S.iso ? null : S.m === 'explode' ? e.la : e.sy}); if (S.m === 'bim') legendNow();}));
    if (k === 'A') acts.append(act(t(UI.draw), '/review/'));
  }
  top.append(x); info.append(top, body, acts); info.scrollTop = 0; measure();
}

/* ---------- dots on the whale ---------- */
let pins = [];
function pinsNow() {
  for (const p of pins) p.n.remove(); pins = []; lines.replaceChildren(); if (S.m !== 'space') return;
  const list = S.pins === 'issues' ? ISSUES : PLACES; for (const p of list) {const n = el('button', 'pin' + (S.pins === 'issues' ? ' red' : ''), `<span>${t(p.n)}</span>`); n.type = 'button'; n.onclick = () => go(S.pins === 'issues' ? {issue: p.id, place: null, zone: null} : {place: p.id, issue: null, zone: null}); tags.append(n); const g = el('div', 'stem' + (S.pins === 'issues' ? ' red' : '')); tags.append(g); pins.push({p, n: {remove() {n.remove(); g.remove();}}, b: n, g, h: 30});}
  dirty = true;
}
const v3 = new T.Vector3(), put = p => {v3.set(...p).project(en.cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z];};
function placePins() {
  const sel = S.place || S.issue, done = [], lo = inset.t + 4; const a = pins.map(o => {const [x, y, z] = put(o.p.at); o.x = x; o.y = y; o.on = z < 1 && x > -40 && x < W + 40 && y > lo - 30 && y < H - 20; o.w ||= o.b.offsetWidth || 90; return o;}).sort((p, q) => q.y - p.y);
  for (const o of a) {
    const hide = !o.on || sel && o.p.id !== sel; o.b.classList.toggle('off', hide); o.g.classList.toggle('off', hide); if (hide) continue; let h = 26; const w = o.w, x = clamp(o.x, w / 2 + 8, W - w / 2 - 8);
    const free = h => !done.some(d => Math.abs(d[0] - x) < (d[2] + w) / 2 + 6 && Math.abs(d[1] - o.y + h) < 38); for (let i = 0; i < 14 && !free(h); i++) h += 20;
    if (o.y - h < lo + 16) {h = -30; for (let i = 0; i < 9 && !free(h); i++) h -= 20; if (o.y - h > H - inset.b) h = Math.max(20, o.y - lo - 20);} /* no room above: the name hangs below its point */ o.h += (h - o.h) * (calm.matches ? 1 : .18); if (Math.abs(h - o.h) > .5) dirty = true; done.push([x, o.y - h, w]); o.b.style.transform = `translate(${x.toFixed(1)}px,${(o.y - o.h).toFixed(1)}px) translate(-50%,-50%)`; const len = Math.max(0, Math.abs(o.h) - 18); o.g.style.transform = o.h < 0 ? `translate(${o.x.toFixed(1)}px,${(o.y + 2 * len).toFixed(1)}px) scaleY(-1)` : `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px)`; o.g.style.height = len + 'px';
  }
}
/* ---------- names of the layers beside the open model ---------- */
let marks = [], markKey = '';
function layerMarks() {
  const on = S.m === 'explode' && en.assets[S.k], key = on ? S.k : ''; if (key !== markKey) {
    for (const m of marks) {m.n.remove(); m.p.remove();} marks = []; markKey = key; if (on) LAYERS[S.k].forEach((y, i) => {const n = el('button', 'mark', `<span>${t(y[2])}</span>`); n.type = 'button'; n.onclick = () => {set({iso: S.iso === y[0] ? null : y[0], part: null}); dirty = true;}; tags.append(n); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); lines.append(p); const A = en.assets[S.k], els = A.els.filter(e => e.la === y[0]); marks.push({y, i, n, p, els, pts: null});});
  }
  if (!on) return; const see = clamp((S.open - .22) / .3), two = W > 900, A = en.assets[S.k], O = A.js.origin, L0 = [], R0 = [];
  for (const m of marks) {
    /* the far left and far right ends of every layer, from a few parts that stand furthest out */
    if (!m.pts) {const pk = new Set(); for (const s of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {let b = null, v = -1e9; for (const e of m.els) {const q = e.c[0] * s[0] + e.c[1] * s[1] + (Math.abs(s[0]) * e.s[0] + Math.abs(s[1]) * e.s[1]) / 2; if (q > v) {v = q; b = e;}} if (b) pk.add(b);} m.pts = [...pk];}
    let lx = 1e9, rx = -1e9, lp, rp; for (const e of m.pts) {const k = e.i * 4; for (const sx of [-.5, .5]) for (const sy of [-.5, .5]) {const q = put([O[0] + e.c[0] + A.move[k] + e.s[0] * sx, O[1] + e.c[1] + A.move[k + 1] + e.s[1] * sy, O[2] + e.c[2] + A.move[k + 2]]); if (q[0] < lx) {lx = q[0]; lp = q;} if (q[0] > rx) {rx = q[0]; rp = q;}}}
    m.w ||= m.n.offsetWidth || 80; m.right = S.k === 'T' ? /glow|jb|weave2|cw|leg|swing/.test(m.y[0]) : m.y[0] === 'wash' || m.i % 2 === 1; m.at = m.right ? rp : lp; if (S.k === 'T') {const hi = Math.max(...m.els.map(e => e.c[2])), e = m.top ||= m.els.filter(e => e.c[2] > hi - 1).map(e => [put([O[0] + e.c[0], O[1] + e.c[1], O[2] + e.c[2]])[0], e]).sort((a, b) => m.right ? b[0] - a[0] : a[0] - b[0])[0][1], k = e.i * 4, q = put([O[0] + e.c[0] + A.move[k], O[1] + e.c[1] + A.move[k + 1], O[2] + e.c[2] + A.move[k + 2]]), px = H / 2 / Math.tan(rad(en.cam.fov / 2)) / cur.d, hw = Math.min(Math.hypot(e.s[0], e.s[1]) / 2, 12) * px * .75; m.at = [q[0] + (m.right ? 1 : -1) * hw * .5, q[1]]; m.edge = q[0] + (m.right ? hw : -hw);} else m.edge = m.at[0]; /* the tail's layers are one or two big woven parts: the line goes into them */ (m.right ? R0 : L0).push(m); const dim = S.iso && S.iso !== m.y[0]; m.n.style.opacity = m.p.style.opacity = see * (dim ? .35 : 1); m.n.style.pointerEvents = see > .5 ? '' : 'none'; m.n.classList.toggle('on', S.iso === m.y[0]);
  }
  /* the tail's parts stand side by side when it is open: their outlines on the screen, so that no name covers one */
  const room = S.k !== 'T' ? [] : A.els.filter(e => !/SITE|SAF|PAD|LED-1$|FND/.test(e.item)).map(e => {const k = e.i * 4, q = put([O[0] + e.c[0] + A.move[k], O[1] + e.c[1] + A.move[k + 1], O[2] + e.c[2] + A.move[k + 2]]), px = H / 2 / Math.tan(rad(en.cam.fov / 2)) / cur.d, w = Math.hypot(e.s[0], e.s[1]) * px * .36, h = e.s[2] * px / 2; return [q[0] - w, q[0] + w, q[1] - h, q[1] + h];});
  for (const [list, right] of [[L0, 0], [R0, 1]]) {
    const gap = two ? 42 : 38, top = inset.t + 22, bot = H - inset.b - 16; list.sort((a, b) => a.at[1] - b.at[1]); list.forEach((m, i) => {const off = two ? 46 : 12; m.x = right ? Math.min(W - inset.r - m.w - 4, m.edge + off) : Math.max(inset.l + 2, m.edge - off - m.w); m.ty = Math.max(m.at[1] - 6, i ? list[i - 1].ty + gap : top); const b = solid[0]; if (b && m.x < b.right + 6 && m.x + m.w > b.left - 6 && m.ty - 18 < b.bottom + 4) m.ty = b.bottom + 22;}); for (let i = list.length - 1, lim = bot; i >= 0; i--) {if (list[i].ty > lim) list[i].ty = lim; lim = Math.min(lim, list[i].ty) - gap;}
    let prev = -1e9; for (const m of list) {let x = m.x; if (m.ty < prev + 32) m.ty = prev + 32; for (let n = 0; n < 6; n++) {const b = room.find(b => x < b[1] + 5 && x + m.w > b[0] - 5 && m.ty - 14 < b[3] && m.ty + 14 > b[2]); if (!b) break; x = right ? Math.min(W - inset.r - m.w - 4, b[1] + 12) : Math.max(inset.l + 2, b[0] - 12 - m.w);} {const b = solid[0]; if (b && x < b.right + 8 && x + m.w > b.left - 8 && m.ty - 18 < b.bottom + 6 && m.ty + 18 > b.top - 4) m.ty = b.bottom + 24;} prev = m.ty; for (const b of solid.slice(1)) if (b && x < b.right + 6 && x + m.w > b.left - 6 && m.ty - 17 < b.bottom + 2 && m.ty + 17 > b.top - 2) x = b.left - m.w - 7; m.n.style.transform = `translate(${x.toFixed(1)}px,${(m.ty - 18).toFixed(1)}px)`; const a = right ? x : x + m.w, k = right ? -1 : 1, in_ = right ? m.at[0] > a : m.at[0] < a; m.p.setAttribute('d', in_ ? `M${(x + m.w / 2).toFixed(1)} ${(m.ty + (m.at[1] > m.ty ? 15 : -15)).toFixed(1)}L${m.at[0].toFixed(1)} ${m.at[1].toFixed(1)}` : `M${a.toFixed(1)} ${m.ty.toFixed(1)}h${10 * k}L${m.at[0].toFixed(1)} ${m.at[1].toFixed(1)}`);}
  }
}
/* ---------- the axes of sheet A2-01, in the site's metres ---------- */
const AX = [40.29, 48.59, 56.59, 64.59, 72.59, 80.59, 88.59, 96.59, 101.59, 110.74, 119.89, 124.89], AY = [66.56, 75.16, 84.31, 93.46, 97.76]; let axes, axN = [];
function grid() {
  const on = S.m === 'bim' && S.k === 'A' && S.axes; if (on && !axes) {const p = []; for (const x of AX) p.push(x, 58.9, 1.06, x, 105.5, 1.06); for (const y of AY) p.push(29, y, 1.06, 136.5, y, 1.06); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); axes = new T.LineSegments(g, new T.LineBasicMaterial({color: 0xff6a5e, transparent: true, opacity: .9, depthTest: false})); axes.renderOrder = 20; en.scene.add(axes);}
  if (axes) axes.visible = on; for (const n of axN) n.n.remove(); axN = []; if (on) for (const [x, at] of [['84.60 ' + t(UI.m), [(40.29 + 124.89) / 2, 57, 1]], ['31.20 ' + t(UI.m), [138.5, 82.2, 1]], [t(UI.grid), [40.29, 107.5, 1]]]) {const n = el('div', 'dim', x); tags.append(n); axN.push({n, at});}
}

/* ---------- where the free part of the screen is ---------- */
function measure() {
  if (!W) return; const was = JSON.stringify(inset), B = n => {const e = $(n); return e && !e.hidden && e.getClientRects().length ? e.getBoundingClientRect() : null;}, d = B('#dock'), lg = B('#legend'), c = B('#info'), mo = B('#modes'), ms = B('#models'); solid = [ms, B('#home'), B('#stills')]; wide = W > 820; let top = Math.max(60, parseFloat(getComputedStyle(root).getPropertyValue('--kh-bar')) || 64) + 6, bot = 16, left = 14, right = 14;
  for (const r of [mo, W > 1140 ? null : ms]) if (r && r.top < H * .4) top = Math.max(top, r.bottom + 8); for (const r of [d, mo]) if (r && r.top > H * .5) bot = Math.max(bot, H - r.top + 8);
  if (lg) {if (lg.width < W * .5 && lg.height > 90) left = Math.max(left, lg.right + 10); else if (lg.top > H * .4) bot = Math.max(bot, H - lg.top + 6); else top = Math.max(top, lg.bottom + 6);}
  if (c) {if (c.width < W * .6) right = Math.max(right, W - c.left + 10); else bot = Math.max(bot, H - c.top + 10);}
  inset = {t: top, r: right, b: Math.min(bot, H * .62), l: left}; if (was !== JSON.stringify(inset)) aim('same');
}
function size() {const r = $('#c').getBoundingClientRect(); W = Math.round($('#c').clientWidth || r.width); H = Math.round($('#c').clientHeight || r.height); en.cam.fov = tall() ? 34 : 26; en.stretch = en.stretch || .84; en.size(W, H, dpr); for (const p of pins) p.w = 0; for (const m of marks) m.w = 0; measure(); aim('same'); if (S.m === 'explode' && en.assets[S.k]) en.open(S.k, S.open); dirty = true;}
let dpr = Math.min(devicePixelRatio || 1, 2);

/* ---------- fingers, mouse, keys ---------- */
const C = $('#c'), pt = new Map(); let tap = null, pinch = null, moved = 0;
const local = e => {const r = C.getBoundingClientRect(); return [(e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (H / r.height)];};
C.addEventListener('pointerdown', e => {C.setPointerCapture(e.pointerId); pt.set(e.pointerId, local(e)); lastTouch = performance.now(); if (pt.size === 1) {tap = [local(e), performance.now()]; moved = 0;} else {tap = null; pinch = null;} if (e.pointerType !== 'mouse') C.focus({preventScroll: true});});
C.addEventListener('pointermove', e => {
  if (!pt.has(e.pointerId)) return; const a = pt.get(e.pointerId), b = local(e), dx = b[0] - a[0], dy = b[1] - a[1]; pt.set(e.pointerId, b); lastTouch = performance.now(); stiff = 13; dirty = true;
  if (pt.size === 1) {moved += Math.abs(dx) + Math.abs(dy); if (moved < 6) return; if (e.buttons & 2 || e.shiftKey) pan(dx, dy); else {goal.az -= dx * .26; goal.el = clamp(goal.el + dy * .2, 1.5, 86);}}
  else {const p = [...pt.values()], dd = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]), mx = (p[0][0] + p[1][0]) / 2, my = (p[0][1] + p[1][1]) / 2; if (pinch) {scale(pinch[0] / dd); pan(mx - pinch[1], my - pinch[2]);} pinch = [dd, mx, my];}
});
const pan = (dx, dy) => {follow = false; const {r, u} = axesOf(goal.az, goal.el), k = goal.d * 2 * Math.tan(rad(en.cam.fov / 2)) / H; ['x', 'y', 'z'].forEach((a, i) => {goal[a] -= r[i] * dx * k - u[i] * dy * k;}); goal.z = clamp(goal.z, -6, 90); goal.x = clamp(goal.x, -140, 210); goal.y = clamp(goal.y, -90, 170);};
const scale = f => {const d = clamp(goal.d * f, 3, 900); zoom *= d / goal.d; goal.d = d; stiff = 11; dirty = true;};
const up = e => {if (!pt.delete(e.pointerId)) return; pinch = null; if (tap && moved < 8 && performance.now() - tap[1] < 500 && e.type === 'pointerup') touchAt(tap[0]); tap = null;};
C.addEventListener('pointerup', up); C.addEventListener('pointercancel', up); C.addEventListener('contextmenu', e => e.preventDefault()); C.addEventListener('wheel', e => {e.preventDefault(); lastTouch = performance.now(); scale(Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * .0011));}, {passive: false});
C.addEventListener('dblclick', e => {if (S.part) {S.near = true; follow = true; zoom = 1; stiff = 3; aim('same'); panel();} else scale(.6);});
C.addEventListener('keydown', e => {const k = e.key; stiff = 6; if (k === 'ArrowLeft') goal.az -= 9; else if (k === 'ArrowRight') goal.az += 9; else if (k === 'ArrowUp') goal.el = clamp(goal.el + 6, 1.5, 86); else if (k === 'ArrowDown') goal.el = clamp(goal.el - 6, 1.5, 86); else if (k === '+' || k === '=') scale(.85); else if (k === '-') scale(1.18); else return; lastTouch = performance.now(); dirty = true; e.preventDefault();});
addEventListener('keydown', e => {if (e.key === 'Escape' && !info.hidden && !$('dialog[open]')) info.querySelector('.x').click();});
function touchAt([x, y]) {
  if (!ready) return; const h = en.pick(x, y, S.m === 'space' ? ['A', 'S', 'T', 'G'] : [S.k], touch.matches ? 14 : 5);
  if (S.m === 'space') {
    if (!h) return; if (h.asset === 'G') {const z = h.item[0] === 'Z' && h.item.slice(2); if (z && ZONES[z]) {if (S.place || S.issue) go({place: null, issue: null}); set({zone: z}, false);} else if (S.zone) set({zone: null}, false); return;}
    const id = h.asset === 'A' ? 'rest' : h.asset === 'T' ? 'tail' : {gate1: 'gate1', gate2: 'gate2', wash: 'wash'}[h.sy] || 'shrine'; if (S.place !== id) go({place: id, issue: null, zone: null}); return;
  }
  if (!h) {if (S.part) set({part: null}); return;} const first = !S.part; S.part = h === S.part ? null : h; if (S.near) follow = false; if (first && S.part) history.pushState({n: (history.state?.n || 0) + 1}, '', url()); else history.replaceState(history.state?.n ? history.state : {n: 0}, '', url()); paint(); panel(); dirty = true;
}

/* ---------- still pictures ---------- */
const dlg = $('#pictures'); let si = 0;
function still(i) {si = (i + STILLS.length) % STILLS.length; const [f, n] = STILLS[si], im = dlg.querySelector('img'); im.src = BASE + 'stills/' + f + '.webp'; im.alt = t(n); dlg.querySelector('p').textContent = t(n) + `　${si + 1} / ${STILLS.length}`; if (!dlg.open) dlg.showModal();}
{const b = dlg.querySelectorAll('button'); [['prev', UI.prev, () => still(si - 1)], ['next', UI.next, () => still(si + 1)], ['close', UI.close, () => dlg.close()]].forEach(([i, n, f], k) => {b[k].innerHTML = ic(i); b[k].setAttribute('aria-label', t(n)); b[k].onclick = f;}); dlg.onclick = e => {if (e.target === dlg) dlg.close();}; dlg.onkeydown = e => {if (e.key === 'ArrowLeft') still(si - 1); if (e.key === 'ArrowRight') still(si + 1);}; let x0 = null; dlg.addEventListener('pointerdown', e => {x0 = e.clientX;}); dlg.addEventListener('pointerup', e => {if (x0 !== null && Math.abs(e.clientX - x0) > 50) still(si + (e.clientX < x0 ? 1 : -1)); x0 = null;});}

/* ---------- loading ---------- */
const BYTES = (window.khBim && window.khBim.bytes) || {A: 1.75e6, S: 1.05e6, T: .95e6, G: 2.87e6}, got = {};
function bar() {const ks = Object.keys(got), all = ks.reduce((a, k) => a + BYTES[k], 0), n = ks.reduce((a, k) => a + Math.min(got[k], BYTES[k]), 0), p = all ? n / all : 0; const b = $('#load'); b.hidden = !ks.length || gone; b.style.setProperty('--p', p); if (!b.classList.contains('bad')) b.querySelector('span').textContent = t(UI.loading) + ' ' + Math.round(p * 100) + '%';}
/* quiet: fetched ahead, nobody waits for it, so a failure is not shown; it is tried again when the model is asked for */
let asked = '';
async function load(k, quiet) {
  if (have[k] === true) return; if (!quiet) {asked = k; $('#load').classList.remove('bad'); $('#load').classList.add('wait');} if (have[k]) return have[k]; got[k] = 0; $('#load').hidden = false; bar();
  have[k] = en.load(k, 'data/', n => {got[k] = n; bar();}).then(A => {const seen = {}; for (const e of A.els) {if (k !== 'G') {e.sy = sysOf(k, e.item); const y = layerOf(k, e.item); e.la = y && y[0];} const b = (k === 'A' ? e.item : 'KH-' + e.item.replace('.', '-').toUpperCase()) + (e.tag ? '/' + e.tag : ''), n = seen[b] = (seen[b] || 0) + 1; e.id = b; e.n = n;} for (const e of A.els) if (seen[e.id] > 1) e.id += '-' + String(e.n).padStart(3, '0'); en.show(k, 0); show[k] = 0; have[k] = true; delete got[k]; bar(); if (k === asked) $('#load').classList.remove('wait'); if (!Object.keys(got).length) $('#load').hidden = true; ready = true;}).catch(e => {console.error(e); delete got[k]; delete have[k]; if (k !== asked) return; const b = $('#load'); b.hidden = false; b.classList.add('bad'); b.querySelector('span').textContent = t(UI.fail);});
  return have[k];
}
let shown = false;
function reveal() {if (shown) return; shown = true; Object.assign(cur, goal); if (S.m === 'space' && !calm.matches && !S.place && !S.issue) Object.assign(cur, {az: goal.az - (tall() ? 26 : 34), el: 9, d: goal.d * .72}); stiff = 1.15; document.body.classList.add('live'); setTimeout(() => $('#poster')?.remove(), 1600);}

/* ---------- every frame ---------- */
let last = 0, slow = 0, count = 0, ambient = 0, shadeAt = 0;
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden || !ready) {last = now; return;} const dt = Math.min(.05, (now - last) / 1000 || .016), raw = now - last; last = now; en.time += dt; const still_ = calm.matches, tail = S.m === 'space' || S.k === 'T';
  if (run) {run.t += dt; if (run.t > 0) {const p = clamp(run.t / run.sec); S.open = run.from + (run.to - run.from) * p; en.open(S.k, S.open); aim(); knob(); if (p >= 1) {run = null; knob();}} dirty = true;}
  if (fadeT < 1) {fadeT = Math.min(1, fadeT + dt / (still_ ? .01 : .9)); for (const [k, a, b] of fades) {show[k] = a + (b - a) * fadeT; en.show(k, show[k]);} en.shade(); dirty = true;}
  const tech = S.m === 'bim' && S.color !== 'mat' ? .86 : 0, u = en.u.uTech; if (Math.abs(u.value - tech) > .002) {u.value += (tech - u.value) * Math.min(1, dt * 5); dirty = true;}
  /* idle: the picture turns very slowly, the tail sways and the lake moves */
  const idle = now - lastTouch; if (!still_ && !run && idle > 14000 && !S.part && !S.place && !S.issue && !S.zone && S.m !== 'bim' && !dlg.open) {stiff = Math.min(stiff, 2); goal.az += dt * (.9 * Math.min(1, (idle - 14000) / 4000)); if (follow && Math.floor(now / 250) !== Math.floor((now - raw) / 250)) aim('same');}
  if (!still_ && tail) {const w = en.time * Math.PI / 4, k = (1 - S.open) * (S.m === 'bim' ? 0 : .8); en.bend(.122 * k * Math.sin(w), .279 * k * Math.sin(w - 1.309));      /* 7 and 16 degrees in 8 seconds, the flukes 75 degrees later: the figures of the tail's design */} else en.bend(0, 0);
  const m = step(dt); if (!still_ && (tail || S.m === 'space')) {ambient += dt; if (ambient > (low ? .045 : .024)) {ambient = 0; dirty = true;}}
  if (!dirty) return; dirty = false; if (m > .0004 || run) dirty = true; if (en.r.shadowMap.needsUpdate && (run || fadeT < 1) && now - shadeAt < (low ? 110 : 45)) en.r.shadowMap.needsUpdate = false; else if (en.r.shadowMap.needsUpdate) shadeAt = now; if (!run && fadeT >= 1 && shadeAt && now - shadeAt < 400 && !en.settled) {en.shade(); en.settled = true;} if (run) en.settled = false;
  for (const k in en.assets) if (en.assets[k].floor) en.assets[k].floor.visible = k === 'G' || S.m !== 'space';      // on the site the models stand on its ground, not on their own studio floor
  en.draw(); if (S.m === 'space') placePins(); layerMarks(); for (const a of axN) {const q = put(a.at); a.n.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%)`;}
  /* a slow device gets fewer pixels, not fewer parts */
  if (raw > 4 && raw < 250) {slow += raw; if (++count >= 24) {const avg = slow / count; slow = count = 0; if ((m > .002 || run) && avg > 34 && dpr > 1) {dpr = Math.max(1, dpr * .82); en.size(W, H, dpr);}}}
}

/* ---------- start ---------- */
(async () => {
  Object.assign(S, read()); if (S.issue) S.pins = 'issues'; controls(); panel();
  low = touch.matches && Math.min(screen.width, screen.height) < 900;
  try {en = new Engine(C, {low, plan: q0.has('plan')});} catch (e) {console.error(e); document.body.classList.add('nogl'); const b = $('#load'); b.hidden = false; b.classList.add('bad'); b.querySelector('span').textContent = t(UI.nogl); modes.hidden = dock.hidden = models.hidden = true; $('#stills').classList.add('big'); return;}
  C.addEventListener('webglcontextlost', e => {e.preventDefault(); location.reload();}, {once: true});
  size(); new ResizeObserver(size).observe(C); addEventListener('orientationchange', () => setTimeout(size, 250)); requestAnimationFrame(frame); await enter({}); lastTouch = performance.now(); window.khBimReady = true;
  if (S.m === 'bim') legendNow();
  /* the other models come quietly afterwards, so that changing is instant */
  if (!navigator.connection?.saveData) setTimeout(async () => {for (const k of ['A', 'S', 'T', 'G']) await load(k, true);}, 2500);
})();
window.khBimState = S; window.khBimEngine = () => en;
