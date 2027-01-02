/* KUNHAI: the whale the park is laid out as, confirmed by TONY on 2027-01-02. From the lake to the far end:
   lake (head), second torii, shrine, first torii with the wash basin on its right, restaurant, kinetic tail.
   1. In the 3D pages (/park/, /park/lake/site/, /tour/, /voyage/flight/, /worlds/ad/) this puts in what their models lack: the large
      tail that bends at A and tips its flukes at B, and the first torii. The shrine and its wash basin are in the models already.
   2. It makes the seven places open their notes, in the 3D pages and on /whale/. Closed until someone taps.
   3. parts(): the same models as layers with names, for every page that needs them (exploded views, lists of parts). See models/README.md.
   The tail is the one people move (design folder 2027-01-02, KH-T v1.0): a woven tail on two joints, three recumbent bicycles in front, a swing behind.
   Its size is one number, SPAN. Everything of the tail follows it; the bicycles and the swing stay as they are. stage.js loads this file. See WHALE.md and HANDOFF.md. */
(() => {
  'use strict';
  /* stage.js loads this twice: once to edit the page, once inside the page it writes, where every listener starts afresh. So there is no early return. */
  const SITE = 'https://kunhai-kinetic-tail.pages.dev/', OWN = 'https://kunhai-whale-tail.pages.dev/';      // OWN: the page about how people move this tail
  const SPAN = 28;                                                             // metres from tip to tip. TONY chose 28 on 2027-01-02, the most this site takes
  const K = SPAN / 24, RAD = Math.PI / 180;                                    // all curves below are for 24 metres
  const curve = (xs, ys) => {                                                  // smooth, without overshoot (pchip)
    const h = xs.slice(1).map((x, i) => x - xs[i]), d = h.map((v, i) => (ys[i + 1] - ys[i]) / v), n = d.length;
    const m = xs.map((_, i) => !i ? d[0] : i === n ? d[n - 1] : d[i - 1] * d[i] > 0 ? 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]) : 0);
    return x => {let i = 0; while (i < n - 1 && x > xs[i + 1]) i++; const s = (x - xs[i]) / h[i]; return (2 * s ** 3 - 3 * s * s + 1) * ys[i] + (s ** 3 - 2 * s * s + s) * h[i] * m[i] + (3 * s * s - 2 * s ** 3) * ys[i + 1] + (s ** 3 - s * s) * h[i] * m[i + 1];};
  };
  const FRONT = curve([0, .1, .19, .32, .5, .7, .88, 1], [.55, .62, .85, 1.45, 2.55, 4.05, 5.8, 7.35]), REAR = curve([0, .07, .2, .4, .6, .8, 1], [4.25, 5.2, 6.05, 6.35, 6.45, 6.75, 7.35]);
  const LEAN = curve([0, 5.4, 9.2, 12.4], [-1.6, -.55, .25, 1.35]), DEEP = curve([0, 2.2, 5.4, 9.2, 12.4], [2.8, 2.12, 1.66, .98, .74]), WIDE = curve([0, 2.2, 5.4, 9.2, 12.4], [3.35, 2.38, 1.74, 1.18, 1.22]);
  const TAIL = {
    at: [135.8, 78.7], span: SPAN, turn: -21.5 * RAD, rest: 52 * RAD,          // where it stands, which way it looks (east, a little south), how steep the flukes stand
    a: [-.55, 5.4], b: [1.35, 12.4], high: Math.round(184 * K) / 10, top: Math.round(19.7 * K),           // joints A and B (forward, up, at 24 metres); height at rest and at the top of the sway
    world(u, v, z) {const c = Math.cos(this.turn), s = Math.sin(this.turn); return [this.at[0] + K * (u * c - v * s), this.at[1] + K * (u * s + v * c), K * z];},
    stem(t, z, k = 1) {return this.world(LEAN(z) + DEEP(z) * k * Math.cos(t), WIDE(z) * k * Math.sin(t), z);},
    fluke(e, x, side = 0) {                                                    // e from tip to tip -1..1, x from the front edge to the rear edge, side: upper or lower net
      const a = Math.abs(e), c = FRONT(a) + (REAR(a) - FRONT(a)) * x, n = .9 * a ** 3.2 - .55 * a ** 1.7 + .22 * Math.sin(Math.PI * x) + side * .34 * (1 - a) ** .7 * (4 * x * (1 - x)) ** .6;
      return this.pitched(c, 12 * e, n);
    },
    pitched(c, v, n) {const f = this.rest; return this.world(this.b[0] + c * Math.cos(f) - n * Math.sin(f), v, this.b[1] + c * Math.sin(f) + n * Math.cos(f));}
  };
  /* the ground around it, in metres from the middle of its base */
  const PLAZA = [[-8, 17.1], [17.7, 12.7], [13.8, -22.9], [-8, -22.2]], RING = [[-5.45, -4.8], [-3.26, -14.4], [-2.79, -15.01], [-2.1, -15.29], [3.12, -17.34], [3.71, -17.37], [4.16, -17.11], [4.42, -16.67], [14.68, 9.39], [14.68, 9.9], [14.42, 10.35], [13.88, 10.65], [8.3, 12.85], [7.71, 12.87], [7.47, 12.77], [-1.22, 5.89], [-2.47, 5.73], [-3.66, 5.21], [-4.72, 4.37], [-5.45, 3.45]];      // at 28 metres; cut at the west, where the terrace of the restaurant begins at -5.7
  const BIKES = [[12.15, -8.5, 145], [11.2, -12.55, 132], [9.3, -16.2, 120]], LATER = [13.1, -4.7, 160], SWING = [-4.4, 11.05, -90, 2.4];       // places for the 28 m tail. The swing stands 0.45 m further east than in the design: the restaurant's terrace reaches x 130.1
  const inside = (x, y, grow = 1) => {x = (x - TAIL.at[0] - 3) / grow + 3; y = (y - TAIL.at[1] + 4) / grow - 4; return PLAZA.every((p, i) => {const q = PLAZA[(i + 1) % 4]; return (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]) <= 0;});};
  const GATE2 = -5.454, GATE1 = 25.5;                                          // x of the torii in the lake (in the models) and of the first one (added here)

  /* ---- shapes: triangles of 3 x 16 bytes, x y z and a colour ---- */
  function pen() {
    const out = [], tri = (a, b, c, k) => {out.push([a, k], [b, k], [c, k]);}, sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => {const l = Math.hypot(...a) || 1; return a.map(v => v / l);};
    const P = {
      quad(a, b, c, e, k) {tri(a, b, c, k); tri(a, c, e, k);},
      rod(a, b, r, k, n = 3, r2 = r) {
        const d = unit(sub(b, a)), p = unit(cross(d, Math.abs(d[2]) > .9 ? [1, 0, 0] : [0, 0, 1])), q = cross(d, p), ring = (c, i, r) => {const t = i / n * 2 * Math.PI; return c.map((v, j) => v + r * (p[j] * Math.cos(t) + q[j] * Math.sin(t)));};
        for (let i = 0; i < n; i++) P.quad(ring(a, i, r), ring(a, i + 1, r), ring(b, i + 1, r2), ring(b, i, r2), k);
      },
      ball(c, r, k, n = 4, m = 2) {
        const at = (i, j) => {const t = i / m * Math.PI, f = j / n * 2 * Math.PI; return [c[0] + r * Math.sin(t) * Math.cos(f), c[1] + r * Math.sin(t) * Math.sin(f), c[2] + r * Math.cos(t)];};
        for (let j = 0; j < n; j++) {tri(at(0, 0), at(1, j), at(1, j + 1), k); for (let i = 1; i < m - 1; i++) P.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), k); tri(at(m, 0), at(m - 1, j + 1), at(m - 1, j), k);}
      },
      leaf([x, y, z], w, h, t, k) {const c = w * Math.cos(t), s = w * Math.sin(t); tri([x - c, y - s, z], [x + c, y + s, z], [x + 4 * s, y - 4 * c, z + h], k);},
      plate(list, z0, z1, k) {
        for (let i = 2; i < list.length; i++) tri([...list[0], z1], [...list[i - 1], z1], [...list[i], z1], k);
        for (let i = 0; i < list.length; i++) {const a = list[i], b = list[(i + 1) % list.length]; P.quad([...a, z0], [...b, z0], [...b, z1], [...a, z1], k);}
      },
      line(list, r, k, n) {for (let i = 1; i < list.length; i++) P.rod(list[i - 1], list[i], r, k, n);},
      box([x, y, z], [l, w, h], k) {
        const c = [[x - l / 2, y - w / 2], [x + l / 2, y - w / 2], [x + l / 2, y + w / 2], [x - l / 2, y + w / 2]];
        for (let i = 0; i < 4; i++) {const a = c[i], b = c[(i + 1) % 4]; P.quad([...a, z], [...b, z], [...b, z + h], [...a, z + h], k);}
        P.quad(...c.map(p => [...p, z + h]), k); P.quad(...c.map(p => [...p, z]).reverse(), k);
      },
      disc([x, y], r, z0, z1, k, n = 48) {for (let i = 0; i < n; i++) {const p = j => [x + r * Math.cos(j / n * 2 * Math.PI), y + r * Math.sin(j / n * 2 * Math.PI)], a = p(i), b = p(i + 1); tri([x, y, z1], [...a, z1], [...b, z1], k); P.quad([...a, z0], [...b, z0], [...b, z1], [...a, z1], k);}},
      raw() {const b = new Uint8Array(out.length * 16), f = new Float32Array(b.buffer); out.forEach(([p, k], i) => {f.set(p, i * 4); b.set([...k, 255], i * 16 + 12);}); return b;}
    };
    return P;
  }
  function tail() {
    const [X, Y] = TAIL.at, TAU = 2 * Math.PI, net = [224, 231, 232], edge = [245, 248, 247], dot = [255, 255, 254], white = [238, 238, 233], grey = [124, 130, 135], dark = [44, 47, 51], red = [200, 32, 38], body = [206, 208, 207], legs = [92, 98, 106];
    const upto = (n, f) => Array.from({length: n + 1}, (_, i) => f(i / n)), W = (u, v, z) => TAIL.world(u, v, z), G = .14;                // G: top of the plaza
    const stem = pen(), fins = pen(), mast = pen(), fork = pen(), weight1 = pen(), weight2 = pen(), base = pen(), people = pen(), swing = pen(), light = pen(), floor = pen(), green = pen();
    /* the woven stem: a fixed part, a moving part above joint A, a flexible sleeve at joint B */
    const weave = (p, at, n, rows, r0) => {
      for (const f of [-1, 1]) for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {const q = t => at(TAU * (i + f * (j + t) / 2) / n, (j + t) / rows), m = q(.5); p.rod(q(0), m, .034, net); p.rod(m, q(1), .034, net);}
      for (let j = 0; j <= rows; j++) p.line(upto(30, t => at(t * TAU, j / rows)), j && j < rows ? .036 : r0, j && j < rows ? net : edge);
    };
    weave(stem, (t, s) => TAIL.stem(t, .2 + 4.86 * s), 22, 8, .09); weave(stem, (t, s) => TAIL.stem(t, 5.74 + 5.71 * s), 22, 10, .07);
    weave(stem, (t, s) => {const v = 2.15 * Math.sin(t), a = TAIL.stem(t, 11.45), b = TAIL.pitched(.98 + .2 * (v / 2.15) ** 2, v, -.36 * Math.cos(t)), h = s * s * (3 - 2 * s); return a.map((q, i) => q * (1 - h) + b[i] * h + (i === 2 ? (s - h) * .9 * K : 0));}, 22, 5, .05);
    for (const [z0, z1, rows] of [[.2, 5.06, 8], [5.74, 11.45, 10]]) for (let j = 0; j <= rows; j++) for (let i = j % 2; i < 22; i += 2) stem.ball(TAIL.stem(TAU * (i + j / 2) / 22, z0 + (z1 - z0) * j / rows, 1.02), .062, dot);
    /* the two flukes: ribs, two woven nets above and below, two beams, the outline */
    const N = 20, M = 9, e = i => Math.sign(i) * (Math.abs(i) / N) ** .92 * .985;
    for (const s of [1, -1]) {
      for (let i = -N; i <= N; i++) fins.line(upto(M, x => TAIL.fluke(e(i), x, s)), .033, net);
      for (const f of [1, -1]) for (let k = -N - M; k <= N; k++) {
        if (Math.abs(k + N) % 2 !== (s > 0 ? 0 : 1)) continue; const line = [];
        for (let j = 0; j <= M; j++) if (k + j >= -N && k + j <= N) line.push(TAIL.fluke(e(k + j), (f > 0 ? j : M - j) / M, s));
        if (line.length > 1) fins.line(line, .026, net);
      }
      for (let i = -N; i <= N; i++) for (let j = 1; j < M; j++) fins.ball(TAIL.fluke(e(i), j / M, s * 1.18), .062, dot);
    }
    for (let i = 1; i < 2 * N; i++) fins.ball(TAIL.fluke(Math.min(.99, e(i - N) + .5 / N), 1), .062, dot);
    const long = (x, r, w, k, n, m) => {const p = upto(n, t => (2 * t - 1) * w); p.slice(1).forEach((b, i) => {const a = p[i], R = v => K * r * (1 - .62 * Math.abs(v)); fins.rod(TAIL.fluke(a, x), TAIL.fluke(b, x), R(a), k, m, R(b));});};
    long(0, .12, 1, edge, 96, 5); long(1, .1, 1, edge, 96, 5); long(.28, .2, .9, white, 60, 6); long(.6, .2, .9, white, 60, 6);
    /* what moves it: mast, two counterweights, the red rods that keep the second one in step with the flukes, a black guard over joint A */
    const [au, az] = TAIL.a, [bu, bz] = TAIL.b, f = TAIL.rest, hu = .55 * Math.sin(f), hz = -.55 * Math.cos(f), L = Math.hypot(au - bu, az - bz), du = (au - bu) / L, dz = (az - bz) / L;
    mast.line(upto(8, t => W(LEAN(az + (bz - az) * t), 0, az + (bz - az) * t)), .21 * K, legs, 8);
    for (const v of [-.26, .26]) mast.rod(W(au + hu, v, az + hz), W(bu + hu, v, bz + hz), .06 * K, red, 6);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 32; i++) {const q = (i, j) => TAIL.stem(i / 32 * TAU, az - .36 + .09 * j, j % 2 ? .94 : 1); mast.quad(q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), dark);}
    fork.rod(W(bu, -1.35, bz), W(bu, 1.35, bz), .13 * K, grey, 8); for (const v of [-1, 1]) for (const x of [.28, .6]) fork.rod(W(bu, v * .75, bz), TAIL.fluke(v * .11, x), .09 * K, grey, 6);
    weight1.rod(W(au, 0, az), W(au + du * 3.3, 0, az + dz * 3.3), .13 * K, grey, 8); for (let i = -2; i < 3; i++) {const u = au + du * (3.3 + i * .17), z = az + dz * (3.3 + i * .17); weight1.rod(W(u - .0, 0, z - .07), W(u, 0, z + .07), .74 * K, dark, 14); weight1.disc(W(u, 0, z).slice(0, 2), .74 * K, K * (z + .065), K * (z + .07), dark, 14);}
    for (const v of [-.52, .52]) {const u = au - Math.cos(f), z = az - Math.sin(f); weight2.rod(W(au, v, az), W(u, v, z), .09 * K, grey, 6); weight2.box(W(u, v, z - .39), [.7 * K, .66 * K, .78 * K], dark);}
    for (const u of [-1, 1]) for (const v of [-1, 1]) base.rod(W(-1.6 + u * 1.9, v * 2.35, 0), W(au + u * .28, v * 1.18, az - .3), .14 * K, legs, 8);
    base.rod(W(au, -1.62, az), W(au, 1.62, az), .15 * K, grey, 8); for (const v of [-1, 1]) base.rod(W(au, v * 1.38, az), W(au, v * 1.62, az), .36 * K, dark, 14);
    /* the ground: a plaza, the planting nobody walks into, its fence, a ring under the base */
    const near = ([x, y]) => [X + x, Y + y], ring = RING.map(near), hoop = [...ring, ring[0]];
    floor.plate([...PLAZA].reverse().map(near), -.2, G, [176, 176, 172]); floor.plate(upto(39, t => TAIL.stem(t * TAU * 39 / 40, 0, 1.12).slice(0, 2)), 0, G + .2 * K, [196, 196, 191]); green.plate(ring, 0, G + .1, [74, 104, 62]);
    for (let i = 0, a = 7; i < 2200; i++) {
      const r = () => (a = a * 16807 % 2147483647) / 2147483647, t = Math.floor(r() * ring.length), p = ring[t], q = ring[(t + 1) % ring.length], c = near([3.2 * K, -1.5 * K]), s = r(), l = Math.sqrt(r()) * .97, x = c[0] + (p[0] + (q[0] - p[0]) * s - c[0]) * l, y = c[1] + (p[1] + (q[1] - p[1]) * s - c[1]) * l, h = .2 + .34 * r(), w = r() * 3.1416;
      if (Math.hypot(x - X + 1.5 * K, y - Y - .6 * K) > 3.9 * K) for (const g of [0, 2.1, 4.2]) green.leaf([x + .05 * Math.cos(w + g), y + .05 * Math.sin(w + g), G + .08], .032, h * (1 - g / 14), w + g, [66 + 46 * s, 110 + 34 * l, 54]);
    }
    for (const [z, r] of [[1.2, .028], [.14, .02]]) base.line(hoop.map(p => [...p, G + z]), r, grey, 4);
    hoop.slice(1).forEach((b, i) => {const a = hoop[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .3)); for (let j = 0; j < n; j++) {const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n; base.rod([x, y, G], [x, y, G + 1.2], .012, grey);}});
    /* the people: three recumbent bicycles in an arc, room for a fourth, a swing. Each sends its light to the tail along the ground */
    const spot = ([x, y, t]) => {const c = Math.cos(t * RAD), s = Math.sin(t * RAD); return (l, w, h = 0) => [X + x + l * c - w * s, Y + y + l * s + w * c, G + .02 + h];};
    const mat = (s, l, w, filled) => {const p = spot(s), q = [[-l / 2, -w / 2], [l / 2, -w / 2], [l / 2, w / 2], [-l / 2, w / 2]].map(v => p(...v)); if (filled) floor.plate(q.map(v => v.slice(0, 2)), G - .02, G + .02, [72, 76, 79]); base.line([...q, q[0]].map(v => [v[0], v[1], G + .04]), .035, red, 4);};
    const cable = s => {const p = spot(s)(0, 0), q = upto(59, t => TAIL.stem(t * TAU, 0, 1.15)).sort((a, b) => Math.hypot(a[0] - p[0], a[1] - p[1]) - Math.hypot(b[0] - p[0], b[1] - p[1]))[0], n = [-(q[1] - p[1]) * .1, (q[0] - p[0]) * .1]; light.line(upto(24, t => [0, 1].map(i => p[i] + (q[i] - p[i]) * t + n[i] * Math.sin(t * TAU) * (1 - t)).concat(t > .16 ? G + .3 : G + .07)), .05, dot, 4);};
    for (const b of BIKES) {
      mat(b, 3.8, 2, 1); cable(b); const p = spot(b), P = people, tube = (list, r, k, n = 6) => P.line(list.map(v => p(...v)), r, k, n);
      tube([[-.92, 0, .05], [.82, 0, .05]], .1, dark, 4); tube(upto(8, t => [-.72 + 1.25 * t, 0, .3 + .18 * Math.sin(t * Math.PI) + .1 * t]), .055, white); tube([[-.6, 0, .05], [-.55, 0, .36]], .045, white); tube([[.42, 0, .05], [.34, 0, .6]], .045, white);
      for (let i = 0; i < 5; i++) {const a = -.2 + .1 * i; tube([[-.2, a, .52], [-.48, a, .5], [-.84, a * .9, 1.12]], .055, dark, 4);}
      tube([[.62, -.07, .36], [.62, .07, .36]], .25, grey, 18); light.line(upto(18, t => p(.62 + .27 * Math.cos(t * TAU), 0, .36 + .27 * Math.sin(t * TAU))), .02, dot);
      tube([[-.36, 0, .62], [-.51, 0, .84], [-.66, 0, 1.06]], .15, body, 9); P.ball(p(-.72, 0, 1.32), .125, body, 10, 7);
      for (const v of [-1, 1]) {const h = v > 0 ? .1 : -.1; tube([[-.66, v * .18, 1.02], [-.38, v * .29, .74], [-.03, v * .265, .8]], .038, body); tube([[-.34, v * .24, .44], [-.16, v * .27, .74], [-.02, v * .265, .8]], .02, white, 4); tube([[-.36, v * .09, .6], [-.03 + h * .5, v * .1, .87 - h * .3], [.32 + h, v * .15, .62 + h]], .06, legs); tube([[.28 + h, v * .15, .66 + h], [.44 + h, v * .15, .76 + h]], .04, legs);}
    }
    mat(LATER, 3.8, 2, 0); mat(SWING, 9.6, 5.86, 1); cable([SWING[0] + 1.2, SWING[1] - 4.4, 0]);
    {
      const p = spot(SWING), H = SWING[3], S = H - .45, tube = (P, list, r, k, n = 6) => P.line(list.map(v => p(...v)), r, k, n);
      for (const v of [-1, 1]) for (const u of [-1, 1]) tube(people, upto(8, t => [u * 1.05 * (1 - t) ** .75, v * (1.1 + .18 * (1 - t)), H * t]), .055, white); tube(people, [[0, -1.16, H], [0, 1.16, H]], .065, white); for (const v of [-.28, .28]) tube(people, [[0, v - .05, H], [0, v + .05, H]], .09, red, 8);
      for (const v of [-.28, .28]) tube(swing, [[0, v, H], [0, v, H - S]], .016, grey); tube(swing, [[0, -.3, H - S], [0, .3, H - S]], .07, dark, 4);
      tube(swing, [[-.02, 0, H - S + .1], [-.1, 0, H - S + .56]], .13, body, 9); swing.ball(p(-.11, 0, H - S + .8), .115, body, 10, 7);
      for (const v of [-1, 1]) {tube(swing, [[0, v * .08, H - S + .09], [.4, v * .09, H - S + .09], [.46, v * .09, H - S - .3]], .055, legs); tube(swing, [[-.1, v * .17, H - S + .52], [.06, v * .24, H - S + .36], [.01, v * .28, H - S + .64]], .035, body);}
    }
    const one = (kind, p, part, move, r, z) => ({kind, raw: p.raw(), part, ...(move ? {tail: move} : {}), center: [X + 2, Y, z / 2], radius: r});
    /* the third word: how it moves. 2 bends with the stem, 3 flukes, 4 with A, 5 beside the flukes, 6 the swing, 7 stands still and glows */
    return [one('fin', stem, 'stem', 2, 9 * K, 14 * K), one('fin', fins, 'flukes', 3, 15 * K, 31 * K), one('steel', mast, 'mast', 2, 9 * K, 14 * K), one('steel', fork, 'fork', 3, 8 * K, 28 * K), one('steel', weight1, 'weight1', 4, 6 * K, 8 * K), one('steel', weight2, 'weight2', 5, 6 * K, 8 * K), one('steel', base, 'base', 0, 24, 4), one('steel', people, 'stations', 0, 22, 3), one('steel', swing, 'swing', 6, 16, 3), one('fin', light, 'light', 7, 22, 1), one('gravel', floor, 'floor', 0, 27, 1), one('grass', green, 'planting', 0, 18 * K, 1)];
  }
  const bytes = g => g.raw || (Uint8Array.fromBase64 ? Uint8Array.fromBase64(g.data) : Uint8Array.from(atob(g.data), c => c.charCodeAt(0)));
  const move = (raw, f) => {raw = raw.slice(); const v = new Float32Array(raw.buffer); for (let i = 0; i < v.length; i += 4) [v[i], v[i + 1]] = f(v[i], v[i + 1]); return raw;};

  /* ---- into a 3D page's list of meshes, before they are drawn ---- */
  function into(groups) {
    if (groups.some(g => g.tail)) return groups;
    const old = groups.findIndex(g => g.kind === 'fin' && !g.instances); if (old < 0) return groups;
    const more = [];
    groups.splice(old, 1);
    for (const g of groups) {
      if (g.instances) {                                         // no tree under the tail or the first torii
        const raw = bytes({data: g.instances}).slice(), v = new Float32Array(raw.buffer);
        for (let i = 0; i < v.length; i += 5) if (inside(v[i], v[i + 1], 1.12) || Math.abs(v[i] - GATE1) < 3 && v[i + 1] > 66 && v[i + 1] < 79) v[i + 4] = 1e-4;
        g.instances = pack(raw);
      } else if (g.kind === 'steel') {                           // the footing of the small old tail
        const raw = bytes(g), v = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4), keep = [];
        for (let i = 0; i < raw.length; i += 48) if (!((raw[i + 12] === 80 && raw[i + 13] === 98 || raw[i + 12] === 179 && raw[i + 13] === 137) && v[i / 4] > 130 && v[i / 4] < 150 && v[i / 4 + 1] > 70 && v[i / 4 + 1] < 94)) keep.push(i);
        if (keep.length * 48 < raw.length) {const out = new Uint8Array(keep.length * 48); keep.forEach((i, n) => out.set(raw.subarray(i, i + 48), n * 48)); g.raw = out;}
      }
    }
    for (const g of groups) if (g.zone === 'G' && !g.instances && g.kind !== 'gravel') more.push({...g, raw: move(bytes(g), (x, y) => [x - GATE2 + GATE1, y]), center: g.center && [g.center[0] - GATE2 + GATE1, g.center[1], g.center[2]]});
    for (const g of more) g.zone = 'G1'; for (const g of [...more, ...tail()]) groups.push({data: 'x', zone: 'T', ...g});
    return groups;
  }
  const pack = a => {let t = ''; for (let i = 0; i < a.length; i += 8190) t += btoa(String.fromCharCode(...a.subarray(i, i + 8190))); return t;};


  /* ---- the same models as layers with names: [{id, name, en, zone, kind, groups}] ---- */
  const ZONES = {site: ['基地與湖', 'Site and lake'], A: ['親子餐廳', 'Restaurant'], B: ['極限冒險場', 'Adventure course'], C: ['探索教育場', 'Discovery yard'], D: ['生態教育屋', 'Ecology centre'], E: ['園區管理室', 'Park office'], F: ['神社', 'Shrine'], G: ['第二座鳥居', 'Second torii'], G1: ['第一座鳥居', 'First torii'], H: ['廁所 1', 'Toilet 1'], I: ['廁所 2', 'Toilet 2'], J: ['團康活動區', 'Group area'], T: ['鯨尾', 'Kinetic tail'], W: ['洗手台', 'Wash basin'], road: ['道路', 'Road']};
  const KINDS = {grass: ['草地', 'lawn'], water: ['水面', 'water'], tree: ['植栽', 'planting'], gravel: ['鋪面', 'paving'], wall: ['量體與室內', 'walls and fittings'], glass: ['玻璃', 'glass'], pv: ['光電板', 'solar panels'], steel: ['鋼構', 'steel'], fin: ['格柵', 'lattice'], lamp: ['燈具', 'lamps'], asphalt: ['車道', 'asphalt'], curb: ['路緣', 'kerbs'], mark: ['標線', 'markings'], v2: ['配置線', 'layout lines']};
  const PARTS = {stem: ['尾柄編織（關節 A）', 'woven stem (joint A)'], flukes: ['尾翼編織（關節 B）', 'woven flukes (joint B)'], mast: ['桅桿、推桿和護套', 'mast, rods and guard'], fork: ['尾翼叉臂', 'fluke arms'], weight1: ['配重 1', 'counterweight 1'], weight2: ['配重 2', 'counterweight 2'], base: ['底座、圍欄和安全線', 'base, fence and safety lines'], stations: ['三台單車和鞦韆架', 'three bicycles and the swing frame'], swing: ['鞦韆', 'swing'], light: ['地面光纜', 'light along the ground'], floor: ['廣場和地墊', 'plaza and mats'], planting: ['植栽圈', 'planting']};
  const WASH = [16.6, 75.6, 20.4, 79.2];                                       // the wash basin is modelled together with the shrine: its rectangle on the ground
  function parts(groups) {
    const list = new Map(), put = (zone, kind, g) => {
      const z = ZONES[zone] || [zone, zone], k = PARTS[g.part] || KINDS[kind] || [kind, kind], id = zone + '/' + (g.part || kind);
      if (!list.has(id)) list.set(id, {id, name: z[0] + '｜' + k[0], en: z[1] + ' | ' + k[1], zone, kind, groups: []}); list.get(id).groups.push(g);
    };
    for (const g of into(groups)) {
      const zone = g.zone || 'road';
      if (zone !== 'F' || g.instances) {put(zone, g.kind, g); continue;}
      const raw = bytes(g), v = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4), A = [], B = [];
      for (let i = 0; i < v.length; i += 12) {const x = (v[i] + v[i + 4] + v[i + 8]) / 3, y = (v[i + 1] + v[i + 5] + v[i + 9]) / 3; (x > WASH[0] && x < WASH[2] && y > WASH[1] && y < WASH[3] && g.kind !== 'gravel' ? B : A).push(i * 4);}
      for (const [z, l] of [['F', A], ['W', B]]) if (l.length) {const out = new Uint8Array(l.length * 48); l.forEach((i, n) => out.set(raw.subarray(i, i + 48), n * 48)); put(z, g.kind, {...g, zone: z, raw: out});}
    }
    return [...list.values()];
  }
  /* the meshes of the park's own 3D page: the one model that every page should use */
  async function park() {
    let file = 'mesh-f2bd928672fb.bin'; try {file = /mesh-[0-9a-f]+\.bin/.exec(await (await fetch('/park/stage.html')).text())[0];} catch {}
    const r = await fetch('/park/' + file); if (!r.ok) throw Error('park model ' + r.status);
    return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();
  }

  /* ---- the seven places ---- */
  const L = ['zh-Hant', 'en', 'ja', 'ko'], li = () => Math.max(0, L.indexOf(document.documentElement.lang));
  const PLACES = [
    {id: 'lake', at: [-40, 32, .6], from: [-98, -52, 44], to: [-22, 50, 0], link: '/park/lake/', go: ['環池步道', 'Lake walk', '湖畔の歩道', '호숫길'],
      n: ['湖（鯨頭）', 'The lake (head)', '湖（クジラの頭）', '호수 (고래 머리)'], d: ['這片湖是滯洪池，也是整隻鯨魚的頭。從第二座鳥居走進湖區，水上可以放裝置藝術。', 'This lake holds storm water and is the head of the whale. From the second torii the path leads onto the water, where art can be shown.', 'この湖は調整池で、クジラの頭です。第二の鳥居から湖へ進み、水上にはアートを置けます。', '이 호수는 저류지이자 고래의 머리입니다. 두 번째 도리이를 지나 호수로 나가면 물 위에 설치 미술을 둘 수 있습니다.']},
    {id: 'gate2', at: [-5.45, 72.1, 6.7], from: [-27, 55, 9], to: [-2, 73, 3], link: '/worlds/ek/?zone=G', go: ['走近看 3D', 'See it in 3D', '3D で見る', '3D로 보기'],
      n: ['第二座鳥居', 'The second torii', '第二の鳥居', '두 번째 도리이'], d: ['立在湖裡的鳥居。參拜或婚禮結束後，從神社後面穿過它走向湖。兩座鳥居前後相對，像進出兩個時空的門。', 'It stands in the lake. After worship or a wedding you walk behind the shrine and through it towards the water. The two torii face each other like doors between two times.', '湖の中に立つ鳥居です。参拝や結婚式の後、神社の裏からここをくぐって湖へ向かいます。二つの鳥居は、二つの時空を結ぶ門のように向かい合います。', '호수 안에 선 도리이입니다. 참배나 결혼식을 마치면 신사 뒤에서 이곳을 지나 호수로 나아갑니다. 마주 선 두 도리이는 두 시공을 잇는 문과 같습니다.']},
    {id: 'shrine', at: [12.5, 72.8, 7.4], from: [31, 61, 7], to: [13, 73.5, 3], link: '/worlds/ek/?zone=F', go: ['走近看 3D', 'See it in 3D', '3D で見る', '3D로 보기'],
      n: ['神社', 'The shrine', '神社', '신사'], d: ['在兩座鳥居中間，參拜和婚禮都在這裡。正面朝餐廳，背面朝湖。', 'Between the two torii, for worship and weddings. Its front faces the restaurant, its back the lake.', '二つの鳥居の間にあり、参拝と結婚式の場です。正面はレストラン、背面は湖に向きます。', '두 도리이 사이에 있으며 참배와 결혼식을 하는 곳입니다. 앞은 레스토랑, 뒤는 호수를 향합니다.']},
    {id: 'gate1', at: [GATE1, 72.1, 6.7], from: [37.5, 68.2, 2.9], to: [15, 73.2, 3.4], link: '/whale/#gate1', go: ['看說明', 'Read more', '説明を見る', '설명 보기'],
      n: ['第一座鳥居', 'The first torii', '第一の鳥居', '첫 번째 도리이'], d: ['參拜從這裡開始，它朝向餐廳。穿過鳥居，先到右邊洗手，再走到神社。', 'Worship starts here. It faces the restaurant. Pass through, wash your hands on the right, then go on to the shrine.', '参拝はここから始まり、レストランに向いています。くぐって右で手を清め、神社へ進みます。', '참배는 여기서 시작하며 레스토랑을 향합니다. 지나서 오른쪽에서 손을 씻고 신사로 갑니다.']},
    {id: 'wash', at: [18.3, 77.4, 3.2], from: [26, 70.5, 3], to: [18, 77.5, 1.4], link: '/worlds/ek/?zone=F', go: ['走近看 3D', 'See it in 3D', '3D で見る', '3D로 보기'],
      n: ['洗手台', 'The wash basin', '手水舎', '손 씻는 곳'], d: ['進第一座鳥居後的右手邊。先把手洗乾淨，再去參拜。', 'On your right after the first torii. Clean your hands before you worship.', '第一の鳥居をくぐって右側です。手を清めてから参拝します。', '첫 번째 도리이를 지나 오른쪽에 있습니다. 손을 씻고 참배합니다.']},
    {id: 'rest', at: [80, 84, 17.3], from: [6, 20, 34], to: [74, 84, 7], link: '/worlds/ad/?zone=A', go: ['走進餐廳 3D', 'Walk in · 3D', '中へ入る · 3D', '안으로 · 3D'],
      n: ['圓弧親子餐廳', 'The curved restaurant', 'アーチ屋根の親子レストラン', '아치 지붕 가족 레스토랑'], d: ['鯨魚的身體。一道連續的圓弧屋頂蓋住整座餐廳，上面是太陽能板，底下是玻璃大廳。', 'The body of the whale. One continuous curved roof with solar panels covers the glass hall.', 'クジラの胴体です。太陽光パネルを載せた連続するアーチ屋根が、ガラスのホールを覆います。', '고래의 몸통입니다. 태양광 패널을 얹은 하나의 아치 지붕이 유리 홀을 덮습니다.']},
    {id: 'tail', at: TAIL.world(TAIL.b[0], 0, 12.6), from: [157.5, 57.5, 2.6], to: [137.4, 77.2, 10.6], link: SITE, go: ['動力鯨尾網站', 'Kinetic tail site', '動くクジラの尾のサイト', '움직이는 꼬리 사이트'], also: OWN && {link: OWN, go: ['鯨尾人力互動', 'How people move the tail', '人が動かす尾びれ', '사람이 움직이는 꼬리']},
      n: ['鯨尾', 'The tail', 'クジラの尾', '고래 꼬리'], d: ['立在餐廳最後面的編織鯨尾，兩處關節一前一後慢慢擺動。前面三台半躺單車，後面一座鞦韆，踩得越多，擺得越大、越亮。人力夠點燈，推不動這麼大的尾巴，所以靠配重省力、外電補力。寬 ' + SPAN + ' 公尺、高約 ' + TAIL.high + ' 公尺，擺動時最高約 ' + TAIL.top + ' 公尺。概念設計，結構待技師核算。', 'A woven tail past the far end of the restaurant. Its two joints sway slowly, one after the other. Three recumbent bicycles in front and a swing behind: the more people pedal, the wider it sways and the brighter it glows. People make enough power for the lights. Counterweights and mains power move the tail. ' + SPAN + ' m wide, about ' + TAIL.high + ' m high at rest and ' + TAIL.top + ' m at the top of its sway. Concept design: an engineer still has to check the structure.', 'レストランの一番奥に立つ、編み目のクジラの尾です。二つの関節が順にゆっくり揺れます。前に寝そべって乗る自転車が三台、後ろにブランコ。こぐほど大きく揺れ、明るく光ります。人の力で明かりをともし、尾は重りと外部電力で動かします。幅' + SPAN + 'm、高さ約' + TAIL.high + 'm、揺れたときは最高で約' + TAIL.top + 'm。構想段階で、構造は技術者の検討が必要です。', '레스토랑 맨 끝에 서는, 엮어 만든 고래 꼬리입니다. 두 관절이 차례로 천천히 흔들립니다. 앞에는 누워 타는 자전거 세 대, 뒤에는 그네가 있고, 많이 밟을수록 더 크게 흔들리고 밝게 빛납니다. 사람의 힘으로 불을 켜고, 꼬리는 균형추와 외부 전력으로 움직입니다. 폭 ' + SPAN + 'm, 높이 약 ' + TAIL.high + 'm, 흔들릴 때 최고 약 ' + TAIL.top + 'm. 개념 설계이며 구조는 기술사 검토가 필요합니다.']}];
  const WORDS = [['鯨魚導覽', '關閉', '飛到這裡', '整座園區是一隻鯨魚，點圓點看說明'], ['The whale', 'Close', 'Fly here', 'The whole park is one whale. Tap a dot'], ['クジラの案内', '閉じる', 'ここへ飛ぶ', '園全体が一頭のクジラです。点をタップ'], ['고래 안내', '닫기', '이곳으로', '공원 전체가 한 마리 고래입니다. 점을 누르세요']];

  /* ---- the 18 stops use the park's model, and the tail gets a stop of its own ---- */
  async function tour(data) {
    const {stops, groups} = data, now = await park(), n = li(), at = t => stops.find(s => s.t === t), east = (t, e, a) => {const s = at(t); if (s) {s.eye[0] += e; s.aim[0] += a;}};
    groups.splice(0, groups.length, ...now);
    for (const t of [30, 35, 39, 43, 47]) east(t, 10, 10); east(25, 0, 10);
    const say = (t, label, desc, eye, aim) => {const s = at(t); if (!s) return; s.label = label[n]; s.desc = desc[n]; if (eye) Object.assign(s, {eye, aim, marker: undefined});};
    say(15, ['湖（鯨頭）', 'The lake (head)', '湖（クジラの頭）', '호수 (고래 머리)'], PLACES[0].d);
    say(21, ['水岸｜兩座鳥居和神社', 'Waterfront · Two torii and the shrine', '水辺・二つの鳥居と神社', '수변 · 두 도리이와 신사'], ['從餐廳過來，先過第一座鳥居、在右邊洗手，到神社參拜，再從後面穿過第二座鳥居走向湖。', 'From the restaurant: through the first torii, wash your hands on the right, worship at the shrine, then leave behind it through the second torii towards the lake.', 'レストランから第一の鳥居をくぐり、右で手を清め、神社に参拝し、裏手の第二の鳥居から湖へ向かいます。', '레스토랑에서 첫 번째 도리이를 지나 오른쪽에서 손을 씻고, 신사에 참배한 뒤 뒤쪽의 두 번째 도리이로 호수에 나아갑니다.']);
    const k = stops.findIndex(s => s.t === 51);
    if (k > 0) {
      for (let i = k + 1; i < stops.length; i++) stops[i].t += 7;
      Object.assign(stops[k], {t: 54, eye: [152.5, 50, 2.8], aim: [137.3, 76, 11.4], fov: 90, hidden: false, label: ['鯨尾｜人力互動', 'The tail · Moved with people', 'クジラの尾・人と動く', '고래 꼬리 · 사람과 함께'][n], desc: PLACES[6].d[n]});
      Object.assign(stops[k + 1], {eye: [70, -40, 60], aim: [-3, 30, 2]});
    }
    say(96, ['F  神社', 'F  Shrine', 'F  神社', 'F  신사'], PLACES[2].d, [33, 59, 9], [13.5, 73, 3]); say(100, ['G  第二座鳥居', 'G  Second torii', 'G  第二の鳥居', 'G  두 번째 도리이'], PLACES[1].d, [-25, 52, 10], [-3, 73, 3]);
    const last = stops[stops.length - 1]; if (!last.hidden && stops.filter(s => !s.hidden).length > 18) last.hidden = true;
  }
  /* the long flight's model has no zones E to J: they come from the park */
  async function whole(data) {
    const {groups, stops} = data; if (!groups.some(g => g.zone === 'G')) for (const g of await park()) if (/^[E-J]$/.test(g.zone || '')) groups.push(g);
    /* the camera stands further off, so that the whole tail is in the picture: x, y, z, heading, tilt, angle of view */
    const at = (t, vec, label, desc) => {const s = stops.find(q => q.t === t); if (s && s.vec) {Object.assign(s, {vec, eye: vec.slice(0, 3), fov: vec[5]}); if (label) Object.assign(s, {label, desc});}};
    at(112, [129, 35, 7, 440, 7, 70], '鯨尾  /  餐廳後方', '編織鯨尾獨立立在餐廳東端，不接屋頂。三台單車和一座鞦韆讓它擺動、發光。概念設計，結構待技師核算。'); at(115, [149, 45, 5, 469, 9, 78]);
    at(232, [114, 120, 21, 295, -12, 64], '鯨尾  /  夜間主景', '踩得越多，鯨尾擺得越大、越亮。人力點燈，靠配重省力、外電補力。亮度與能耗待工程評估。'); at(236, [161, 101, 13, 224, 0, 76]); at(240, [162, 84, 11, 197, 1, 86]);
    for (let i = 1; i < stops.length - 1; i++) if (stops[i].vec && (Math.abs(stops[i].t - 114) < 9 || stops[i].t > 227)) stops[i].tangent = stops[i].vec.map((_, k) => (stops[i + 1].vec[k] - stops[i - 1].vec[k]) / (stops[i + 1].t - stops[i - 1].t));
  }

  /* ---- movement: one stroke takes 8 seconds. The stem leans 7 degrees at A, the flukes follow 1.7 seconds later with 16 at B, the tips give a little.
     The swing goes three times as fast. The more people pedal, the wider the stroke: here it widens and narrows by itself. ---- */
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), touch = matchMedia('(pointer:coarse)').matches, TAU8 = Math.PI / 4;
  function pose(part, lit) {
    if (!part) return [0, 0, 0, 0];
    if (!lit) return [0, 0, 0, part]; if (calm.matches) return [0, 0, 3, part];
    const t = performance.now() / 1000 % 1000 + .001, push = .76 + .24 * Math.sin(t * TAU8 / 9), w = t * TAU8;
    return part === 6 ? [28 * RAD * push * Math.sin(3 * w), 0, t, 6] : [7 * RAD * push * Math.sin(w), 16 * RAD * push * Math.sin(w - 75 * RAD), t, part];
  }
  const num = (v, n = 4) => {const t = v.toFixed(n); return t;}, [A0, B0] = [TAIL.a, TAIL.b].map(([u, z]) => TAIL.world(u, 0, z)), vec = a => 'vec3(' + a.map(v => num(v, 3)).join(',') + ')';
  const BEND = `satinNormal=vec3(mat2(c,s,-s,c)*plateNormal.xy,plateNormal.z);
  if(paint.w>1.5){
    khCar.y=paint.z;
    int part=int(paint.w+.5);
    vec2 ahead=part==6?vec2(0.,1.):vec2(${num(Math.cos(TAIL.turn))},${num(Math.sin(TAIL.turn))});
    float out1=abs(dot(position.xy-vec2(${num(B0[0], 3)},${num(B0[1], 3)}),vec2(-ahead.y,ahead.x)))/${num(12 * K, 2)};
    for(int i=0;i<2;i++){
      vec3 joint=part==6?vec3(${num(TAIL.at[0] + SWING[0], 2)},${num(TAIL.at[1] + SWING[1], 2)},${num(SWING[3] + .16, 2)}):i==0?${vec(B0)}:${vec(A0)};
      float k=0.;
      if(i==0)k=part==2?paint.y*smoothstep(${num(11.45 * K, 2)},${num(13.2 * K, 2)},position.z):part==3?paint.y+.075*out1*out1*sin(.785398*paint.z-2.356):part==6?paint.x:0.;
      else k=part==2?paint.x*smoothstep(${num(5.04 * K, 2)},${num(5.76 * K, 2)},position.z):part==3||part==4?paint.x:part==5?paint.x+paint.y:0.;
      vec3 d=pos-joint,m=satinNormal;float a=cos(k),b=sin(k),u=dot(d.xy,ahead),v=dot(m.xy,ahead);
      pos+=vec3(ahead*(a*u+b*d.z-u),a*d.z-b*u-d.z);satinNormal+=vec3(ahead*(a*v+b*m.z-v),a*m.z-b*v-m.z);
    }
  }`;
  /* light runs from the people over the ground into the base and out to the tips */
  const GLOW = `if(material==8&&khCar.y>0.&&pos.x>120.){
    vec2 q=pos.xy-vec2(${num(TAIL.at[0], 1)},${num(TAIL.at[1], 1)});float spark=step(.99,albedo.r),ground=step(pos.z,.6);
    float run=mix(min(.5,.5*pos.z/${num(12.4 * K, 2)})+.5*abs(dot(q,vec2(${num(-Math.sin(TAIL.turn))},${num(Math.cos(TAIL.turn))})))/${num(12 * K, 2)},-.05*length(q),ground);
    float wave=pow(.5+.5*cos(6.2832*(run*2.-khCar.y*.25)),3.);
    color+=mix(vec3(.02,.46,.62),vec3(1.,.70,.38),wave)*mix(.30,4.2,spark)*(.05+.55*khPhase.y+1.1*khPhase.w)*(.30+1.2*wave);
  }
  `;

  /* ---- the page around the model ---- */
  let cam = null, draw = null, timer = 0, gap = 16, seenAt = 0, used = performance.now();
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(e, () => {used = performance.now(); wake();}, {passive: true, capture: true});
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function inView() {
    if (!cam) return false;
    const d = [TAIL.at[0] - cam.eye[0], TAIL.at[1] - cam.eye[1], 9 - cam.eye[2]], z = dot(d, cam.forward), r = 24;
    return z > -r && z < 290 && Math.abs(dot(d, cam.right)) * cam.lens[0] < z + r * (1 + cam.lens[0]) && Math.abs(dot(d, cam.up)) * cam.lens[1] < z + r * (1 + cam.lens[1]);
  }
  /* the pages draw only when something changes. While the tail is in sight it asks for a new picture now and then; less on a slow or a touch screen, and no more after a while without a hand on it. */
  function wake() {
    if (timer || !draw || calm.matches || document.hidden || performance.now() - used > (touch ? 60000 : 240000) || !inView()) return;
    timer = setTimeout(() => {
      timer = 0; if (performance.now() - seenAt < 30) return wake();
      const t = performance.now(); try {draw();} catch {return;}
      requestAnimationFrame(() => requestAnimationFrame(() => {gap = gap * .8 + (performance.now() - t) * .2;}));
    }, Math.min(260, Math.max(touch ? 62 : 38, gap * 1.6)));
  }
  function seen(c) {cam = c; seenAt = performance.now(); place(); wake();}
  document.addEventListener('visibilitychange', wake);

  /* ---- notes on the picture: one glass button, closed by default ---- */
  let root, note, open = false, shown = null;
  const CSS = `:host{all:initial;position:fixed;z-index:12;inset:0;pointer-events:none;overflow:hidden;font-family:system-ui,-apple-system,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;--g:linear-gradient(155deg,#ffffff4d,#ffffff1a 46%,#ffffff30)}
button,a{all:unset;box-sizing:border-box;cursor:pointer;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent;color:#fff}
:focus-visible{outline:2px solid #fff;outline-offset:2px}.glass,.dot b,.card{border:1px solid #ffffff73;background:var(--g);-webkit-backdrop-filter:blur(9px) saturate(1.5) brightness(.72);backdrop-filter:blur(9px) saturate(1.5) brightness(.72);box-shadow:inset 0 1px 1px #ffffff9e,0 8px 24px #00141f4d}
.key{position:absolute;z-index:2;right:max(18px,env(safe-area-inset-right));top:34%;display:flex;align-items:center;gap:9px;height:48px;min-width:48px;padding:0 12px;border-radius:999px;font-size:16px;font-weight:600;text-shadow:0 1px 3px #001626cc}
.key svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.key span{display:none}.on .key span{display:inline}
.dot{position:absolute;left:0;top:0;width:46px;height:46px;margin:-23px;display:none;place-items:center}.on .dot.see{display:grid}.dot b{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;font-size:15px;font-weight:700;text-shadow:0 1px 3px #001626}.dot[aria-pressed=true] b{background:#e9fffbe6;color:#04303f;text-shadow:none}
.dot i{position:absolute;left:50%;top:50%;width:1px;transform-origin:0 0;background:#ffffffa6;z-index:-1}
.card{position:absolute;z-index:3;left:max(18px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));width:min(360px,calc(100% - 36px));box-sizing:border-box;padding:16px 18px 16px;border-radius:22px;color:#fff;pointer-events:auto;background:linear-gradient(155deg,#0d4457d9,#04293ae0);line-height:1.6;font-size:16px}
.card[hidden]{display:none}.card h3{margin:0 40px 6px 0;font-size:19px;letter-spacing:.03em}.card p{margin:0 0 12px;color:#dcf4f5}.card .x{position:absolute;right:8px;top:8px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;font-size:22px}
.row{display:flex;flex-wrap:wrap;gap:8px}.row>*{padding:9px 16px;border-radius:999px;font-size:15px;font-weight:600}
@media(orientation:landscape) and (max-height:550px){.key{top:64px;height:42px}.card{left:auto;right:max(18px,env(safe-area-inset-right));bottom:12px;max-height:calc(100% - 76px);overflow:auto;padding:12px 16px;font-size:15px;line-height:1.5}}`;
  const TAILICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c0-5-.6-7.600-1.600-10C7.500 11 4 9 2.500 4.500 6 4 10 5.500 12 9c2-3.500 6-5 9.500-4.500C20 9 16.500 11 13.600 11 12.600 13.400 12 16 12 21z"/></svg>';
  function notes(canvas) {
    const host = document.createElement('div'); host.id = 'kh-places'; host.translate = false; root = host.attachShadow({mode: 'open'});
    root.innerHTML = '<style>' + CSS + '</style><div class="all"><button class="key glass" aria-pressed="false">' + TAILICON + '<span></span></button>' + PLACES.map((p, i) => '<button class="dot" data-i="' + i + '"><i></i><b>' + (i + 1) + '</b></button>').join('') + '<section class="card" hidden aria-live="polite"><button class="x">×</button><h3></h3><p></p><div class="row"><button class="fly glass"></button><a class="more glass"></a><a class="also glass"></a></div></section></div>';
    (canvas.closest('#stage') || document.body).append(host); note = root.querySelector('.card');
    const all = root.querySelector('.all'), key = root.querySelector('.key');
    key.onclick = () => {open = !open; all.classList.toggle('on', open); key.setAttribute('aria-pressed', open); if (!open) tell(null); words(); place();};
    for (const d of root.querySelectorAll('.dot')) d.onclick = () => tell(shown === +d.dataset.i ? null : +d.dataset.i);
    root.querySelector('.x').onclick = () => tell(null);
    document.addEventListener('kh-back', e => {if (shown !== null) tell(null); else if (open) key.click(); else return; e.preventDefault();});   // nav.js: back closes the note first
    root.querySelector('.fly').onclick = () => fly(PLACES[shown].id);
    const fit = () => {const r = canvas.getBoundingClientRect(); Object.assign(host.style, {left: r.left + 'px', top: r.top + 'px', right: 'auto', bottom: 'auto', width: r.width + 'px', height: r.height + 'px'}); place();};
    new ResizeObserver(fit).observe(canvas); addEventListener('resize', fit); addEventListener('scroll', fit, {passive: true}); fit(); words();
    new MutationObserver(words).observe(document.documentElement, {attributeFilter: ['lang']});
    /* dialogs, menus and loading screens of the page come first */
    const busy = () => {host.style.visibility = document.querySelector('dialog[open],#nav.large') || document.querySelector('#loading:not([hidden])') ? 'hidden' : '';};
    new MutationObserver(busy).observe(document.body, {subtree: true, attributes: true, attributeFilter: ['open', 'hidden', 'class']}); busy();
  }
  function words() {
    if (!root) return; const w = WORDS[li()], key = root.querySelector('.key');
    key.setAttribute('aria-label', w[0]); key.title = w[0]; key.querySelector('span').textContent = w[0]; root.querySelector('.x').setAttribute('aria-label', w[1]); root.querySelector('.fly').textContent = w[2];
    root.querySelectorAll('.dot').forEach((d, i) => d.setAttribute('aria-label', PLACES[i].n[li()])); if (shown !== null) tell(shown);
  }
  function tell(i) {
    shown = i; note.hidden = i === null; root.querySelectorAll('.dot').forEach((d, n) => d.setAttribute('aria-pressed', n === i)); if (i === null) return;
    const p = PLACES[i], n = li(), more = note.querySelector('.more'); note.querySelector('h3').textContent = p.n[n]; note.querySelector('p').textContent = p.d[n];
    more.textContent = p.go[n]; more.href = p.link; const also = note.querySelector('.also'); also.style.display = p.also ? '' : 'none'; if (p.also) {also.textContent = p.also.go[n]; also.href = p.also.link;} note.querySelector('.fly').hidden = !fly.can(); note.querySelector('.fly').style.display = fly.can() ? '' : 'none';
  }
  const api = () => window.kunhai;
  function fly(id) {const p = PLACES.find(q => q.id === id); if (p && fly.can()) {if (window.khCam && !calm.matches) window.khCam.dissolve(document.getElementById('scene'), 620); api().inspect(p.from, p.to);}}
  fly.can = () => !!(api() && typeof api().inspect === 'function');
  /* where the seven places are on the screen now. Dots that would touch move up, with a line to their place. */
  function place() {
    if (!root || !open || !cam) return;
    const W = root.host.clientWidth, H = root.host.clientHeight, put = [];
    PLACES.map((p, i) => {const d = p.at.map((v, k) => v - cam.eye[k]), z = dot(d, cam.forward); return {i, z, x: W * (.5 + .5 * cam.lens[0] * dot(d, cam.right) / z), y: H * (.5 - .5 * cam.lens[1] * dot(d, cam.up) / z)};})
      .sort((a, b) => a.z - b.z).forEach(q => {
        const e = root.querySelector('.dot[data-i="' + q.i + '"]'), ok = q.z > 2 && q.x > 20 && q.x < W - 20 && q.y > 20 && q.y < H - 20; e.classList.toggle('see', ok); if (!ok) return;
        let y = q.y; for (let n = 0; n < 12 && put.some(([a, b]) => Math.abs(a - q.x) < 36 && Math.abs(b - y) < 36); n++) y -= 12;
        put.push([q.x, y]); e.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; const line = e.firstChild; line.style.height = Math.max(0, q.y - y - 14) + 'px'; line.style.marginTop = '14px';
      });
  }

  /* ---- hooks into the text of the 3D pages, after scene.js ---- */
  const MINE = /^\/(park|park\/lake\/site|tour|voyage\/flight)\/(index\.html)?$/, before = window.khEdit;
  window.khEdit = (html, at) => {
    if (before) html = before(html, at);
    if (AD.test(at)) return html.replace('<script src="/scene.js" defer></' + 'script>', m => m + '<script src="/whale.js" defer></' + 'script>');
    if (!MINE.test(at) || new URLSearchParams(location.search).has('plain')) return html;
    const page = html, lost = [], put = (a, b) => {if (!html.includes(a)) return void lost.push(a); html = html.replace(a, () => b);};
    put('groups.sort((a,b)=>Number(["glass"', 'window.khWhale.into(groups);groups.sort((a,b)=>Number(["glass"');
    put('let raw=decode(g.data),far=0;', 'let raw=g.raw||decode(g.data),far=0;');
    put('concept:!!g.concept,', 'tail:g.tail||0,concept:!!g.concept,');
    put('gl.vertexAttrib2f(3,0,1);gl.vertexAttrib4f(6,0,0,0,0);', 'gl.vertexAttrib2f(3,0,1);gl.vertexAttrib4f(6,...window.khWhale.pose(m.tail,p===lit));');
    put('satinNormal=vec3(mat2(c,s,-s,c)*plateNormal.xy,plateNormal.z);', BEND);
    put('&&pos.x>136.&&pos.x<144.35){', '&&pos.x>900.){');                       // the lamps of the small old tail
    put('if(material==9)color+=', GLOW + 'if(material==9)color+=');
    put('view=cam;submitted=0;', 'view=cam;submitted=0;window.khWhale.seen(cam);');
    put('function show(){', 'window.khWhale.draws(()=>show());function show(){');
    if (/tour/.test(at)) {
      put('const kinds=["grass","water","tree","gravel","wall","glass","pv","steel","fin"];', 'const kinds=["grass","water","tree","gravel","wall","glass","pv","steel","fin","lamp","asphalt","curb","mark","v2"];');
      put('const {stops,groups}=data, last=stops.length-1;', 'await window.khWhale.tour(data);const {stops,groups}=data, last=stops.length-1;'); html = html.replace('await window.khArc.site(groups);', '');
    }
    if (/flight/.test(at)) put('const {stops,groups}=data, last=stops.length-1;', 'await window.khWhale.whole(data);const {stops,groups}=data, last=stops.length-1;');
    if (lost.length) {console.warn('whale.js: this page has changed, shown without the new tail. Missing:', lost); return page;}
    put('</head>', '<script src="/whale.js"></' + 'script></head>');
    return html;
  };
  /* /worlds/ad/ draws zones A to D with its own renderer.js: layer 3 of A is the tail, and two of its views name the new order */
  const AD = /^\/worlds\/ad\/(index\.html)?$/;
  function zones() {
    const make = window.makeRenderer, A = typeof places !== 'undefined' && places.A;
    window.makeRenderer = (groups, ...rest) => {
      if (groups.some(g => g.kind === 'fin')) {
        for (let i = groups.length; i--;) if (groups[i].zone === 'A' && groups[i].layer === 3) groups.splice(i, 1);
        groups.push({kind: 'fin', data: ''}); into(groups);
        for (const g of groups) if (g.raw) {g.data = pack(g.raw); delete g.raw; if (g.zone === 'T') {g.zone = 'A'; g.layer = 3;}}
      }
      return make(groups, ...rest);
    };
    if (!A) return;
    const say = (i, title, text) => [A, A.i18n.en, A.i18n.ja, A.i18n.ko].forEach((t, n) => {if (t && t.views && t.views[i]) Object.assign(t.views[i], {title: title[n], text: text[n]});});
    say(6, ['從鯨頭到鯨尾', 'From head to tail', 'クジラの頭から尾まで', '고래 머리에서 꼬리까지'], ['湖是鯨頭，接著是兩座鳥居和神社，再來是餐廳，最後是鯨尾。本頁只畫 A 到 D 區，鳥居和神社請到全園漫遊看。北側為十二佃路。', 'The lake is the head. Then come the two torii and the shrine, the restaurant and the tail. This page draws zones A to D only: see the torii and the shrine in the park walk. Shierdian Road lies to the north.', '湖が頭、次に二つの鳥居と神社、レストラン、最後が尾です。このページは A〜D 区画だけを描きます。鳥居と神社は園内散策で見られます。北は十二佃路です。', '호수가 머리이고, 두 도리이와 신사, 레스토랑, 꼬리 순서입니다. 이 페이지는 A~D 구역만 그립니다. 도리이와 신사는 공원 산책에서 볼 수 있습니다. 북쪽은 십이전로입니다.']);
    say(7, PLACES[6].n, PLACES[6].d); Object.assign(A.views[7], {eye: [152.5, 50, 2.8], aim: [137.3, 76, 11.4], lens: 18});
    say(8, ['水岸', 'Waterfront', '水辺', '물가'], ['從池岸望向餐廳。兩座鳥居和神社就在這一段，本頁沒有畫，請到全園漫遊看。', 'From the shore towards the restaurant. The two torii and the shrine stand here. This page does not draw them: see the park walk.', '池の岸からレストランを望みます。二つの鳥居と神社はこの間にありますが、このページには描いていません。園内散策で見られます。', '못가에서 레스토랑을 바라봅니다. 두 도리이와 신사가 이 사이에 있지만 이 페이지에는 그리지 않았습니다. 공원 산책에서 볼 수 있습니다.']);
  }

  /* in the page itself: the notes, and /park/?at=tail opens at one of the seven places */
  function ready() {
    const canvas = document.getElementById('scene'); if (!canvas || !MINE.test(location.pathname) || /flight/.test(location.pathname)) return;
    const want = new URLSearchParams(location.search).get('at'); let n = 0;
    const wait = setInterval(() => {if (api() && api().ready) {clearInterval(wait); notes(canvas); if (want) {fly(want); root.querySelector('.key').click(); const i = PLACES.findIndex(p => p.id === want); if (i >= 0) tell(i);} if (api().refresh) api().refresh();} else if (++n > 600) clearInterval(wait);}, 200);
  }

  window.khWhale = {TAIL, GROUND: {plaza: PLAZA, ring: RING, bikes: BIKES, swing: SWING}, PLACES, SITE, OWN, tail, into, parts, park, tour, whole, pose, seen, bytes, draws: f => {draw = f;}, li};
  if (AD.test(location.pathname) && typeof window.makeRenderer === 'function') zones(); else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
