/* KŪKŪ: a humpback calf of glass and light, the guide of 鯤海. One file, no models or pictures to load, no library. Made 2027-01-02. How to use it: KUKU.md.
   Parts: 1 body, 2 look, 3 bones, 4 bubbles and ripple, 5 how it swims, 6 motions, 7 putting it on a page. */
(() => {
'use strict';
/* KUKU 1: the body. A humpback calf, 2 units long. +x nose, +y up, +z its right side. Everything is drawn from curves, so no model file has to be loaded. */
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, ease = (a, b, x) => (x = clamp((x - a) / (b - a)), x * x * (3 - 2 * x));
const curve = P => x => {                       // smooth line through [x, y] points, x falling; never overshoots between two points
  let i = 0; const n = P.length - 1; while (i < n - 1 && x < P[i + 1][0]) i++;
  const s = j => j <= 0 || j >= n ? (j <= 0 ? (P[1][1] - P[0][1]) / (P[1][0] - P[0][0]) : (P[n][1] - P[n - 1][1]) / (P[n][0] - P[n - 1][0])) : (() => {const a = (P[j][1] - P[j - 1][1]) / (P[j][0] - P[j - 1][0]), b = (P[j + 1][1] - P[j][1]) / (P[j + 1][0] - P[j][0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b);})();
  const [x0, y0] = P[i], [x1, y1] = P[i + 1], h = x1 - x0, t = clamp((x - x0) / h), a = s(i) * h, b = s(i + 1) * h;
  return y0 + t * (a + t * (3 * (y1 - y0) - 2 * a - b + t * (a + b - 2 * (y1 - y0))));
};
const plump = P => P.map(([x, y]) => [x < .2 ? .2 + (x - .2) * .9 : x, y * 1.16]);
const TOP = curve(plump([[1, -.012], [.985, .022], [.95, .05], [.86, .092], [.7, .148], [.56, .202], [.44, .236], [.25, .268], [.02, .278], [-.2, .252], [-.38, .212], [-.55, .15], [-.72, .092], [-.86, .058], [-1, .03]]));
const LOW = curve(plump([[1, -.03], [.985, -.085], [.95, -.135], [.86, -.208], [.72, -.27], [.55, -.312], [.35, -.322], [.1, -.298], [-.15, -.232], [-.4, -.15], [-.62, -.092], [-.8, -.058], [-1, -.03]]));
const WIDE = curve(plump([[1, .004], [.985, .062], [.95, .1], [.86, .15], [.7, .202], [.5, .256], [.3, .282], [.05, .27], [-.2, .218], [-.42, .152], [-.62, .096], [-.78, .062], [-.9, .046], [-1, .03]]));
const WAIST = curve(plump([[1, -.02], [.9, -.03], [.6, -.035], [.3, -.03], [0, -.005], [-.4, .02], [-1, 0]]));
const LIPS = curve([[1, -.018], [.93, -.012], [.8, .008], [.65, .03], [.52, .034], [.43, .008], [.37, -.045], [.33, -.075], [-1, -.075]].map(([x, y]) => [x, y * 1.16]));
const EYE = [.41, .062], EYE_R = .054;

function section(x, v) {                         // v: 0 back, 1 belly; one side only
  const t = TOP(x), b = LOW(x), w = WIDE(x), y0 = WAIST(x), a = v * Math.PI, c = Math.cos(a), s = Math.sin(a), head = ease(.3, .6, x), e = c > 0 ? mix(1, .9, head) : 1;
  let y = y0 + (c > 0 ? (t - y0) * c ** e : (b - y0) * (-c) ** mix(1, .86, head)), z = w * s ** mix(1, c > 0 ? .86 : .8, head);
  return [x, y, z];
}
function lipAngle(x) {let a = .05, b = .95; const y = LIPS(x); for (let i = 0; i < 22; i++) {const m = (a + b) / 2; section(x, m)[1] > y ? a = m : b = m;} return (a + b) / 2;}
function skin(x, v, vm) {                        // the section with lips, jaw, brow and eye socket pushed out or in
  const p = section(x, v), y0 = WAIST(x), r = Math.hypot(p[1] - y0, p[2]) || 1, mouth = ease(.345, .46, x) * (1 - ease(.95, .995, x)), d = (v - vm) * Math.PI;
  let out = 0;
  out += mouth * (.011 * Math.exp(-(((d + .13) / .11) ** 2)) + .02 * ease(0, .1, d) * (1 - ease(.5, 1.25, d)) - .019 * Math.exp(-((d / .028) ** 2)));
  const ex = x - EYE[0], ey = p[1] - EYE[1], e = Math.hypot(ex, ey * 1.25); if (p[2] > 0) out += .032 * Math.exp(-((e / .1) ** 2)) - .016 * Math.exp(-((e / .045) ** 2)) + .01 * Math.exp(-(((Math.hypot(ex, (ey - .062) * 1.6)) / .06) ** 2));
  out += .012 * Math.exp(-(((x - .5) / .05) ** 2)) * Math.exp(-((v / .09) ** 2));                          // blowholes
  out += .006 * ease(.6, .8, x) * Math.exp(-((v / .05) ** 2));                                             // ridge along the head
  return [x, p[1] + (p[1] - y0) / r * out, p[2] + p[2] / r * out];
}
const JOINT = [.25, .07, -.1, -.26, -.41, -.55, -.67, -.78];    // where the spine bends; bone 0 is the head and chest, bone n hangs behind joint n
const BONE = {finR: 9, finL: 12, flukeR: 15, flukeL: 16, jaw: 17, n: 18};
const SHOULDER = [.27, -.15, .245], FIN = {len: .7, dir: [-.52, -.34, .78]};

function build(q = 1) {
  const P = [], N = [], U = [], K = [], B = [], F = [];      // place, normal, [u, v], part, [bone a, bone b, weight of b], triangles
  const spine = x => {for (let i = JOINT.length - 1; i >= 0; i--) {const h = i ? .085 : .08; if (x < JOINT[i] + h) {if (i < JOINT.length - 1 && x < JOINT[i + 1] + .085) continue; return [i, i + 1, 1 - ease(JOINT[i] - h, JOINT[i] + h, x)];}} return [0, 0, 0];};
  const grid = (rows, cols, at, part, bone, wrap, flip, info) => {
    const o = P.length / 3, G = [], Q = (i, j) => G[clamp(i, 0, rows)][wrap ? (j % cols + cols) % cols : clamp(j, 0, cols)];
    for (let i = 0; i <= rows; i++) {G.push([]); for (let j = 0; j <= cols; j++) G[i].push(at(i, j));}
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
      const p = G[i][j], a = Q(i + 1, j), b = Q(i - 1, j), c = Q(i, j + 1), d = Q(i, j - 1), x = a.map((e, n) => e - b[n]), y = c.map((e, n) => e - d[n]);
      let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]].map(e => flip ? e : -e); let l = Math.hypot(...n); if (l < 1e-9) {const q = i ? G[i - 1][j] : G[1][j]; n = p.map((e, k) => e - q[k]); l = Math.hypot(...n) || 1;} n = n.map(e => e / l);
      if (info.fix) n = info.fix(n, i, j, p) || n;
      P.push(...p); N.push(...n); U.push(...info.uv(i, j, p)); K.push(part); B.push(...bone(p, i, j));
      if (i < rows && j < cols) {const A = o + i * (cols + 1) + j, C = A + cols + 1; flip ? F.push(A, C, A + 1, A + 1, C, C + 1) : F.push(A, A + 1, C, A + 1, C + 1, C);}
    }
  };
  /* body: one side, then its mirror */
  const R = Math.round(84 * q), up = Math.round(13 * q), low = Math.round(13 * q), M = up + 4 + low, X = i => 1 - 1.865 * (i / R) ** 1.42, VM = []; for (let i = 0; i <= R; i++) VM.push(lipAngle(X(i)));
  const V = (i, j) => {const m = VM[i], g = .011; return j <= up ? m * (1 - (1 - j / up) ** 1.15) - g * (j / up) : j < up + 4 ? m - g + 2 * g * (j - up) / 4 : m + g + (1 - m - g) * ((j - up - 4) / low) ** 1.05;};
  for (const s of [1, -1]) grid(R, M, (i, j) => {if (!i) return [1, LIPS(1), 0]; const p = skin(X(i), V(i, j), VM[i]); return [p[0], p[1], p[2] * s];}, 0,
    p => {const x = p[0]; if (x > .335) return [0, BONE.jaw, 0]; return spine(x);}, false, s > 0, {
      uv: (i, j) => [X(i), V(i, j) - VM[i]], fix: (n, i, j) => {if (i === 0) return [1, 0, 0]; if (j === 0 || j === M) {const l = Math.hypot(n[0], n[1]); return [n[0] / l, n[1] / l, 0];}}});
  for (let k = 0; k < K.length; k++) {const x = P[3 * k], d = U[2 * k + 1]; if (x > .335) B[3 * k + 2] = ease(.335, .47, x) * ease(-.001, .009, d) * (1 - .25 * ease(.75, 1, x) * 0);}
  /* wings: a closed airfoil ring carried along a span */
  const wing = (span, ring, at, part, bone, flip, uv) => grid(span, ring, (i, j) => at(i / span, j / ring), part, bone, true, flip, {uv});
  const foil = (c, k = 1) => 2.96 * (.2969 * Math.sqrt(c) - .126 * c - .3516 * c * c + .2843 * c ** 3 - .1015 * c ** 4) * k;
  const chord = a => {const c = .5 - .5 * Math.cos(a * 2 * Math.PI); return [c, a < .5 ? 1 : -1];};
  const len = Math.hypot(...FIN.dir), D = FIN.dir.map(e => e / len);
  for (const s of [1, -1]) {
    const at = (u, a) => {
      const [c, side] = chord(a), flare = (1 - ease(0, .2, u)) ** 1.5, tip = Math.sqrt(Math.max(0, 1 - Math.max(0, (u - .72) / .28) ** 2.4)), w = (mix(.15, .172, ease(.1, .35, u)) * (1 - .36 * ease(.35, 1, u)) + .05 * flare) * Math.max(.03, tip);
      const bump = .0065 * Math.sin(u * 34) * ease(.18, .3, u) * (1 - ease(.9, 1, u)) * ease(.35, 0, c), back = -.16 * u * u - .02 * Math.sin(u * 9) * ease(.5, 1, c) * .25, th = (mix(.052, .016, u ** .7) + .05 * flare) * tip ** .5;
      const along = -.045 + FIN.len * u, cx = .5 * w - c * w + bump + back + .02, y = side * foil(c, th) + .03 * u * (1 - u);
      /* span D; chord in the plane of D and x; thickness across */
      const ch = [1 - D[0] * D[0], -D[0] * D[1], -D[0] * D[2]], cl = Math.hypot(...ch), C = ch.map(e => e / cl), T = [D[1] * C[2] - D[2] * C[1], D[2] * C[0] - D[0] * C[2], D[0] * C[1] - D[1] * C[0]], up = T[1] < 0 ? -1 : 1;
      const p = [0, 1, 2].map(n => SHOULDER[n] + D[n] * along + C[n] * cx + T[n] * up * y); return [p[0], p[1], p[2] * s];
    };
    const b = s > 0 ? BONE.finR : BONE.finL;
    wing(Math.round(30 * q), Math.round(22 * q), at, 1, (p, i) => {const u = i / Math.round(30 * q); return u < .1 ? [0, b, ease(-.02, .1, u)] : u < .55 ? [b, b + 1, ease(.25, .5, u)] : [b + 1, b + 2, ease(.56, .84, u)];}, s < 0, (i, j, p) => {const [c, side] = chord(j / Math.round(22 * q)); return [i / Math.round(30 * q), c * side];});
  }
  {/* flukes: one wing across, notch in the middle */
    const lead = curve([[1, -1.125], [.97, -1.08], [.85, -.975], [.65, -.875], [.4, -.8], [.15, -.745], [0, -.72]]), trail = curve([[1, -1.14], [.95, -1.13], [.8, -1.075], [.6, -1.03], [.4, -1.02], [.2, -1.0], [.08, -.945], [0, -.9]]), S = Math.round(40 * q), r = Math.round(18 * q);
    const at = (t, a) => {const z = 2 * t - 1, u = Math.abs(z), [c, side] = chord(a), l = lead(u), e = trail(u) + .005 * Math.sin(u * 46) * ease(.15, .3, u) * (1 - ease(.85, 1, u)), x = mix(l, e, c), th = mix(.04, .009, u ** .6) * (1 - ease(.93, 1, u) * .8); return [x, side * foil(c, th) + .05 * u * u - .012, z * .52];};
    wing(S, r, at, 1.2, p => {const u = Math.abs(p[2]) / .52; return [8, p[2] > 0 ? BONE.flukeR : BONE.flukeL, ease(.25, .8, u)];}, false, (i, j) => {const [c, side] = chord(j / r); return [Math.abs(2 * i / S - 1), c * side];});
  }
  {/* dorsal fin on its hump */
    const S = Math.round(12 * q), r = Math.round(14 * q);
    const at = (u, a) => {const [c, side] = chord(a), w = mix(.2, .035, u ** .75) * Math.sqrt(1 - .9 * u ** 3), x = -.27 - .1 * u - .035 * u * u + .06 * (1 - u) - c * w + .02; return [x, TOP(clamp(x, -1, 1)) * (1 - u) * .93 + u * (TOP(-.34) + .08) + .012 * u, side * foil(c, mix(.042, .008, u))];};
    wing(S, r, at, 1.1, p => spine(p[0]), true, (i, j) => {const [c, side] = chord(j / r); return [i / S, c * side];});
  }
  /* eyes: small domes; u, v run over the disc */
  for (const s of [1, -1]) {
    let a = .05, b = .95; for (let i = 0; i < 22; i++) {const m = (a + b) / 2; skin(EYE[0], m, lipAngle(EYE[0]))[1] > EYE[1] ? a = m : b = m;}
    const vm = lipAngle(EYE[0]), c = section(EYE[0], a), d1 = section(EYE[0] + .01, a), d2 = section(EYE[0], a + .01), x = d1.map((e, n) => e - c[n]), y = d2.map((e, n) => e - c[n]);
    let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; let l = Math.hypot(...n); n = n.map(e => e / l * (n[2] < 0 ? -1 : 1)); n = [n[0] + .42, n[1] + .07, n[2]]; l = Math.hypot(...n); n = n.map(e => e / l);
    const f0 = [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]], fl = Math.hypot(...f0), f = f0.map(e => e / fl), u = [n[1] * f[2] - n[2] * f[1], n[2] * f[0] - n[0] * f[2], n[0] * f[1] - n[1] * f[0]], us = u[1] < 0 ? -1 : 1, o = c.map((e, k) => e - n[k] * EYE_R * .42 + [.0, .0, .012][k]);
    const A = Math.round(9 * q), C = Math.round(24 * q);
    grid(A, C, (i, j) => {const r = i / A * 1.35, t = j / C * 2 * Math.PI, sx = Math.sin(r) * Math.cos(t), sy = Math.sin(r) * Math.sin(t), sz = Math.cos(r), p = o.map((e, k) => e + EYE_R * (f[k] * sx + u[k] * us * sy + n[k] * sz)); return [p[0], p[1], p[2] * s];}, 2, () => [0, 0, 0], false, s > 0, {uv: (i, j) => {const r = Math.sin(i / A * 1.35), t = j / C * 2 * Math.PI; return [r * Math.cos(t), r * Math.sin(t)];}, fix: (_, i, j, p) => [0, 1, 2].map(k => (p[k] - (k === 2 ? o[k] * s : o[k])) / EYE_R)});
  }
  return {P: new Float32Array(P), N: new Float32Array(N), U: new Float32Array(U), K: new Float32Array(K), B: new Float32Array(B), F: new Uint16Array(F), count: F.length};
}

