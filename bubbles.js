/* Home page: small bubbles leave the water behind the whale's tail and rise slowly to the surface, where they fade.
   Everything is placed in the pixels of the painting, so the bubbles stay with the tail on every screen. They pass behind the flukes.
   They stand still with reduced motion, data saving, a low battery or low power on iPhone and iPad, when the waves are paused, and when nobody can see them. */
(() => {
'use strict';
const sea = document.querySelector('#pelagic'), img = sea && sea.querySelector('img'), swim = document.querySelector('#swim');
if (!img || !window.ResizeObserver || !window.IntersectionObserver) return;
/* area: the part of the painting that is drawn. from: lines on which bubbles start. top: [fading begins, gone]. tail: what hides them. */
const SEA = {
  1672: {area: [1290, 50, 382, 560], top: [175, 80], count: 46,
    from: [[1352, 258, 1470, 290, 3], [1492, 290, 1630, 240, 4], [1484, 372, 1625, 330, 5], [1450, 430, 1615, 575, 6]],
    tail: 'M1343,387Q1414,387,1434,346C1408,321,1330,307,1331,240Q1336,245,1383,250Q1466,250,1479,286C1518,240,1615,254,1640,217Q1654,280,1558,323Q1485,351,1464,373C1434,448,1248,550,1113,616L1200,420Z'},
  941: {area: [640, 100, 301, 760], top: [250, 135], count: 34,
    from: [[700, 545, 800, 558, 3], [815, 555, 912, 490, 4], [822, 640, 915, 585, 5], [790, 700, 910, 830, 6]],
    tail: 'M670,673Q776,670,788,607Q774,598,732,578Q685,548,695,529C712,550,769,515,807,547C817,517,889,505,917,469Q935,506,851,571Q813,602,811,646C805,716,705,870,633,929Z'}
};
const canvas = document.createElement('canvas'), c = canvas.getContext('2d'), ball = document.createElement('canvas');
if (!c) return;
canvas.setAttribute('aria-hidden', 'true'); canvas.style.cssText = 'position:absolute;pointer-events:none';
const calm = matchMedia('(prefers-reduced-motion:reduce)'), ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform);
const R = Math.random, ease = k => (k = Math.min(1, Math.max(0, k)), k * k * (3 - 2 * k));
let now, k = 1, tail, all = [], seen = false, frame = 0, last = 0, t = 0, next = 0, weak = false, gaps = [], beat = 0;

(() => {                                                       // one bubble, drawn once: a dark line that lifts it off bright water, a thin bright rim, an almost empty middle, a glint
  ball.width = ball.height = 96; const g = ball.getContext('2d');
  const fill = (x, y, r, col, stops) => {const q = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([n, a]) => q.addColorStop(n, 'rgba(' + col + ',' + a + ')')); g.fillStyle = q; g.fillRect(0, 0, 96, 96);};
  fill(48, 48, 47, '0,46,72', [[0, .02], [.55, .05], [.8, .3], [.9, .42], [1, 0]]); fill(48, 48, 47, '226,253,255', [[0, .08], [.6, .12], [.78, .3], [.86, 1], [.95, .5], [1, 0]]);
  fill(34, 31, 14, '255,255,255', [[0, 1], [.45, .8], [1, 0]]); fill(62, 67, 19, '226,253,255', [[0, .42], [1, 0]]);
})();

function bubble(ago) {
  let n = R() * now.from.reduce((a, l) => a + l[4], 0), l = now.from.find(q => (n -= q[4]) < 0) || now.from[0], f = R(), small = Math.min(1, .55 + k * .3);
  const r = (1.4 + 5.2 * R() ** 2.6) * small, b = {x: l[0] + (l[2] - l[0]) * f, y: l[1] + (l[3] - l[1]) * f, r, up: (9 + 4 * r) * small / k, sway: (1.5 + 4 * R()) / k, beat: .5 + .7 * R(), turn: R() * 7, drift: (R() - .35) * 2.4 / k, born: t - (ago || 0), light: .68 + .32 * R()};
  b.end = b.born + (b.y - now.top[1]) / b.up * 1.02; return b;
}
function draw() {
  const [ax, ay, aw, ah] = now.area, d = canvas.width / aw; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); c.setTransform(d, 0, 0, d, -ax * d, -ay * d);
  for (const b of all) {
    const a = t - b.born, y = b.y - b.up * a, rise = (b.y - y) / (b.y - now.top[1]), x = b.x + b.drift * a + b.sway * Math.sin(b.beat * a + b.turn), near = ease((now.top[0] - y) / (now.top[0] - now.top[1]));
    const alpha = b.light * ease(a / 1.4) * (1 - near), r = b.r / k * (1 + .22 * rise); if (alpha <= .004) continue;
    c.globalAlpha = alpha; c.drawImage(ball, x - r * (1 + .25 * near), y - r * (1 - .25 * near), 2 * r * (1 + .25 * near), 2 * r * (1 - .25 * near));
  }
  c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; c.fill(tail); c.globalCompositeOperation = 'source-over';
}
function still() {return calm.matches || weak || sea.classList.contains('still') || !!(navigator.connection && navigator.connection.saveData) || !!(swim && swim.classList.contains('paused'));}
function tick(at) {
  frame = requestAnimationFrame(tick);
  if (ios && gaps && beat) {gaps.push(at - beat); if (gaps.length === 90) {gaps.sort((a, b) => a - b); weak = gaps[45] > 29; gaps = null; if (weak) return go();}}
  beat = at; if (at - last < 30) return;                       // about 30 pictures a second are enough for something this slow
  t += Math.min(.1, (at - last) / 1000); last = at;
  all = all.filter(b => b.end > t);
  if (all.length < now.count && t > next) {const puff = R() < .16 ? 4 : 1; for (let i = 0; i < puff; i++) all.push(bubble()); next = t + (.2 + .5 * R()) * puff ** .7;}
  draw();
}
function go() {
  cancelAnimationFrame(frame); frame = 0; beat = 0;
  if (now && seen && !document.hidden && !still()) {last = performance.now(); frame = requestAnimationFrame(tick);}
}
function place() {
  const s = SEA[img.naturalWidth], w = sea.clientWidth; if (!s || !w) return;
  const fresh = s !== now, [x, y, aw, ah] = s.area, H = s === SEA[941] ? 1672 : 941, W = img.naturalWidth; now = s; k = w / W;
  const q = Math.min(devicePixelRatio || 1, k > 1.2 ? 1.5 : 2) * k;
  canvas.style.left = x / W * 100 + '%'; canvas.style.top = y / H * 100 + '%'; canvas.style.width = aw / W * 100 + '%'; canvas.style.height = ah / H * 100 + '%';
  canvas.width = Math.round(aw * q); canvas.height = Math.round(ah * q);
  if (fresh) {tail = new Path2D(s.tail); all = []; for (let i = 0; i < s.count * .8; i++) {const b = bubble(0), a = R() * (b.end - b.born); b.born -= a; b.end -= a; all.push(b);}}
  draw(); go();
}
sea.append(canvas);
new ResizeObserver(place).observe(sea); img.addEventListener('load', place); if (img.complete) place();
new IntersectionObserver(e => {seen = e[e.length - 1].isIntersecting; go();}).observe(sea);
document.addEventListener('visibilitychange', go); calm.addEventListener && calm.addEventListener('change', go);
const classes = new MutationObserver(go); for (const e of [swim, sea]) if (e) classes.observe(e, {attributes: true, attributeFilter: ['class']});
})();
