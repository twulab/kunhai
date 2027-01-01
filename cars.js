/* KUNHAI 車輛 / vehicles. Original shapes drawn by this code: no make, no badge, blank plates. They are set dressing at the places where
   the block cars stood, not a parking plan. khCars() gives one mesh per type: position, colour, smooth normal, glass/lamp outline, paint.
   level 0 is for a car beside the visitor, 1 for the middle distance and phones, 2 for far away. */
window.khCars = level => {
  'use strict';
  const by = (...v) => v[level], mix = (a, b, u) => a + (b - a) * u, PI = Math.PI;
  // smooth curve through [x, value] pairs, without overshoot
  const curve = p => {
    const n = p.length, d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0]));
    const m = p.map((q, i) => i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
    return x => {
      if (x <= p[0][0]) return p[0][1]; if (x >= p[n - 1][0]) return p[n - 1][1];
      let i = 0; while (x > p[i + 1][0]) i++;
      const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
      return p[i][1] * (2 * t3 - 3 * t2 + 1) + h * m[i] * (t3 - 2 * t2 + t) + p[i + 1][1] * (3 * t2 - 2 * t3) + h * m[i + 1] * (t3 - t2);
    };
  };
  const DARK = [22, 23, 25], GLASS = [13, 18, 21], LAMP = [214, 222, 230], TAIL = [150, 8, 10], RIM = [138, 141, 145], TYRE = [20, 20, 21];

  function build(s) {
    const pos = [], col = [], nor = [], msk = [];
    // grid of points -> triangles with normals averaged over the grid
    function grid(rows, closeU) {
      const R = rows.length, C = rows[0].length, N = rows.map(r => r.map(() => [0, 0, 0]));
      const quad = [];
      for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) for (const [a, b, c] of [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]]) {
        const A = rows[a[0]][a[1]].p, B = rows[b[0]][b[1]].p, D = rows[c[0]][c[1]].p;
        const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [D[0] - A[0], D[1] - A[1], D[2] - A[2]];
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
        if (l < 1e-9) continue;
        for (const q of [a, b, c]) for (let k = 0; k < 3; k++) N[q[0]][q[1]][k] += n[k] / Math.sqrt(l);
        quad.push([a, b, c]);
      }
      if (closeU) for (let i = 0; i < R; i++) for (let k = 0; k < 3; k++) N[i][0][k] = N[i][C - 1][k] = N[i][0][k] + N[i][C - 1][k];
      for (const t of quad) for (const [i, j] of t) {
        const v = rows[i][j], n = N[i][j], l = Math.hypot(...n) || 1;
        pos.push(...v.p); col.push(...v.c); nor.push(n[0] / l, n[1] / l, n[2] / l); msk.push(v.m ?? -.1, v.w ?? -3.5);
      }
    }
    const C = {}; for (const k in s.c) C[k] = curve(s.c[k]);
    const r = s.wheel, arch = r + .045, axles = s.axles, F = s.front, B = s.back;
    // where the cuts through the body go
    const xs = []; const step = by(.075, .15, .30);
    for (let x = B; x < F; x += step) xs.push({x});
    for (const e of by([.004, .012, .025, .045, .07, .1, .14], [.006, .03, .08], [.03])) xs.push({x: F - e}, {x: B + e});
    xs.push({x: F}, {x: B});
    for (const a of axles) {
      const n = by(14, 10, 6); for (let i = 0; i <= n; i++) xs.push({x: a - arch * Math.cos(PI * i / n), a});
      xs.push({x: a - arch - 1e-4}, {x: a + arch + 1e-4});
    }
    for (const e of [...s.screen.flat(), ...s.pillars.flatMap(b => [b - .035, b + .035])]) if (!xs.some(q => q.a === undefined && Math.abs(q.x - e) < .006)) xs.push({x: e});
    if (level < 2) for (const d of s.doors) xs.push({x: d - .009}, {x: d, cut: 1}, {x: d + .009});
    const X = xs.filter(q => q.a !== undefined || !axles.some(a => Math.abs(q.x - a) < arch)).sort((p, q) => p.x - q.x);

    const rows = X.map(({x, a, cut}) => {
      const v = k => C[k](x), flare = Math.max(...axles.map(q => Math.exp(-(((x - q) / (arch * 1.05)) ** 4)))) * (s.flare ?? .012);
      let zb = v('zb'); if (a !== undefined) zb = Math.max(zb, r + .01 + Math.sqrt(Math.max(0, arch * arch - (x - a) ** 2)));
      const end = Math.min(F - x, x - B), q = Math.max(0, 1 - end / s.nose) ** s.pow, keep = 1 - s.taper * (.55 * q + .45 * (1 - Math.sqrt(1 - q * q)));
      const zm = Math.max(v('zm'), zb + .05), ym = (v('ym') + flare) * keep, K = [
        [0, zb], [ym - s.tuck, zb], [ym, zm], [v('ys') * keep, Math.max(v('zs'), zm + .04)], [v('yr') * keep, v('zr')], [0, v('zt')]], rad = [0, .05, .22, s.edge, .1, 0];
      if (K[4][1] < K[3][1] + .012) K[4][1] = K[3][1] + .012;
      const out = [], seg = by([2, 2, 4, 6, 6], [1, 1, 2, 4, 4], [1, 1, 1, 2, 2]), dir = (p, q) => {const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l, l];};
      let from = K[0];
      for (let i = 1; i < 6; i++) {
        const p = K[i - 1], q = K[i], d = dir(p, q);
        let to = q, next;
        if (i < 5) {const e = dir(q, K[i + 1]), m = Math.min(rad[i], d[2] * .42, e[2] * .42); to = [q[0] - d[0] * m, q[1] - d[1] * m]; next = [q[0] + e[0] * m, q[1] + e[1] * m];}
        const n = seg[i - 1], on = Array.from({length: n}, (_, j) => j / n), put = (j, u) => {if (j > 0 && j < n) on[j] = Math.max(on[j - 1] + .01, Math.min(.98, u));};
        if (i === 4 && n > 2) {const h = to[1] - from[1] || 1, a = (K[3][1] + .035 - from[1]) / h, e = (K[4][1] - .045 - from[1]) / h; put(1, a); for (let j = 2; j < n; j++) put(j, a + (e - a) * (j - 1) / (n - 2));}
        if (i === 5 && n > 2) {const a = (from[0] - v('yr') * keep + .05) / (from[0] || 1); put(1, a); for (let j = 2; j < n; j++) put(j, a + (1 - a) * (j - 1) / (n - 1));}
        for (let j = 0; j < n; j++) {const u = on[j], b = s.bulge[i - 1] * 4 * u * (1 - u); out.push([mix(from[0], to[0], u) + d[1] * b, mix(from[1], to[1], u) - d[0] * b, i]);}
        if (i < 5) {const c = by(4, 2, 1); for (let j = 0; j < c; j++) {const u = j / c; out.push([mix(mix(to[0], q[0], u), mix(q[0], next[0], u), u), mix(mix(to[1], q[1], u), mix(q[1], next[1], u), u), i + .5]);} from = next;} else out.push([...to, 5]);
      }
      const zs = K[3][1], zr = K[4][1], yr = v('yr') * keep;
      return {x, cut, pts: out, zs, zr, yr, low: v('zb') + s.skirt};
    });
    // colour, glass and lamps of one point of the body. m is the distance to the edge of a window or lamp, above 0 inside.
    const look = ([y, z, part], x, t, cap) => {
      let c = GLASS, w, m = -.1;
      w = part <= 1.2 ? -3.5 : .5 + Math.max(-4, Math.min(4, (z - t.low) / .05)); if (w < 1) c = DARK;
      if (!cap && part >= 3 && part <= 4.6 && x < s.cowl + .3 && x > s.tail - .12 && t.zr - t.zs > .05) {       // side windows, cut by the pillars
        let d = Math.min(z - t.zs - .035, (t.zr - .045 - z) * .9);
        for (const b of s.pillars) d = Math.min(d, Math.abs(x - b) - .035);
        if (s.glassBack) d = Math.min(d, x - s.glassBack - (z - t.zs) * .35);
        m = Math.max(m, d);
      }
      if (!cap && part >= 4) for (const [lo, hi] of s.screen) m = Math.max(m, Math.min(t.yr - .05 - y, (x - lo) * .8, (hi - x) * .8));
      for (const l of s.lamps) {
        const d = Math.min((x - l.x[0]), (l.x[1] - x), z - l.z[0] - l.k * (x - l.x[1]), l.z[1] + l.k * (x - l.x[1]) - z, y - l.y - l.t * (z - l.z[0]));
        if (d > m && part > 1.5 && part < 5) {m = d; if (d > -.03) c = l.c;}
      }
      if (t.cut && !cap && part >= 1.9 && part <= 3.6) {y -= .008; w = -3.5; c = [8, 8, 9]; m = -.1;}
      return {p: [x, y, z], c, w, m: Math.max(-.1, Math.min(m, .4))};
    };
    const both = h => h.concat(h.slice(0, -1).reverse().map(q => ({...q, p: [q.p[0], -q.p[1], q.p[2]]})));
    const body = rows.map(t => both(t.pts.map(q => look(q, t.x, t))));
    // round the two ends off in rings that close on the middle
    const skin = {};
    for (const [t, d] of [[rows[0], -1], [rows.at(-1), 1]]) {
      const z = t.pts.map(q => q[1]), mid = (Math.min(...z) + Math.max(...z)) / 2, hz = Math.max(...z) - mid, hy = Math.max(...t.pts.map(q => q[0]));
      const dome = d < 0 ? s.dome : s.bow ?? s.dome;
      skin[d] = (y, q) => t.x + d * dome * Math.max(0, 1 - (y / hy) ** 2) * Math.max(0, 1 - ((q - mid) / hz) ** 2);
      for (const k of by([.93, .82, .66, .45, .22, .001], [.88, .6, .001], [.7, .001])) {
        const ring = both(t.pts.map(([y, q, part]) => look([y * k, mid + (q - mid) * k, part === 5 ? 4.9 : Math.max(part, 1.6)], skin[d](y * k, mid + (q - mid) * k), t, 1)));
        d < 0 ? body.unshift(ring) : body.push(ring);
      }
    }
    grid(body);
    // thin parts that lie on the front (1) or the back (-1): grille, intake, plate, lamps, bus windows. centre y/z, size, corner radius
    let lift = .003;
    const panel = (d, y, z, w, h, c, r = .02, glass = 0) => {
      lift += .0008; r = Math.min(r, w / 2, h / 2);
      const line = s => {const e = by([0, .12, .35, .65, 1], [0, .3, 1], [0, 1]).map(v => v * r), m = by(6, 4, 3), o = [...e]; for (let i = 1; i < m; i++) o.push(mix(r, s - r, i / m)); return o.concat(e.map(v => s - v).reverse());};
      const g = line(h).map(v => line(w).map(u => {
        const a = Math.max(0, r - Math.min(u, w - u)), b = Math.max(0, r - Math.min(v, h - v)), Y = y + u - w / 2, Z = z + v - h / 2;
        return {p: [skin[d](Y, Z) + d * lift, Y, Z], c, w: -10, m: (glass ? 0 : -1) + Math.max(-.03, Math.min(.03, r - Math.hypot(a, b)))};
      }));
      grid(d > 0 ? g : g.map(q => q.reverse()));
    };
    const box = (x, y, z, a, b, c, colour, w = 0) => {
      const P = (i, j, k) => ({p: [x + i * a / 2, y + j * b / 2, z + k * c / 2], c: colour, w: w ? 4.5 : -3.5});
      for (const f of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const k = f.findIndex(Boolean), q = (u, v) => {const t = [u, v]; t.splice(k, 0, f[k]); return P(...t);}; grid([[q(-1, -1), q(1, -1)], [q(-1, 1), q(1, 1)]]);
      }
    };
    s.parts(panel, box);
    // wheels
    const turn = by(32, 20, 12);
    for (const a of axles) for (const side of [1, -1]) {
      const yc = side * (s.track - .11), lathe = (profile, c) => grid(profile.map(([rr, y]) => Array.from({length: turn + 1}, (_, i) => ({p: [a + rr * Math.cos(2 * PI * i / turn), yc + side * y, r + rr * Math.sin(2 * PI * i / turn)], c}))), 1);
      const q = r - .1;
      lathe(by([[q, -.1], [r - .03, -.108], [r - .006, -.09], [r, -.06], [r, .06], [r - .006, .09], [r - .03, .108], [q + .005, .1]], [[q, -.1], [r - .01, -.1], [r, -.06], [r, .06], [r - .01, .1], [q + .005, .1]], [[q, -.1], [r, -.08], [r, .08], [q, .1]]), TYRE);
      if (level > 1) {lathe([[q, .09], [q * .9, .07], [0, .075]], [96, 98, 101]); continue;}
      lathe([[q + .006, .1], [q - .012, .094], [q - .02, .05], [q - .03, -.06]], RIM);
      lathe([[q - .02, -.01], [q * .55, .005], [.0, .005]], [34, 35, 37]);
      lathe([[q * .62, .012], [q * .3, .014]], [96, 97, 99]);
      lathe([[.06, .06], [.055, .088], [0, .094]], RIM);
      const n = s.spokes || 5, L = q - .015;
      for (let k = 0; k < n; k++) for (const o of s.twin ? [-.13, .13] : [0]) {
        const t = 2 * PI * k / n + .3 + o, cs = Math.cos(t), sn = Math.sin(t), sp = (d, e, y) => ({p: [a + d * cs - e * sn, yc + side * y, r + d * sn + e * cs], c: RIM});
        const w0 = s.twin ? .016 : .03, w1 = s.twin ? .012 : .021;
        grid([[sp(.045, -w0, .03), sp(L, -w1, .03)], [sp(.045, -w0, .078), sp(L, -w1, .09)]]); grid([[sp(.045, -w0, .078), sp(L, -w1, .09)], [sp(.045, w0, .078), sp(L, w1, .09)]]); grid([[sp(.045, w0, .078), sp(L, w1, .09)], [sp(.045, w0, .03), sp(L, w1, .03)]]);
      }
    }
    // mirrors
    if (s.mirror) for (const side of [1, -1]) {
      const [mx, my, mz, a, b, c] = s.mirror, g = [];
      const R = by(8, 5, 3), C = by(12, 8, 6); for (let i = 0; i <= R; i++) g.push(Array.from({length: C + 1}, (_, j) => {const t = PI * i / R, f = 2 * PI * j / C, e = v => Math.sign(v) * Math.abs(v) ** .7; return {p: [mx + a * e(Math.sin(t) * Math.cos(f)), side * (my + b * e(Math.sin(t) * Math.sin(f))), mz + c * e(Math.cos(t))], c: DARK, w: s.twin || s.spokes < 8 ? 4.5 : -3.5};}));
      grid(g, 1); box(mx, side * (my - b - .02), mz - c * .55, .05, .1, .03, DARK);
    }
    const n = pos.length / 3, data = new Uint8Array(n * 16), f = new Float32Array(data.buffer), ex = new Float32Array(n * 5);
    for (let i = 0; i < n; i++) {f.set(pos.slice(i * 3, i * 3 + 3), i * 4); data.set(col.slice(i * 3, i * 3 + 3), i * 16 + 12); ex.set(nor.slice(i * 3, i * 3 + 3), i * 5); ex.set(msk.slice(i * 2, i * 2 + 2), i * 5 + 3);}
    return {data, extra: ex, count: n, half: [Math.max(F, -B), s.track]};
  }

  const head = (x0, x1, z0, z1, y, k = .2) => ({x: [x0, x1], z: [z0, z1], y, t: -.5, k, c: LAMP}), rear = (x0, x1, z0, z1, y, t = .3) => ({x: [x0, x1], z: [z0, z1], y, t, k: 0, c: TAIL});
  const base = {nose: .6, pow: 2.5, taper: .30, tuck: .07, edge: .045, bulge: [0, .004, .012, .014, .02], skirt: .04, twin: 1, screen: [], dome: .045};
  const sedan = {...base, front: 2.3, back: -2.3, wheel: .335, axles: [1.38, -1.36], track: .86, cowl: .92, tail: -1.72,
    doors: [.72, -.22, -1.02], pillars: [-.24], glassBack: -1.38, screen: [[.3, .98], [-1.62, -.98]],
    c: {zb: [[-2.3, .3], [-2.05, .23], [-1.8, .2], [1.8, .18], [2.1, .2], [2.3, .27]], zm: [[-2.3, .6], [-1.5, .62], [1.5, .58], [2.3, .48]], ym: [[-2.3, .9], [-1.4, .915], [1.4, .91], [2.3, .9]],
      zs: [[-2.3, .88], [-2.1, .97], [-1.5, .965], [.9, .9], [1.6, .82], [2.1, .7], [2.3, .56]], ys: [[-2.3, .83], [-1.4, .85], [.8, .845], [1.6, .8], [2.3, .76]],
      zr: [[-2.3, .9], [-2.16, 1.01], [-1.72, 1.03], [-1, 1.36], [-.3, 1.405], [.26, 1.36], [.95, .945], [1.6, .86], [2.1, .73], [2.3, .58]], yr: [[-2.3, .7], [-1.72, .68], [-1, .575], [.25, .585], [.95, .72], [2.3, .62]],
      zt: [[-2.3, .93], [-2.18, 1.045], [-1.7, 1.065], [-1, 1.4], [-.3, 1.45], [.26, 1.405], [.95, .985], [1.6, .9], [2.1, .775], [2.3, .61]]},
    lamps: [head(1.86, 2.4, .6, .69, .42), rear(-2.5, -1.98, .8, .9, .46)], mirror: [.6, .985, .955, .085, .085, .058],
    parts(panel, box) {
      panel(1, 0, .535, .74, .085, [10, 10, 11], .035); panel(1, 0, .36, 1, .12, [10, 10, 11], .045); panel(1, 0, .45, .38, .1, [225, 226, 222], .012);
      for (const z of [.515, .535, .555]) panel(1, 0, z, .68, .006, [70, 72, 74], .003);
      panel(-1, 0, .855, .8, .024, TAIL, .012); panel(-1, 0, .68, .4, .12, [225, 226, 222], .012); panel(-1, 0, .42, 1.06, .1, [14, 14, 15], .04);
      for (const y of [.93, -.93]) {box(.02, y, .84, .18, .02, .024, DARK, 1); box(-.84, y, .85, .18, .02, .024, DARK, 1);}
      box(-1.1, 0, 1.42, .18, .035, .05, DARK, 1);
    }};
  const suv = {...base, front: 2.25, back: -2.25, wheel: .36, axles: [1.36, -1.32], track: .88, cowl: .95, tail: -2.05, skirt: .12, edge: .05, nose: .55, taper: .25,
    doors: [.74, -.22, -1.06], pillars: [-.24, -1.24], glassBack: -1.98, screen: [[.42, 1.02], [-2.16, -1.98]],
    c: {zb: [[-2.25, .38], [-2, .3], [-1.7, .27], [1.7, .25], [2, .28], [2.25, .36]], zm: [[-2.25, .74], [-1.4, .74], [1.4, .7], [2.25, .6]], ym: [[-2.25, .92], [-1.3, .935], [1.3, .93], [2.25, .91]],
      zs: [[-2.25, 1.0], [-2.05, 1.07], [.9, 1.02], [1.6, .95], [2.05, .86], [2.25, .72]], ys: [[-2.25, .84], [-1.3, .87], [.8, .865], [1.6, .84], [2.25, .8]],
      zr: [[-2.25, 1.05], [-2.14, 1.16], [-1.92, 1.52], [-1.3, 1.585], [-.2, 1.61], [.4, 1.57], [1, 1.07], [1.6, .995], [2.05, .9], [2.25, .745]], yr: [[-2.25, .74], [-2.05, .66], [-1.3, .635], [.4, .64], [1, .77], [2.25, .68]],
      zt: [[-2.25, 1.08], [-2.15, 1.2], [-1.94, 1.57], [-1.3, 1.635], [-.2, 1.66], [.4, 1.615], [1, 1.11], [1.6, 1.035], [2.05, .945], [2.25, .775]]},
    lamps: [head(1.84, 2.35, .76, .84, .4, .12), rear(-2.45, -1.96, .9, 1.02, .5)], mirror: [.64, 1.01, 1.085, .09, .09, .075],
    parts(panel, box) {
      panel(1, 0, .64, .92, .15, [11, 11, 12], .06); panel(1, 0, .45, 1.1, .11, [12, 12, 13], .04); panel(1, 0, .545, .38, .1, [225, 226, 222], .012);
      for (const z of [.6, .625, .65, .675]) panel(1, 0, z, .84, .007, [78, 80, 82], .003);
      panel(-1, 0, .985, .9, .026, TAIL, .013); panel(-1, 0, .8, .4, .12, [225, 226, 222], .012); panel(-1, 0, .55, 1.1, .11, [14, 14, 15], .045); box(2.15, 0, .33, .16, .9, .03, [120, 122, 124]);
      for (const y of [.95, -.95]) {box(.02, y, .95, .18, .02, .026, DARK, 1); box(-.86, y, .96, .18, .02, .026, DARK, 1);}
      box(-1.95, 0, 1.56, .16, .98, .022, DARK, 1);
    }};
  const hatch = {...base, front: 2.08, back: -1.98, wheel: .315, axles: [1.28, -1.25], track: .84, cowl: .86, tail: -1.84, edge: .045, nose: .55,
    doors: [.66, -.24, -1.0], pillars: [-.26], glassBack: -1.56, screen: [[.3, .94], [-1.92, -1.66]], spokes: 6, twin: 0,
    c: {zb: [[-1.98, .3], [-1.75, .22], [-1.5, .19], [1.55, .18], [1.85, .2], [2.08, .28]], zm: [[-1.98, .64], [-1.2, .62], [1.3, .58], [2.08, .5]], ym: [[-1.98, .88], [-1.2, .89], [1.3, .885], [2.08, .87]],
      zs: [[-1.98, .92], [-1.8, .98], [.8, .91], [1.45, .83], [1.88, .71], [2.08, .57]], ys: [[-1.98, .8], [-1.2, .825], [.8, .82], [1.45, .79], [2.08, .75]],
      zr: [[-1.98, .95], [-1.9, 1.04], [-1.62, 1.36], [-1, 1.425], [-.3, 1.45], [.26, 1.41], [.92, .95], [1.45, .865], [1.88, .74], [2.08, .59]], yr: [[-1.98, .7], [-1.8, .62], [-1, .585], [.25, .595], [.92, .71], [2.08, .62]],
      zt: [[-1.98, .98], [-1.91, 1.08], [-1.64, 1.41], [-1, 1.475], [-.3, 1.5], [.26, 1.455], [.92, .99], [1.45, .905], [1.88, .785], [2.08, .62]]},
    lamps: [head(1.66, 2.2, .61, .715, .4), rear(-2.2, -1.72, .8, .97, .52, -.2)], mirror: [.56, .955, .965, .08, .085, .06],
    parts(panel, box) {
      panel(1, 0, .54, .62, .06, [10, 10, 11], .03); panel(1, 0, .37, .96, .13, [10, 10, 11], .045); panel(1, 0, .46, .38, .1, [225, 226, 222], .012);
      panel(-1, 0, .74, .4, .12, [225, 226, 222], .012); panel(-1, 0, .45, 1, .11, [14, 14, 15], .045);
      for (const y of [.905, -.905]) {box(0, y, .85, .17, .02, .024, DARK, 1); box(-.82, y, .86, .17, .02, .024, DARK, 1);}
      box(-1.66, 0, 1.385, .15, .84, .02, DARK, 1);
    }};
  const bus = {...base, front: 3.9, back: -3.9, wheel: .42, axles: [2.35, -2.25], track: 1.1, cowl: 4, tail: -3.72, nose: .42, pow: 2.6, taper: .13, tuck: .05, edge: .05, bulge: [0, .004, .01, .01, .03], skirt: .1, twin: 0, spokes: 8, dome: .012, bow: .07, flare: 0,
    doors: [3.62, 2.86, -2.9], pillars: [2.84, 1.62, .4, -.82, -2.04, -3.1], glassBack: -3.7, screen: [],
    c: {zb: [[-3.9, .42], [-3.4, .32], [3.4, .3], [3.9, .36]], zm: [[-3.9, 1], [3.9, 1]], ym: [[-3.9, 1.2], [3.9, 1.2]], zs: [[-3.9, 1.32], [3.9, 1.32]], ys: [[-3.9, 1.19], [3.9, 1.19]],
      zr: [[-3.9, 2.5], [-3.7, 2.62], [3.5, 2.62], [3.9, 2.45]], yr: [[-3.9, 1.06], [3.9, 1.06]], zt: [[-3.9, 2.56], [-3.7, 2.74], [3.5, 2.74], [3.9, 2.52]]},
    lamps: [], mirror: [3.86, 1.3, 2.0, .05, .08, .17],
    parts(panel, box) {
      panel(1, 0, 1.79, 1.76, 1.2, GLASS, .12, 1); panel(-1, 0, 2.05, 1.6, .66, GLASS, .1, 1);
      for (const y of [.74, -.74]) {panel(1, y, .82, .34, .15, LAMP, .05, 1); panel(-1, y, 1.12, .14, .5, TAIL, .05, 1);}
      panel(1, 0, .8, .9, .12, [12, 12, 13], .05); panel(1, 0, .58, .4, .13, [225, 226, 222], .012); panel(-1, 0, .72, .4, .13, [225, 226, 222], .012); panel(-1, 0, 1.35, .9, .26, [24, 25, 26], .05);
      box(-.6, 0, 2.79, 2.3, 1.3, .15, [205, 206, 204]); box(0, 0, 2.43, 1, .1, .1, DARK);
    }};
  return {sedan: build(sedan), suv: build(suv), hatch: build(hatch), bus: build(bus)};
};