/* KUKU 2: how it looks. Skin of the mother whale, made of glass: the sea picture is bent through the body, the water's light runs over its back. */
const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in float aK; layout(location=4) in vec3 aB;
uniform vec4 bone[54]; uniform mat4 view, proj; uniform mat4 root; uniform mat3 turn;
centroid out vec3 vN, vA, vP, vW; centroid out vec2 vU; flat out float vK;
vec3 by(int i, vec4 p){return vec3(dot(bone[i*3], p), dot(bone[i*3+1], p), dot(bone[i*3+2], p));}
void main(){
  int a = int(aB.x + .5), b = int(aB.y + .5); float w = aB.z;
  vec3 p = mix(by(a, vec4(aP, 1.)), by(b, vec4(aP, 1.)), w), n = mix(by(a, vec4(aN, 0.)), by(b, vec4(aN, 0.)), w), x = mix(by(a, vec4(1., 0., 0., 0.)), by(b, vec4(1., 0., 0., 0.)), w);
  vec4 q = root * vec4(p, 1.); vW = q.xyz; vN = turn * n; vA = turn * x; vP = aP; vU = aU; vK = aK; gl_Position = proj * (view * q);
}`;
const FRAG = `#version 300 es
precision highp float;
centroid in vec3 vN, vA, vP, vW; centroid in vec2 vU; flat in float vK; out vec4 o;
uniform sampler2D sea, web, veil; uniform vec4 map; uniform vec2 res; uniform vec3 eye, sun; uniform float time, talk, lid, haze, open, size; uniform vec2 look; uniform float solid, joy, fade, unit;
float ss(float a, float b, float x){return smoothstep(a, b, x);}
vec3 through(vec2 at, float far){at = clamp(at, .004, .996) * map.xy + map.zw; return textureLod(sea, at, far).rgb;}
void main(){
  vec3 N = normalize(vN), V = normalize(eye - vW), A = normalize(vA), P = vP; float side = sign(P.z), k = vK, x = vU.x, d = vU.y;
  vec2 at = gl_FragCoord.xy / res; bool body = k < .5, lens = k > 1.5, wing = !body && !lens;
  vec2 w1 = wing ? vec2(vU.x * .55, abs(vU.y) * .2 + k) : P.xy * vec2(1.1, 1.3) + P.z * .37, w2 = wing ? w1 * 2.3 + .4 : P.xz * 3.1 + P.y * 1.7, w3 = wing ? w1 * 4.7 : P.xy * 6.3 + P.zx * 2.9;
  vec4 n1 = texture(web, w1), n2 = texture(web, w2), n3 = texture(web, w3);
  float spot = n1.g * .6 + n2.g * .4, grain = n3.b;
  vec3 T = normalize(cross(A, N)) * side; float groove = 0., folds = 0., lip = 0., pale, rough = 0.;
  if (body) {
    /* throat: long folds from the chin to the belly */
    float in1 = ss(.03, .07, d) * ss(-.12, .12, x) * (1. - ss(.9, .985, x)), f = atan(abs(P.z), -(P.y + .04)) * 7.6 + .35 * sin(x * 4.), w = fract(f) - .5, e = fwidth(f);
    folds = in1; groove = in1 * (1. - ss(.07, .2 + e, abs(w))) * (1. - ss(.25, .6, e)); N = normalize(N + T * in1 * (1. - ss(.25, .6, e)) * sign(w) * ss(.0, .1, abs(w)) * (1. - ss(.12, .34, abs(w))) * .55);
    lip = ss(.35, .44, x) * (1. - ss(.0035, .011, abs(d))) ;
    pale = ss(.03, .2, d + (spot - .5) * .34 - .05 * ss(.1, -.5, x) - .03 + .05 * (1. - ss(.35, .9, x)));
    pale *= 1. - ss(.86, .95, x);
    float bump = ss(.5, .7, x) * (1. - ss(-.04, .02, d)) * n2.b; rough = bump;
  } else pale = k < 1.05 ? max(ss(.3, -.55, vU.y) * .85, ss(.1, .0, abs(vU.y)) * .8 * ss(.1, .4, spot + .2)) : ss(.1, -.4, vU.y) * .24 * step(1.15, k);
  N = normalize(N + (vec3(n2.g, n3.g, n1.g) - .5) * .16);
  float nv = clamp(dot(N, V), 0., 1.), rim = pow(1. - nv, 2.6), up = N.y * .5 + .5;
  /* glass: what lies behind, bent more where the body curves away, a little more for blue than for red */
  float near = ss(.45, 1.15, size), soft = mix(1.2, 4.4, near), fan = mix(.14, .02, near); vec2 bend = N.xy * vec2(-.13, -.1) * size * (.3 + .7 * (1. - nv)); float thick = nv * (wing ? .25 : 1.);
  vec3 back = vec3(through(at + bend * (1. - fan), soft).r, through(at + bend, soft).g, through(at + bend * (1. + fan), soft).b), water = through(at, 5.);
  vec3 glass = (back * 1.22 + vec3(.0, .05, .075)) * exp(-thick * vec3(1.3, .24, .06));
  /* skin inside the glass: deep blue back with cream spots, pale folded belly */
  vec3 dark = mix(vec3(.0, .075, .17), vec3(.02, .24, .4), spot), skin = mix(dark, vec3(.42, .84, .92) * (.78 + .34 * spot), pale);
  skin += vec3(.55, .75, .75) * ss(.62, .8, grain) * ss(.45, .7, spot) * (1. - pale) * .5; skin *= 1. - .6 * groove;
  float sunny = max(dot(N, sun), 0.), wrap = max(dot(N, sun) * .55 + .45, 0.);
  /* the net of light that waves throw on everything under water */
  vec3 w0 = vW / unit; vec2 q = w0.xz * 1.9 + vec2(w0.y * .8, -w0.y * .45), wob = (vec2(n1.g, n2.g) - .5) * .07; float a1 = texture(web, q * .62 + wob + vec2(time * .019, time * .011)).r, a2 = texture(web, q * .5 - wob - vec2(time * .014, -time * .017) + .37).a;
  float net = (a1 * (.35 + .9 * ss(.25, .8, n1.g)) + a2 * .55 * a2 + a1 * a2 * 1.1) * ss(-.25, .5, N.y);
  vec3 lit = skin * (vec3(.14, .42, .55) * (.45 + .8 * up) + vec3(.95, 1.02, .95) * wrap * .95) + vec3(.88, 1., .95) * net * (.95 - .35 * pale) * (.45 + .6 * sunny);
  /* light that enters on one side and leaves on the other */
  float pass = pow(clamp(dot(-V, sun) * .5 + .5, 0., 1.), 1.5) * (.35 + .65 * (1. - nv)); lit += vec3(.02, .36, .42) * pass * .6; if (wing) lit += vec3(.02, .26, .3) * .6;
  float solidity = (wing ? .6 : .39) + .2 * pale + .25 * min(net, 1.) + .07 * near;
  vec3 c = mix(glass, lit, min(solidity, .9));
  /* surface: bright water above, dark below, a fine bright edge, one sharp highlight */
  vec3 R = reflect(-V, N); float sky = ss(-.2, .95, R.y); vec3 env = mix(water * .8, vec3(.42, .9, .98), sky * sky) + vec3(.6) * ss(.6, .95, R.y) * texture(web, R.xz * .5 + time * .01).r;
  float edge = pow(1. - nv, 4.5) * (wing ? .3 : 1.); c = mix(c, env, (.03 + .2 * rim + .6 * edge) * (1. - .5 * groove)); c += vec3(.45, .95, 1.) * (edge * (.2 + .55 * up * up) + pow(1. - nv, 1.6) * .07 * up);
  float hl = max(dot(R, sun), 0.) * (1. - .22 * folds); c += vec3(1., 1., .96) * (pow(hl, 90.) * 1.1 + pow(hl, 14.) * .1);
  c *= 1. - .8 * lip;
  if (body && open > .01) c = mix(c, vec3(.045, .1, .15) + vec3(.16, .05, .07) * ss(.2, .9, x), ss(.35, .44, x) * (1. - ss(.002, .0075, abs(d - .0015))) * ss(.0, .12, open));
  /* voice: light inside the chest and points running along the side */
  if (body) {float core = exp(-dot(P - vec3(.3, -.05, 0.), P - vec3(.3, -.05, 0.)) * 9.); c += vec3(.25, .95, .85) * core * (.1 + talk * .6) * (.4 + .6 * nv);
    float run = abs(d + .085 + .03 * sin(x * 4.)), cell = x * 26. + time * 2.2, dot1 = length(vec2((fract(cell) - .5) * .55, run * 21.)); c += vec3(.55, 1., .95) * (1. - ss(.05, .2, dot1)) * ss(-.75, -.5, x) * (1. - ss(.28, .36, x)) * (.07 + 1.05 * talk * (.5 + .5 * sin(x * 9. + time * 5.)));}
  if (lens) {
    /* the eye: dark, wet and warm, with a lid of the same skin */
    vec2 u = vU; float hi = mix(.66 - .42 * u.x * u.x, mix(-.34 - .1 * u.x * u.x, .12 - .4 * u.x * u.x, joy), lid), lo = mix(mix(-.6 + .34 * u.x * u.x, .2 - .5 * u.x * u.x, joy), mix(-.36, .1, joy), lid), in2 = ss(hi + .03, hi - .03, u.y) * ss(lo - .03, lo + .03, u.y);
    vec2 g = u - look * .22; float r = length(g); vec3 ball = mix(vec3(.3, .42, .46), vec3(.02, .035, .05), ss(.72, .6, r)); ball = mix(ball, mix(vec3(.2, .36, .42), vec3(.05, .13, .2), ss(.2, -.45, g.y)), ss(.64, .56, r) * ss(.34, .5, r)); ball = mix(ball, vec3(.008, .012, .02), ss(.44, .36, r));
    ball *= mix(.35, 1., ss(hi - .0, hi - .36, u.y)); ball += vec3(1.) * (ss(.17, .11, length(u - vec2(.2, .26))) + .5 * ss(.085, .04, length(u - vec2(-.2, -.14)))) + vec3(.35, .75, .8) * .3 * ss(.05, -.5, u.y) * ss(.6, .3, r); ball = mix(ball, env, rim * .35);
    vec3 fold = c * mix(.9, .3, ss(.12, .0, min(abs(u.y - hi), abs(u.y - lo)))); c = mix(fold, ball, in2);
  }
  c = mix(c, water, haze); float a = mix(mix(wing ? .5 : .72, wing ? .86 : 1., max(rim, max(pale * .4, net))), 1., max(solid, float(lens))); a *= fade * (1. - texture(veil, at).r * ss(0., -14., vW.z)); o = vec4(c * a, a);
}`;
function webTexture(S = 256) {                    // R, A: nets of light; G: soft clouds; B: small bumps. All of them repeat without a seam.
  const D = new Uint8Array(S * S * 4); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const net = n => {const pts = []; for (let i = 0; i < n * n; i++) pts.push([(i % n + .12 + .76 * rnd()) / n, (Math.floor(i / n) + .12 + .76 * rnd()) / n]);
    return (x, y) => {let a = 9, b = 9; const cx = Math.floor(x * n), cy = Math.floor(y * n); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {const p = pts[((cy + j) % n + n) % n * n + ((cx + i) % n + n) % n], dx = p[0] + Math.floor((cx + i) / n) - x, dy = p[1] + Math.floor((cy + j) / n) - y, e = Math.hypot(dx, dy) * n; if (e < a) {b = a; a = e;} else if (e < b) b = e;} return [a, b - a];};};
  const grid = n => {const v = Array.from({length: n * n}, rnd); return (x, y) => {x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, s = f * f * (3 - 2 * f), t = g * g * (3 - 2 * g), at = (a, b) => v[((b % n) + n) % n * n + ((a % n) + n) % n]; return mix(mix(at(i, j), at(i + 1, j), s), mix(at(i, j + 1), at(i + 1, j + 1), s), t);};};
  const a = net(5), b = net(6), c = net(18), g1 = grid(4), g2 = grid(9), g3 = grid(21), T = 2 * Math.PI;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = i / S, y = j / S, wx = x + .018 * Math.sin(T * (2 * y + .3)) + .009 * Math.sin(T * (5 * y + 3 * x)), wy = y + .018 * Math.sin(T * (2 * x + .7)) + .009 * Math.sin(T * (4 * x - 3 * y)), line = e => Math.exp(-((e / .062) ** 2)) * .78 + Math.exp(-((e / .24) ** 2)) * .22, o = (j * S + i) * 4;
    const f = g1(x, y) * .5 + g2(x, y) * .32 + g3(x, y) * .18, m = c(x, y)[0];
    D[o] = 255 * line(a(wx, wy)[1]); D[o + 3] = 255 * line(b(wy, wx)[1]); D[o + 1] = 255 * ease(.22, .78, f); D[o + 2] = 255 * ease(.5, .12, m);
  }
  return {S, D};
}

/* KUKU 3: bones. A pose is a handful of numbers; this turns it into 18 small matrices. */
const I4 = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const mul = (a, b) => {const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) r.push(a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0)); return r;};
const rot = (x, y, z) => {const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z); return [c * e, -c * f, d, 0, a * f + b * d * e, a * e - b * d * f, -b * c, 0, b * f - a * d * e, b * e + a * d * f, a * c, 0];};   // Rx Ry Rz
const pivot = (m, p, r) => {const q = [r[0], r[1], r[2], p[0] - r[0] * p[0] - r[1] * p[1] - r[2] * p[2], r[4], r[5], r[6], p[1] - r[4] * p[0] - r[5] * p[1] - r[6] * p[2], r[8], r[9], r[10], p[2] - r[8] * p[0] - r[9] * p[1] - r[10] * p[2]]; return mul(m, q);};
/* pose: {wave, beat, bow, bend, twist, curl, finR: [flap, sweep, roll], finL, tips, jaw}
   wave: phase of the tail beat. beat: how far it swings. bow: + lifts the tail. bend: + turns the tail to its right. twist: wrings the tail. */
const SWING = [.1, .16, .22, .3, .38, .5, .72, 1.05], BOW = [.16, .17, .17, .16, .15, .13, .12, .2];
function bones(p) {
  const M = [I4()], chest = M[0]; let m = chest;
  JOINT.forEach((x, i) => {const s = Math.sin(p.wave - .62 * (i + 1)) * p.beat * SWING[i]; m = pivot(m, [x, mix(TOP(x), LOW(x), .45), 0], rot(p.twist * .16, -p.bend * .17 * (1 - .06 * i), -(s + p.bow * BOW[i]))); M.push(m);});
  for (const [s, f] of [[1, p.finR], [-1, p.finL]]) {                 // flap: + raises the fin. sweep: + brings it forward. roll: + turns its front edge up.
    const len = Math.hypot(...FIN.dir), D = FIN.dir.map(e => e / len), at = u => [SHOULDER[0] + D[0] * FIN.len * u, SHOULDER[1] + D[1] * FIN.len * u, (SHOULDER[2] + D[2] * FIN.len * u) * s], r = k => rot(-s * f[0] * k, -s * f[1] * k, f[2] * .25);                         // the turn grows along the fin, so that its root stays in the body
    let a = pivot(chest, at(-.03 + .13 * clamp(f[0] * 2)), r(1)); M.push(a); a = pivot(a, at(.36), rot(-s * (f[0] * .35 + (f[3] || 0)), -s * f[1] * .25, f[2] * .5)); M.push(a); a = pivot(a, at(.68), rot(-s * (f[0] * .3 + (f[3] || 0) * 1.3), -s * f[1] * .2, f[2] * .35)); M.push(a);
  }
  const lag = Math.cos(p.wave - .62 * 9.2) * p.beat * .55; for (const s of [1, -1]) M.push(pivot(M[8], [-.9, 0, .12 * s], rot(s * (lag + p.tips), 0, 0)));
  M.push(pivot(chest, [.34, -.06, 0], rot(0, 0, -p.jaw)));
  const out = new Float32Array(BONE.n * 12); M.forEach((m, i) => out.set(m, i * 12)); return out;
}
const REST = () => ({wave: 0, beat: .12, bow: 0, bend: 0, twist: 0, finR: [0, 0, 0, 0], finL: [0, 0, 0, 0], tips: 0, jaw: 0});

/* KUKU 4: bubbles and the ripple that runs through the picture when KUKU bumps into the screen. */
const BVERT = `#version 300 es
layout(location=0) in vec4 b; layout(location=1) in float l; uniform mat4 proj; uniform float cam, dpr; out float vl; out float vz;
void main(){gl_Position = proj * vec4(b.xy, b.z - cam, 1.); gl_PointSize = clamp(2. * b.w * cam / max(cam - b.z, 20.) * dpr, 1.5, 200.); vl = l; vz = b.z;}`;
const BFRAG = `#version 300 es
precision highp float; in float vl; in float vz; uniform sampler2D sea, veil; uniform vec2 res; out vec4 o;
void main(){vec2 p = gl_PointCoord * 2. - 1.; float r = length(p); if (r > 1.) discard; vec2 at = gl_FragCoord.xy / res;
  float z = sqrt(1. - r * r), rim = pow(r, 5.), glint = smoothstep(.34, .0, length(p - vec2(-.34, -.4))), low = smoothstep(.55, .1, length(p - vec2(.34, .42))) * .45;
  vec3 back = textureLod(sea, clamp(at - p * vec2(1., -1.) * .05 * (.3 + r), .004, .996), 1.5).rgb; vec3 c = mix(back * 1.12, vec3(.8, .98, 1.), rim * .75 + glint + low * .5);
  float a = (.22 + .6 * rim + glint * .8 + low * .3) * smoothstep(1., .9, r) * vl * (1. - texture(veil, at).r * smoothstep(0., -14., vz)); o = vec4(c * a, a);}`;
const RVERT = `#version 300 es
void main(){vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(p, 0., 1.);}`;
const RFRAG = `#version 300 es
precision highp float; uniform sampler2D sea; uniform vec2 res, hit; uniform float age, span; out vec4 o;
void main(){vec2 at = gl_FragCoord.xy / res, d = (at - hit) * res; float r = length(d) / span, front = age * 1.15, e = (r - front) / .16;
  float w = exp(-e * e) * exp(-age * 2.1), s = sin(e * 2.6) * w; vec2 n = d / max(length(d), 1.); vec3 c = textureLod(sea, clamp(at + n * s * .05, .004, .996), 0.).rgb * (1. + .1 * s) + vec3(.55, .9, .95) * max(0., s * n.y + .25 * s) * .42;
  float a = clamp(abs(s) * 2.4, 0., .92); o = vec4(c * a, a);}`;

/* KUKU 5: the stage. One pixel is one unit, the picture lies at z 0, the eye stands at z cam. KUKU swims by steering: a heading that turns, a speed that grows and fades. */
const V3 = {add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: a => Math.hypot(a[0], a[1], a[2]), mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit: a => {const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l];},
  turn: (v, k, a) => {const c = Math.cos(a), s = Math.sin(a), d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1 - c), x = V3.cross(k, v); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d];}};
/* facing: yaw 0 looks to the right of the picture, 90 to the visitor, 180 to the left; pitch + looks up */
const facing = (yaw, pitch = 0) => {const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180; return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)];};

class Kuku {
  constructor(o) {
    this.o = o; this.size = o.size || 120; this.cam = 900; this.W = this.H = 1; this.t = 0; this.pace = 1;
    this.p = [0, 0, 0]; this.h = facing(180); this.up = [0, 1, 0]; this.v = 0; this.roll = 0; this.om = [0, 0, 0]; this.free = false; this.level = 1;
    this.pose = REST(); this.want = {R: [0, 0, 0, 0], L: [0, 0, 0, 0], bow: 0, jaw: 0, joy: 0, lid: 0, tips: 0, look: [0, 0], talk: 0, beat: 0}; this.now = {bend: 0, bow: 0, lid: 0, joy: 0, jaw: 0, talk: 0, look: [0, 0], beat: .15, tips: 0};
    this.sq = 0; this.sv = 0; this.press = 0; this.blink = 2; this.wink = 0; this.fade = 1; this.bub = []; this.hit = null; this.heard = {}; this.queue = []; this.act = null; this.name = ''; this.idle = 0; this.rest = {at: [0, 0, 0], yaw: 158, pitch: 0, roll: 0}; this.busy = false; this.seen = 0;
  }
  on(n, f) {(this.heard[n] ||= []).push(f); return this;}
  tell(n, d) {for (const f of this.heard[n] || []) f(d);}
  get unit() {return this.size / 1.95;}
  /* ---- moving ---- */
  steer(to, dt, {speed = 1.3, near = .25, turn = 2.3, stop = true} = {}) {          // speed in body lengths a second
    const d = V3.sub(to, this.p), l = V3.len(d), L = this.size, go = l > 1e-3 ? V3.unit(d) : this.h, c = clamp(V3.dot(go, this.h), -1, 1), a = Math.acos(c); let x = V3.cross(this.h, go); x = V3.len(x) < 1e-4 ? this.up : V3.unit(x);
    const rate = Math.min(turn, a * 3.2), k = 1 - Math.exp(-5 * dt); this.om = V3.add(V3.mul(this.om, 1 - k), x, rate * k); this.spin(dt);
    const wish = speed * L * (stop ? Math.min(1, l / (L * .9) + .12) : 1) * (.35 + .65 * Math.max(0, c)); this.v += (wish - this.v) * (1 - Math.exp(-2.2 * dt)); this.p = V3.add(this.p, this.h, this.v * dt); return l < near * L;
  }
  spin(dt) {const w = V3.len(this.om); if (w > 1e-5) {const k = V3.mul(this.om, 1 / w); this.h = V3.unit(V3.turn(this.h, k, w * dt)); this.up = V3.turn(this.up, k, w * dt);} this.up = V3.unit(V3.add(this.up, this.h, -V3.dot(this.up, this.h)));}
  hover(s, dt, soft = 1) {                                                            // drift to a place and face a way, without swimming
    const L = this.size, bob = [Math.sin(this.t * .43) * .05 * L, Math.sin(this.t * .71) * .07 * L, Math.sin(this.t * .31) * .1 * L], to = V3.add(s.at, bob), k = 1 - Math.exp(-1.5 * soft * dt); this.v *= Math.exp(-1.8 * dt);
    this.p = V3.add(V3.add(this.p, this.h, this.v * dt), V3.sub(to, this.p), k * (1 - Math.min(1, this.v / (.6 * L))));
    const f = facing(s.yaw + 5 * Math.sin(this.t * .37) + (this.glance || 0), s.pitch + 3 * Math.sin(this.t * .53)), a = Math.acos(clamp(V3.dot(f, this.h), -1, 1)); let x = V3.cross(this.h, f); x = V3.len(x) < 1e-4 ? [0, 1, 0] : V3.unit(x);
    const q = 1 - Math.exp(-4 * dt); this.om = V3.add(V3.mul(this.om, 1 - q), x, Math.min(1.5 * soft, a * 1.6 * soft) * q); this.spin(dt);
  }
  /* ---- one frame ---- */
  step(dt) {
    dt = Math.min(dt, .05) * this.pace; this.t += dt; const w = this.want, n = this.now, L = this.size;
    if (!this.act && this.queue.length) {const q = this.queue.shift(); this.act = q.run(this); this.done = q.done; this.name = q.name; this.tell('start', q.name);}
    if (this.act) {const r = this.act.next(dt); if (r.done) this.end();} else {this.hover(this.rest, dt); this.life(dt);}
    /* upright again, unless a trick holds the roll itself */
    const right = V3.cross(this.h, this.up), flat = V3.add([0, 1, 0], this.h, -this.h[1]), up = V3.len(flat) > .12 ? V3.unit(flat) : this.up, yaw = V3.dot(this.om, this.up), nod = V3.dot(this.om, right);
    if (!this.free) {const a = Math.atan2(V3.dot(V3.cross(this.up, up), this.h), V3.dot(this.up, up)), lean = clamp(-yaw * .42, -.7, .7) * this.level + (this.act ? 0 : this.rest.roll * Math.PI / 180); this.up = V3.turn(this.up, this.h, a * (1 - Math.exp(-2.4 * dt))); this.roll += (lean - this.roll) * (1 - Math.exp(-3 * dt));}
    /* body: swims harder when it speeds up, bends into the turn */
    const k = 1 - Math.exp(-6 * dt), slow = 1 - Math.exp(-3.2 * dt), run = this.v / L; n.beat += (Math.min(.62, .13 + .34 * run) + w.beat - n.beat) * slow; this.pose.wave += dt * (1.55 + 4.3 * Math.min(1.6, run) + 2 * w.beat); this.pose.beat = n.beat; n.bend += (clamp(yaw * .55, -1, 1) - n.bend) * slow; n.bow += (clamp(nod * .5, -.9, .9) + w.bow - n.bow) * slow; this.pose.bend = n.bend; this.pose.bow = n.bow; this.pose.twist = clamp(yaw * .25, -.5, .5);
    for (const e of ['lid', 'joy', 'jaw', 'tips']) n[e] += (w[e] - n[e]) * (e === 'lid' ? 1 - Math.exp(-16 * dt) : k); n.talk += (w.talk - n.talk) * (1 - Math.exp(-9 * dt)); this.pose.jaw = n.jaw; this.pose.tips = n.tips; for (const i of [0, 1]) n.look[i] += (w.look[i] - n.look[i]) * k;
    const scull = .1 * Math.sin(this.t * 1.25), brake = clamp(.5 - run, 0, .5); [[this.pose.finR, w.R, 1], [this.pose.finL, w.L, -1]].forEach(([f, g, s]) => {const to = [g[0] + scull * (1 + .5 * s * Math.sin(this.t * .4)) - brake * .12 + clamp(yaw * s * .25, -.4, .4), g[1] - Math.min(.55, run * .34), g[2] + .1 * Math.sin(this.t * 1.25 - 1), g[3] + .07 * Math.sin(this.t * 1.25 - .9)]; for (let i = 0; i < 4; i++) f[i] += (to[i] - f[i]) * (1 - Math.exp(-7 * dt));});
    /* blinking; squeezing like a soft ball after a bump */
    this.blink -= dt; if (this.blink < 0) {this.wink = .17; this.blink = 2.4 + Math.random() * 3.6; if (Math.random() < .18) this.blink = .3;} this.wink = Math.max(0, this.wink - dt); this.sv += ((this.press - this.sq) * 190 - this.sv * 9) * dt; this.sq += this.sv * dt;
    if (this.hit) {this.hit.age += dt; if (this.hit.age > 2.2) this.hit = null;}
    for (const b of this.bub) {b.t += dt; b.p[1] += b.up * dt; b.p[0] += Math.sin(b.t * b.f + b.q) * b.s * dt + (b.v ? b.v[0] * dt : 0); if (b.v) {b.p[1] += b.v[1] * dt; b.p[2] += b.v[2] * dt; b.v = V3.mul(b.v, Math.exp(-1.6 * dt));}} this.bub = this.bub.filter(b => b.t < b.end);
    if (run > .95 && Math.random() < dt * 9) this.bubbles(1, V3.add(this.p, this.h, -.5 * L), .2);
  }
  end() {const f = this.done; this.act = null; this.name = ''; this.free = false; this.level = 1; this.press = 0; Object.assign(this.want, {R: [0, 0, 0, 0], L: [0, 0, 0, 0], bow: 0, jaw: 0, joy: 0, lid: 0, tips: 0, look: [0, 0], beat: 0}); this.idle = 0; f && f(); this.tell('end');}
  /* asks for a motion; a new one takes over at once unless wait is set */
  play(name, arg, wait) {const g = typeof name === 'function' ? name : MOVES[name]; if (!g) return Promise.reject(Error('KUKU has no motion called ' + name)); return new Promise(done => {if (!wait) {this.queue = []; if (this.act) {const roll = this.roll; this.end(); this.roll = ((roll + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;}} this.queue.push({run: k => g(k, arg), done, name: typeof name === 'string' ? name : ''});});}
  stop() {this.queue = []; if (this.act) this.end();}
  /* between motions: looks about, lets go a bubble, and now and then thinks of something to do (o.whims) */
  life(dt) {
    this.idle += dt; this.beat2 = (this.beat2 ?? 2.5) - dt; if (this.beat2 > 0) return; this.beat2 = 2.2 + Math.random() * 3.4; const r = Math.random();
    if (!this.follow) this.want.look = r < .55 ? [(Math.random() - .5) * 1.1, (Math.random() - .5) * .7] : [0, 0]; if (!this.follow) this.glance = r < .3 ? (Math.random() - .5) * 26 : 0; if (r > .72) this.bubbles(2, V3.add(V3.add(this.p, this.h, .22 * this.size), this.up, .16 * this.size), .12); if (r > .55 && r < .72) {this.want.R = [.25, .12, 0, .1]; this.want.L = [.25, .12, 0, .1];} else {this.want.R = [0, 0, 0, 0]; this.want.L = [0, 0, 0, 0];}
    const w = this.o.whims; if (!w || this.calm) return; if (this.idle > (this.next ??= 6)) {this.next = 12 + Math.random() * 9; const m = w(this.seen++); if (m) this.play(...[].concat(m));}
  }
  bubbles(n, at, spread = .1, v) {const L = this.size; for (let i = 0; i < n && this.bub.length < 90; i++) {const r = (.9 + 2.6 * Math.random() ** 2.4) * L / 120; this.bub.push({p: [at[0] + (Math.random() - .5) * 2 * spread * L, at[1] + (Math.random() - .5) * 2 * spread * L, at[2] + (Math.random() - .5) * 2 * spread * L], r, up: (14 + 7 * r) * (L / 120) ** .5, s: 3 + 6 * Math.random(), f: 1 + 1.6 * Math.random(), q: Math.random() * 7, t: 0, end: 2.6 + 2.8 * Math.random(), v});}}
  /* where KUKU is on the screen: middle and half its length, in pixels from the upper left */
  spot() {const c = V3.add(this.p, this.h, .0), k = this.cam / (this.cam - c[2]); return {x: this.W / 2 + c[0] * k, y: this.H / 2 - c[1] * k, r: this.size / 2 * k, k};}
  matrix() {
    const s = this.unit, r = V3.cross(this.h, this.up), c = Math.cos(this.roll), d = Math.sin(this.roll), U = V3.add(V3.mul(this.up, c), r, d), Z = V3.add(V3.mul(r, c), this.up, -d), X = this.h, q = clamp(this.sq, -.45, .3), a = 1 + q, b = 1 - q * .42;      // q squeezes along the line of sight
    const m = [X, U, Z].map(e => [e[0] * b, e[1] * b, e[2] * a]), g = [X, U, Z].map(e => [e[0] / b, e[1] / b, e[2] / a]);
    return {root: new Float32Array([...m[0].map(e => e * s), 0, ...m[1].map(e => e * s), 0, ...m[2].map(e => e * s), 0, this.p[0], this.p[1], this.p[2], 1]), turn: new Float32Array([...g[0], ...g[1], ...g[2]])};
  }
  frame() {const n = this.now, e = this.spot(); return {...this.matrix(), bones: bones(this.pose), lid: clamp(Math.max(n.lid, this.wink > 0 ? Math.sin(Math.PI * this.wink / .17) : 0)), joy: n.joy, open: clamp(n.jaw / .09), talk: n.talk, look: n.look, time: this.t, size: clamp(2 * e.r / (.75 * this.W), .12, 1.5), haze: clamp(-this.p[2] / (this.cam * .9), 0, .6), fade: this.fade};}
}

/* KUKU 6: what it can do. Each motion is written as a small play, step by step; `yield` waits for the next frame. */
const during = function* (s, f) {let t = 0; while (t < s) {const dt = yield; t += dt; f(clamp(t / s), dt);}};
const swim = function* (k, to, o = {}) {let dt = yield, t = 0; while (!k.steer(typeof to === 'function' ? to() : to, dt, o) && t < (o.max || 9)) {t += dt; if (o.each) o.each(dt, t); dt = yield;}};
const stay = (k, s, o = {}) => during(s, (q, dt) => {k.hover(o.at ? o : {...k.rest, ...o, at: k.held || k.p.slice()}, dt, o.soft); o.each && o.each(q, dt);});
const hold = k => {k.held = k.p.slice();};
const MOVES = {
  *go(k, {to = k.rest.at, speed = 1.3, then = .1} = {}) {yield* swim(k, to, {speed}); if (then) {hold(k); yield* stay(k, then);}},
  /* look around at the visitor and wave a fin */
  *wave(k) {hold(k); const side = k.p[0] > 0 ? 1 : -1, yaw = side > 0 ? 128 : 52; yield* stay(k, .7, {yaw, pitch: 8, soft: 2.2}); k.want.joy = .8; const f = yaw < 90 ? 'R' : 'L'; yield* stay(k, 1.9, {yaw, pitch: 10, soft: 2, each: q => {k.want[f] = [1.15 + .38 * Math.sin(q * 19), .25, 0, .25 * Math.sin(q * 19 - 1)];}}); k.want[f] = [0, 0, 0, 0]; yield* stay(k, .5, {yaw, pitch: 4, soft: 1.5});},
  /* once around the long axis */
  *roll(k, {turns = 1, speed = 1.15} = {}) {const L = k.size, s = k.p[0] + k.h[0] * L > k.W * .22 || k.p[0] > 0 && k.h[0] < 0 ? -1 : 1, to = V3.add(k.p, [s * 2.4 * L, .5 * L, .9 * L]), dir = -s, a = k.roll; k.level = 0; k.free = true; k.want.R = k.want.L = [-.5, -.5, 0, 0]; k.bubbles(5, k.p, .3); yield* swim(k, to, {speed, max: .9, near: .3, stop: false}); yield* during(1.5 * turns, (q, dt) => {k.steer(to, dt, {speed: speed * .8, stop: false, turn: 1}); k.roll = a * (1 - q) + dir * 2 * Math.PI * turns * ease(0, 1, q);}); k.roll = 0; k.want.joy = .7;},
  /* a full circle, head first */
  *loop(k, {r = .95} = {}) {const L = k.size, s = k.p[0] + k.h[0] * L * 1.2 > k.W * .25 ? -1 : k.p[0] + k.h[0] * L * 1.2 < -k.W * .25 ? 1 : 0; if (s) yield* swim(k, V3.add(k.p, [s * 1.7 * L, -.25 * L, .5 * L]), {speed: 1.3, max: 1, near: .5, stop: false}); r = Math.min(r, Math.max(.45, (k.H / 2 - k.p[1]) / (3 * L))); k.free = true; k.want.R = k.want.L = [-.25, -.4, 0, 0]; k.om = [0, 0, 0]; const x = V3.cross(k.h, k.up), T = 2.7; let last = 0; yield* during(T, (q, dt) => {const a = 2 * Math.PI * ease(-.06, 1.06, q), d = a - last; last = a; k.h = V3.unit(V3.turn(k.h, x, d)); k.up = V3.unit(V3.turn(k.up, x, d)); k.om = V3.mul(x, d / Math.max(dt, .001)); k.v += (d / Math.max(dt, .001) * r * L - k.v) * .3; k.p = V3.add(k.p, k.h, k.v * dt); if (Math.random() < dt * 7) k.bubbles(1, V3.add(k.p, k.h, -.4 * L), .15);}); k.want.joy = .8;},
  /* swims towards the visitor, sees the glass too late, turns its cheek to it, squashes softly, blinks, and swims off a little embarrassed */
  *bump(k, {at} = {}) {
    const C = k.cam, L = k.size, s = k.unit, side = k.rest.at[0] < 0 ? 1 : -1, yaw = 90 + side * 37, near = C * .72 * s / Math.min(k.W * .5, k.H * .34, 420), [x, y] = at || [0, k.H * .02], ray = q => [x * (1 - q / C), y * (1 - q / C), q], f = facing(yaw, 2), end = V3.add(ray(C - near), [f[0] * -.6 * s, 0, -.5 * s]), palm = [.6, .25, 1.1, .3];
    yield* swim(k, [x * .2 + (k.p[0] > 0 ? 1 : -1) * L * .5, y * .4, -C * .12], {speed: 1.5, max: 2.4, near: .5}); k.want.R = k.want.L = [-.2, -.5, 0, 0]; k.want.beat = .2; k.level = .4; k.want.joy = .5; const t0 = k.t;
    while (k.p[2] < end[2] - 1.1 * L && k.t - t0 < 4) {const dt = yield; k.steer(ray(C), dt, {speed: 2.2 + (C / L) * .2, stop: false, turn: 3});}
    /* too late: eyes wide, cheek first */
    const from = k.p.slice(), h = k.h.slice(); k.want.joy = 0; k.want.R = k.want.L = palm; k.om = [0, 0, 0]; yield* during(clamp(V3.len(V3.sub(end, from)) / Math.max(k.v, L), .2, .42), q => {const e = ease(0, 1, q); k.p = V3.add(from, V3.sub(end, from), q); k.h = V3.unit(V3.add(V3.mul(h, 1 - e), f, e)); k.spin(0);});
    k.v = 0; k.press = -.2; k.sv = -3.4; k.want.beat = 0; k.want.lid = 1; k.hit = {x: k.W / 2 + x, y: k.H / 2 - y, age: 0}; k.bubbles(16, [x * near / C, y * near / C, C - near * .9], .18, [0, 0, -30]); k.tell('bump', k.hit);
    k.held = end; yield* stay(k, .75, {yaw, pitch: 2, soft: 1.6, each: q => {k.held = V3.add(end, [0, -.16 * L * q, 0]);}});                        // slides down the glass a little
    k.press = 0; k.held = V3.add(end, [0, -.1 * L, -.42 * L]); k.want.R = k.want.L = [.25, .35, .5, .1]; yield* stay(k, .55, {yaw, pitch: 2, soft: 2.4, each: q => {k.glance = 9 * Math.sin(q * 15) * (1 - q);}}); k.glance = 0;      // comes off it, shakes its head
    k.want.lid = 0; k.want.look = [0, 0]; k.free = true; const tilt = a => (q, dt) => {k.roll += (side * a - k.roll) * Math.min(1, 5 * dt);}, me = {yaw: yaw - side * 2, pitch: 4, soft: 2, each: tilt(-.13)};
    yield* stay(k, .45, me); k.wink = .17; yield* stay(k, .32, me); k.wink = .17; yield* stay(k, .5, me);      // opens its eyes and blinks twice
    k.want.joy = .5; k.want.lid = .12; k.want.jaw = .03; k.want.look = [-.85, -.3]; k.want[side > 0 ? 'L' : 'R'] = [.1, 1.1, .1, .1]; yield* stay(k, 1.25, {yaw, pitch: 2, soft: 2.2, each: tilt(-.24)});      // tilts its head, looks away, a fin held to its chin
    k.free = false; k.want.jaw = k.want.lid = 0;
    k.want.look = [0, 0]; k.want.R = k.want.L = [-.38, -.4, 0, 0]; k.want.joy = .6; k.bubbles(4, V3.add(k.p, k.h, .4 * L), .12); yield* swim(k, k.rest.at, {speed: 1.8, near: .7});
  },
  /* around the big whale: in front of it, behind it, and back */
  *orbit(k, {path} = {}) {const w = k.W * .3, h = k.H * .2; for (const q of path || [[w, h, -40], [w, -h * .4, -200], [0, -h, -240], [-w, -h * .6, -60], [-w, h * .5, 90]]) yield* swim(k, q, {speed: 1.25, near: .55, stop: false}); yield* swim(k, k.rest.at, {speed: 1.2, near: .6});},
  /* rubs against the mother and closes its eyes for a moment */
  *nuzzle(k, {at = k.rest.at, yaw = 160} = {}) {yield* swim(k, at, {speed: 1.1}); hold(k); k.held = at; k.want.joy = 1; k.want.R = k.want.L = [.2, .3, 0, .1]; yield* stay(k, 2.4, {yaw, pitch: -6, soft: 1.3, each: q => {k.glance = 7 * Math.sin(q * 12); k.want.lid = q > .2 && q < .8 ? .85 : 0;}}); k.glance = 0; k.want.lid = 0;},
  /* blows a ring of bubbles and swims through it */
  *ring(k) {
    hold(k); const s = k.p[0] > 0 ? -1 : 1, yaw = s > 0 ? 22 : 158, f = facing(yaw, 0), L = k.size; yield* stay(k, .9, {yaw, pitch: 0, soft: 2.6}); k.want.jaw = .07; const c = V3.add(k.p, f, 1.35 * L), a = V3.unit(V3.cross(f, [0, 1, 0])), b = V3.cross(a, f);
    for (let i = 0; i < 26; i++) {const q = i / 26 * 2 * Math.PI, d = V3.add(V3.mul(a, Math.cos(q)), b, Math.sin(q)); k.bubbles(1, V3.add(c, d, .12 * L), .02, V3.mul(d, .62 * L)); const e = k.bub[k.bub.length - 1]; if (e) {e.up = 3; e.s = 1; e.end = 3; e.r = L / 120 * (2 + 1.4 * Math.random());}} k.want.jaw = 0;
    yield* stay(k, .7, {yaw, pitch: 0, soft: 2}); yield* swim(k, V3.add(c, f, clamp((k.W / 2 - .75 * L - s * c[0]) / Math.abs(f[0]) / L, .3, 1.3) * L), {speed: 1.7, near: .4}); k.want.joy = .8;
  },
  /* sleeps upright for a while, as whales do */
  *nap(k, {s = 5} = {}) {hold(k); k.want.lid = 1; k.want.R = k.want.L = [-.3, -.3, 0, 0]; yield* stay(k, s, {yaw: k.rest.yaw, pitch: 62, soft: .8}); k.want.lid = 0; k.want.look = [.4, .2]; yield* stay(k, .8, {});},
  *nod(k) {hold(k); yield* stay(k, .9, {...k.look2, each: q => {k.want.bow = .5 * Math.sin(q * 12);}, soft: 1.5}); k.want.bow = 0;},
  /* turns to a place and points at it with one fin */
  *point(k, {at, yaw, s = 1.4} = {}) {hold(k); const left = at && at[0] < k.p[0], y = yaw ?? (left ? 152 : 28), f = Math.cos(y * Math.PI / 180) < 0 ? 'L' : 'R'; k.want[f] = [.55, .75, 0, .1]; yield* stay(k, s, {yaw: y, pitch: clamp(at ? (at[1] - k.p[1]) / k.size * 12 : 0, -24, 24), soft: 2.2}); k.want[f] = [0, 0, 0, 0];},
  /* dives and comes up again in a soft curve */
  *dive(k, {to} = {}) {const L = k.size, d = to || V3.add(k.p, [k.h[0] > 0 ? 1.5 * L : -1.5 * L, -1.6 * L, 0]); yield* swim(k, d, {speed: 1.7, near: .4, stop: false}); yield* swim(k, k.rest.at, {speed: 1.5, near: .6});}
};

/* KUKU 7: puts KUKU on a page.
     const k = KUKU.mount(box, {size, sea, veil, whims, calm, lost})
   box: an element KUKU may swim in; a canvas is laid over it and lets every touch through.
   sea(ctx, w, h): paints what lies behind KUKU, so that the glass can bend it. Leave it out on a plain page: KUKU is then see-through by itself.
   veil(ctx, w, h): paints white what KUKU may swim behind (at z below 0).
   whims(n): the n-th time KUKU is bored, a motion or [motion, settings]; leave it out for a quiet KUKU.
   lost(): called when this device cannot draw KUKU; show a still picture then. */
class Screen {
  constructor(box, o) {
    this.box = box; this.o = o; const c = this.c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block'; box.append(c);
    const gl = this.gl = c.getContext('webgl2', {alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'default'}); if (!gl) {c.remove(); throw Error('no WebGL 2');}
    this.k = new Kuku(o); this.k.calm = o.calm; this.sharp = Math.min(devicePixelRatio || 1, 2); this.last = 0; this.gaps = []; this.on = true; this.inView = true; this.frozen = false;
    c.addEventListener('webglcontextlost', e => {e.preventDefault(); this.dead = true; cancelAnimationFrame(this.f); c.remove(); o.lost && o.lost();});
    const prog = (v, f) => {const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h);} gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || 'KUKU: shader'); const u = {}; return {p, u: n => n in u ? u[n] : u[n] = gl.getUniformLocation(p, n)};};
    this.A = prog(VERT, FRAG); this.B = prog(BVERT, BFRAG); this.R = prog(RVERT, RFRAG);
    const m = build(o.detail || 1); this.count = m.count; this.va = gl.createVertexArray(); gl.bindVertexArray(this.va);
    [[m.P, 3], [m.N, 3], [m.U, 2], [m.K, 1], [m.B, 3]].forEach(([d, n], i) => {gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0);});
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.F, gl.STATIC_DRAW);
    this.vb = gl.createVertexArray(); gl.bindVertexArray(this.vb); this.bb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16); this.vr = gl.createVertexArray();
    const tex = (unit, repeat) => {const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE); return t;};
    tex(1, true); const w = webTexture(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w.S, w.S, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(w.D.buffer)); gl.generateMipmap(gl.TEXTURE_2D); this.sea = tex(0); this.veil = tex(2);
    this.fit(); this.ro = new ResizeObserver(() => this.fit()); this.ro.observe(box);
    this.io = new IntersectionObserver(e => {this.inView = e[e.length - 1].isIntersecting; this.wake();}); this.io.observe(box); this.vis = () => this.wake(); document.addEventListener('visibilitychange', this.vis); this.wake();
  }
  /* size changed, or the picture behind it: paint the sea again */
  fit() {
    const gl = this.gl, W = this.box.clientWidth, H = this.box.clientHeight; if (!W || !H || this.dead) return; const k = this.k; k.W = W; k.H = H;
    k.size = typeof this.o.size === 'function' ? this.o.size(W, H) : this.o.size || 120; k.cam = Math.max(700, 7 * k.size); this.c.width = Math.round(W * this.sharp); this.c.height = Math.round(H * this.sharp);
    const layer = (f, unit, max) => {const q = Math.min(1.5, max / Math.max(W, H)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * q)); c.height = Math.max(1, Math.round(H * q)); const x = c.getContext('2d'); x.scale(c.width / W, c.height / H); f && f(x, W, H); gl.activeTexture(gl.TEXTURE0 + unit); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); try {gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);} catch {gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([2, 80, 110, 255]));} gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);};
    layer(this.o.sea || ((x, w, h) => {x.fillStyle = this.o.water || '#0a4a63'; x.fillRect(0, 0, w, h);}), 0, 1100); layer(this.o.veil, 2, 420); this.o.fit && this.o.fit(k); if (!this.f) this.draw();
  }
  get still() {return !!(this.o.calm || this.frozen);}
  wake() {cancelAnimationFrame(this.f); this.f = 0; if (this.dead || !this.on || !this.inView || document.hidden) return; if (this.still) {this.k.step(1 / 60); this.draw(); return;} this.last = performance.now(); this.f = requestAnimationFrame(t => this.tick(t));}
  tick(now) {
    this.f = requestAnimationFrame(t => this.tick(t)); const k = this.k, gap = now - this.last; if (!k.act && !k.hit && gap < 30) return;          // at rest about 30 pictures a second are enough
    this.last = now; k.step(gap / 1000); this.draw();
    if (k.act && this.gaps) {this.gaps.push(gap); if (this.gaps.length === 70) {const g = this.gaps.sort((a, b) => a - b)[35]; this.gaps = []; if (g > 30 && this.sharp > 1) {this.sharp = Math.max(1, this.sharp * .7); this.fit();} else if (g > 30) this.gaps = null;}}      // too slow: fewer points
  }
  freeze(v) {if (v !== this.frozen) {this.frozen = v; this.wake();}}
  draw() {
    const gl = this.gl, k = this.k, w = this.c.width, h = this.c.height, s = k.frame(); if (!w) return; const C = k.cam, n = 4, f = C * 4, P = new Float32Array([2 * C / k.W, 0, 0, 0, 0, 2 * C / k.H, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]), E = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -C, 1]);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (k.hit && this.o.sea) {const r = this.R; gl.disable(gl.DEPTH_TEST); gl.useProgram(r.p); gl.bindVertexArray(this.vr); gl.uniform1i(r.u('sea'), 0); gl.uniform2f(r.u('res'), w, h); gl.uniform2f(r.u('hit'), k.hit.x / k.W, 1 - k.hit.y / k.H); gl.uniform1f(r.u('age'), k.hit.age); gl.uniform1f(r.u('span'), Math.max(w, h) * .6); gl.drawArrays(gl.TRIANGLES, 0, 3);}
    const a = this.A, u = a.u; gl.enable(gl.DEPTH_TEST); gl.useProgram(a.p); gl.bindVertexArray(this.va); gl.uniformMatrix4fv(u('proj'), false, P); gl.uniformMatrix4fv(u('view'), false, E); gl.uniformMatrix4fv(u('root'), false, s.root); gl.uniformMatrix3fv(u('turn'), false, s.turn); gl.uniform4fv(u('bone'), s.bones);
    gl.uniform1i(u('sea'), 0); gl.uniform1i(u('web'), 1); gl.uniform1i(u('veil'), 2); gl.uniform4f(u('map'), 1, 1, 0, 0); gl.uniform2f(u('res'), w, h); gl.uniform3f(u('eye'), 0, 0, C); gl.uniform3f(u('sun'), .4276, .8756, .224); gl.uniform1f(u('solid'), this.o.sea ? 1 : 0); gl.uniform1f(u('unit'), k.unit); gl.uniform2f(u('look'), s.look[0], s.look[1]);
    for (const e of ['time', 'talk', 'lid', 'haze', 'open', 'size', 'joy', 'fade']) gl.uniform1f(u(e), s[e]); gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
    if (k.bub.length) {const b = this.B, d = new Float32Array(k.bub.flatMap(e => [...e.p, e.r, Math.min(1, e.t * 4) * Math.min(1, (e.end - e.t) * 2)])); gl.useProgram(b.p); gl.bindVertexArray(this.vb); gl.bindBuffer(gl.ARRAY_BUFFER, this.bb); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.depthMask(false); gl.uniformMatrix4fv(b.u('proj'), false, P); gl.uniform1f(b.u('cam'), C); gl.uniform1f(b.u('dpr'), w / k.W); gl.uniform1i(b.u('sea'), 0); gl.uniform1i(b.u('veil'), 2); gl.uniform2f(b.u('res'), w, h); gl.drawArrays(gl.POINTS, 0, k.bub.length); gl.depthMask(true);}
    k.tell('frame', k);
  }
  remove() {this.on = false; cancelAnimationFrame(this.f); this.ro.disconnect(); this.io.disconnect(); document.removeEventListener('visibilitychange', this.vis); this.c.remove(); const e = this.gl.getExtension('WEBGL_lose_context'); this.dead = true; e && e.loseContext();}
}
/* KUKU speaks: the browser's own voice reads a text, the light inside follows it. Resolves when it is done; false when this browser has no voice for the language. */
const voice = {
  can: () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
  say(text, lang, k) {return new Promise(done => {if (!voice.can()) return done(false); const s = speechSynthesis, u = new SpeechSynthesisUtterance(text), base = lang.split('-')[0], want = base === 'zh' ? ['zh-tw', 'zh-hant'] : [base], all = s.getVoices(), low = v => v.lang.toLowerCase().replace('_', '-'), v = all.find(v => want.some(w => low(v).startsWith(w))) || all.find(v => low(v).startsWith(base)); if (all.length && !v) return done(false);
    u.lang = v ? v.lang : base === 'zh' ? 'zh-TW' : {ja: 'ja-JP', ko: 'ko-KR', en: 'en-US'}[base] || lang; if (v) u.voice = v; u.rate = .96; let t = 0, began = false; const beat = () => {if (k) k.want.talk = .55 + .45 * Math.abs(Math.sin(performance.now() / 170) * Math.sin(performance.now() / 410));}; u.onstart = () => {began = true; t = setInterval(beat, 70);}; const end = ok => {clearInterval(t); clearTimeout(late); if (k) k.want.talk = 0; done(ok);}; u.onend = () => end(began); u.onerror = () => end(false); const late = setTimeout(() => began || (s.cancel(), end(false)), 3500); voice.now = u; s.speak(u);});},
  stop() {if (voice.can()) speechSynthesis.cancel();}
};
window.KUKU = {version: '1.0.1', mount: (box, o = {}) => {const s = new Screen(box, o); return Object.assign(s.k, {screen: s, freeze: v => s.freeze(v), repaint: () => s.fit(), remove: () => s.remove()});}, MOVES, motions: Object.keys(MOVES), facing, during, swim, stay, V3, voice, build, bones, REST, webTexture, VERT, FRAG, Kuku, parts: {JOINT, SHOULDER, FIN, TOP, LOW}};

})();
