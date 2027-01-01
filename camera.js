/* KUNHAI camera / how the automatic tours move: eased starts and stops, slow past each place, no jerks when turning, soft cuts between far places.
   khCam holds the shared parts. khMoves edits the 3D pages as they load (scene.js hands the page over); nav3d.js, worlds/ and the home page use khCam directly.
   Visitors who ask their device for less motion get plain cuts and no push-in or banking. */
(() => {
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const C = window.khCam = {calm, clamp, turn,
  ease: u => (u = clamp(u, 0, 1), u * u * u * (u * (u * 6 - 15) + 10)),
  glide: (u, e = .22) => (u = clamp(u, 0, 1), (u < e ? u * u / (2 * e) : u > 1 - e ? 1 - e - (1 - u) ** 2 / (2 * e) : u - e / 2) / (1 - e)),   // even speed, eased at both ends
  mix: (a, b, u) => a.map((v, i) => v + (b[i] - v) * u),
  // Round off a list of points taken at even steps. The two ends stay where they are.
  soft(list, step, sigma) {
    const r = Math.ceil(sigma * 2.6 / step), w = Array.from({length: r + 1}, (_, k) => Math.exp(-.5 * (k * step / sigma) ** 2)), n = list.length, d = list[0].length;
    const at = (i, k) => i < 0 ? 2 * list[0][k] - list[Math.min(-i, n - 1)][k] : i >= n ? 2 * list[n - 1][k] - list[Math.max(0, 2 * n - 2 - i)][k] : list[i][k];
    return list.map((_, i) => Array.from({length: d}, (_, k) => {let s = 0, t = 0; for (let j = -r; j <= r; j++) {const q = w[Math.abs(j)]; s += q * at(i + j, k); t += q;} return s / t;}));
  },
  // The speed wished for at every step, held back so that it never changes faster than `push` (per second squared).
  pace(wish, step, push, ends = .25) {
    const v = wish.slice(), n = v.length; v[0] = Math.min(v[0], ends); v[n - 1] = Math.min(v[n - 1], ends);
    for (let i = 1; i < n; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] ** 2 + 2 * push * step));
    for (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * push * step));
    return v;
  },
  read(list, step, s) {const x = clamp(s / step, 0, list.length - 1.0001), i = Math.floor(x), u = x - i, a = list[i], b = list[i + 1]; return a.length ? a.map((v, k) => v + (b[k] - v) * u) : a + (b - a) * u;},
  // Keep the picture that is on a canvas and let it fade out over the next one.
  dissolve(canvas, ms = 900) {
    if (!canvas?.width || !canvas.clientWidth || document.hidden) return;
    document.querySelectorAll('.kh-fade').forEach(o => o.remove());
    const o = document.createElement('canvas'), css = getComputedStyle(canvas), k = Math.min(1, 1280 / canvas.width);
    o.width = Math.round(canvas.width * k); o.height = Math.round(canvas.height * k);
    try {o.getContext('2d').drawImage(canvas, 0, 0, o.width, o.height);} catch {return;}
    const fixed = css.position === 'fixed', r = canvas.getBoundingClientRect(), p = (canvas.offsetParent || document.body).getBoundingClientRect();
    o.className = 'kh-fade'; o.setAttribute('aria-hidden', 'true');
    Object.assign(o.style, {position: fixed ? 'fixed' : 'absolute', left: (fixed ? r.left : r.left - p.left) + 'px', top: (fixed ? r.top : r.top - p.top) + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: css.zIndex, objectFit: css.objectFit, borderRadius: css.borderRadius, pointerEvents: 'none', opacity: 1, transition: 'opacity ' + ms + 'ms cubic-bezier(.45,0,.25,1)'});
    canvas.after(o); o.offsetWidth; requestAnimationFrame(() => {o.style.opacity = 0;}); setTimeout(() => o.remove(), ms + 120);
  },
  // The walk through the park: the page's own route and views, rounded off, slower where there is something to see.
  walk({length, position, gaze, stations, open}) {
    const step = .25, n = Math.ceil(length / step) + 1, raw = Array.from({length: n}, (_, i) => position(Math.min(length, i * step))), look = Array.from({length: n}, (_, i) => gaze(Math.min(length, i * step)));
    const round = C.soft(raw, step, 1.1), inside = C.soft(round.map((_, i) => [round.slice(Math.max(0, i - 6), i + 7).every(p => open(...p)) ? 1 : 0]), step, .5);
    const eye = raw.map((p, i) => C.mix(p, round[i], clamp(inside[i][0], 0, 1))), view = C.soft(look, step, 3.2), stops = Object.values(stations).concat(length);
    const near = s => stops.reduce((m, q) => Math.min(m, Math.abs(s - q)), 1e9);
    const wish = view.map((v, i) => {
      const d = near(i * step), a = view[Math.max(0, i - 1)], b = view[Math.min(n - 1, i + 1)], bend = Math.hypot((b[0] - a[0]) * Math.cos(v[1]), b[1] - a[1]) / (2 * step);
      // sharp bends of the path itself, such as the end of the side path at C, are taken slowly
      const p = eye[Math.max(0, i - 2)], q = eye[i], r = eye[Math.min(n - 1, i + 2)], e = Math.hypot(q[0] - p[0], q[1] - p[1]), g = Math.hypot(r[0] - q[0], r[1] - q[1]);
      const veer = e && g ? Math.abs(turn(Math.atan2(q[1] - p[1], q[0] - p[0]), Math.atan2(r[1] - q[1], r[0] - q[0]))) / ((e + g) / 2) : 9;
      return Math.min(.95 + 1.75 * C.ease((d - 1.5) / 8), Math.max(.5, .40 / Math.max(.001, bend)), veer > 2 ? .45 : 9);
    });
    const speed = C.soft(C.pace(wish, step, .55).map(v => [v]), step, .8).map(v => Math.max(.2, v[0]));
    return {at(s) {const [yaw, pitch] = C.read(view, step, s); return {eye: C.read(eye, step, s), yaw, pitch, push: calm ? 0 : .11 * (1 - C.ease((near(s) - .5) / 7))};},
      speed: s => C.read(speed, step, s), eye, view, pace: speed, step};
  },
  // A flight: each stop is [name, camera, what it looks at, speed in m/s]. One even curve through them all, banking a little in the turns.
  fly(stops, most = 19) {
    const P = k => stops[clamp(k, 0, stops.length - 1)], far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), fine = [];
    for (let i = 0; i < stops.length - 1; i++) {
      const [a, b, c, d] = [P(i - 1)[1], P(i)[1], P(i + 1)[1], P(i + 2)[1]], g = (p, q) => Math.max(.01, Math.sqrt(far(p, q))), t1 = g(a, b), t2 = t1 + g(b, c), t3 = t2 + g(c, d), n = Math.ceil(far(b, c) * 2);
      for (let j = 0; j < n; j++) {
        const u = j / n, t = t1 + (t2 - t1) * u, L = (p, q, x, y) => C.mix(p, q, (t - x) / (y - x));
        const A1 = L(a, b, 0, t1), A2 = L(b, c, t1, t2), A3 = L(c, d, t2, t3), B1 = L(A1, A2, 0, t2), B2 = L(A2, A3, t1, t3);
        fine.push([...L(B1, B2, t1, t2), ...C.mix(P(i)[2], P(i + 1)[2], u), P(i)[3] + (P(i + 1)[3] - P(i)[3]) * u, i + u]);
      }
    }
    fine.push([...P(1e9)[1], ...P(1e9)[2], P(1e9)[3], stops.length - 1]);
    // the same curve again at every metre
    const step = 1, even = [fine[0]]; let left = step;
    for (let i = 1; i < fine.length; i++) {
      let a = fine[i - 1], d = far(a.slice(0, 3), fine[i].slice(0, 3));
      while (d >= left) {a = C.mix(a, fine[i], left / d); even.push(a); d -= left; left = step;}
      left -= d;
    }
    const eye = C.soft(even.map(q => q.slice(0, 3)), step, 6), aim = C.soft(even.map(q => q.slice(3, 6)), step, 11), n = even.length;
    const view = eye.map((p, i) => {const v = aim[i].map((x, k) => x - p[k]); return [Math.atan2(v[1], v[0]), Math.atan2(v[2], Math.hypot(v[0], v[1]))];});
    const bend = view.map((v, i) => {const a = view[Math.max(0, i - 1)], b = view[Math.min(n - 1, i + 1)]; return [turn(a[0], b[0]) * Math.cos(v[1]) / 2, (b[1] - a[1]) / 2];});
    const speed = C.pace(even.map((q, i) => Math.min(q[6], most / 57.3 / Math.max(.002, Math.hypot(...bend[i])))), step, 2.4, 1.5);
    const way = eye.map((p, i) => {const a = eye[Math.max(0, i - 1)], b = eye[Math.min(n - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]);});
    const lean = C.soft(way.map((w, i) => [clamp(turn(way[Math.max(0, i - 1)], way[Math.min(n - 1, i + 1)]) / 2 * speed[i] ** 2 / 9.8 * .28, -.05, .05)]), step, 12);
    const time = [0]; for (let i = 1; i < n; i++) time.push(time[i - 1] + 2 * step / (speed[i] + speed[i - 1]));
    return {total: time[n - 1], metres: n - 1, eye, aim, view, speed, time, lean,
      at(t) {
        let i = 0, j = n - 1; while (j - i > 1) {const m = i + j >> 1; if (time[m] <= t) i = m; else j = m;}
        const u = clamp((t - time[i]) / (time[j] - time[i] || 1), 0, 1);
        return {eye: C.mix(eye[i], eye[j], u), aim: C.mix(aim[i], aim[j], u), roll: calm ? 0 : lean[i][0] + (lean[j][0] - lean[i][0]) * u, stop: stops[Math.round(even[i][7])][0]};
      }};
  },
  // A film with set times (/tour/, /voyage/flight/): same route, same chapter times. Corners in time are rounded, the camera lingers
  // at each named place and is quicker between them, and it banks a little. `from`: leave everything before this second alone. `tight`: seconds spent indoors.
  film(keyed, stops, {from = 0, linger = .5, soft = .8, tight = [0, 0]} = {}) {
    const step = .05, end = stops[stops.length - 1].t, n = Math.round(end / step) + 1, raw = Array.from({length: n}, (_, i) => {const c = keyed(Math.min(end, i * step)); return [...c.eye, ...c.forward, c.lens[0]];});
    const keep = i => C.ease((i * step - from) / 3) * C.ease((end - i * step) / 1.5) * (from ? 1 : C.ease(i * step / 1.5));
    const inside = t => C.ease((t - tight[0] + 4) / 4) * C.ease((tight[1] + 4 - t) / 4);
    const list = raw.map((q, i) => {
      const k = keep(i); if (!k) return q;
      const s = soft - (soft - .25) * inside(i * step), r = Math.ceil(s * 2.6 / step), o = q.map(() => 0); let sum = 0;
      for (let j = -r; j <= r; j++) {const w = Math.exp(-.5 * (j * step / s) ** 2), a = raw[clamp(i + j, 0, n - 1)]; sum += w; for (let m = 0; m < 7; m++) o[m] += a[m] * w;}
      return q.map((v, m) => v + (o[m] / sum - v) * k);
    });
    const yaw = list.map(q => Math.atan2(q[4], q[3]));
    const lean = C.soft(list.map((q, i) => {const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2), v = Math.hypot(list[b][0] - list[a][0], list[b][1] - list[a][1]) / ((b - a) * step); return [keep(i) * clamp(turn(yaw[a], yaw[b]) / ((b - a) * step) * Math.min(v, 14) / 9.8 * .16, -.045, .045)];}), step, 1);
    const named = stops.filter(s => !s.hidden && s.t >= from), slope = i => i === 0 && from ? 1 : i === named.length - 1 ? .3 : 1 - linger * (1 - inside(named[i].t));
    const when = t => {
      let i = 0; while (i < named.length - 2 && t > named[i + 1].t) i++;
      const a = named[i]?.t, b = named[i + 1]?.t; if (!(t > a && t < b)) return t;
      const d = b - a, u = (t - a) / d, u2 = u * u, u3 = u2 * u;
      return a * (2 * u3 - 3 * u2 + 1) + b * (3 * u2 - 2 * u3) + d * (slope(i) * (u3 - 2 * u2 + u) + slope(i + 1) * (u3 - u2));
    };
    return t => {const q = C.read(list, step, clamp(calm ? t : when(t), 0, end)), f = q.slice(3, 6), l = Math.hypot(...f); return {eye: q.slice(0, 3), forward: f.map(v => v / l), lens: q[6], lean: calm ? 0 : C.read(lean, step, clamp(when(t), 0, end))[0]};};
  }
};

window.khMoves = (html, path) => {
  const page = html; let lost = '';
  const put = (from, to) => {const i = html.indexOf(from); if (i < 0) {lost = lost || from; return;} html = html.slice(0, i) + to + html.slice(i + from.length);};
  if (/^\/park\//.test(path)) {
    put('let vf=0,side=0,alt=0,raf=0,', 'let film,push=0,coast=0,from=null;\n let vf=0,side=0,alt=0,raf=0,');
    put('Object.assign(api,{route:R,variant,duration:R.length/2.25})', 'film=window.khCam.walk({length:R.length,position,gaze,stations:km,open:(x,y)=>cell(x,y)>0});api.film=film;\n  Object.assign(api,{route:R,variant,duration:R.length/2.25})');
    put('inspect(p,target){', 'inspect(p,target,tilt=0){'); put('[yaw,pitch]=look(p,target);roll=0;caption(nearest(...p));show()}', '[yaw,pitch]=look(p,target);roll=tilt;caption(nearest(...p));show()}');
    put('let vy=Math.exp(zoom)/', 'let vy=Math.exp(zoom+push)/');
    put('[yaw,pitch]=gaze(locationM);roll=0;', '({eye,yaw,pitch,push}=film.at(locationM));roll=0;');
    put("if(manual){follow=false;", "if(manual){coast=0;from=null;if(push){zoom=clamp(zoom+push,-.23,.83);push=0}follow=false;");
    put('followOn();travel(t*2.25);show()}', 'coast=0;from=null;followOn();travel(t*2.25);show()}');
    put('function play(){\n  followOn();', `function play(){
  const was={eye:[...eye],yaw,pitch,push,u:0};
  followOn();`);
    put("playing=true;api.playing=true;$('tour').textContent=tr('暫停')", `const next=film.at(locationM),away=Math.hypot(...sub(next.eye,was.eye));
  if(away<7)from={...was,t:clamp(away/2.4+Math.abs(shortest(was.yaw,next.yaw))/.5,1,5)};
  else{window.khCam.dissolve(canvas);travel(locationM);show()}
  playing=true;api.playing=true;$('tour').textContent=tr('暫停')`);
    put('if(playing){travel(locationM+dt*2.25*pace);if(locationM>=R.length)stop(false)}', `if(playing||coast>.02){
   coast+=clamp((playing?1:0)-coast,-dt*1.7,dt*.75);
   travel(locationM+film.speed(locationM)*coast*coast*(3-2*coast)*dt*pace);
   if(from){
    from.u+=dt/from.t;const k=window.khCam.ease(from.u);
    eye=blend(from.eye,eye,k);yaw=from.yaw+shortest(from.yaw,yaw)*k;pitch=from.pitch+(pitch-from.pitch)*k;push=from.push+(push-from.push)*k;
    if(from.u>=1)from=null;
   }
   if(playing&&locationM>=R.length)stop(false);
  }else if(from)from=null;`);
    put('if(playing||down.size||vf||side||alt||', 'if(playing||coast>.02||down.size||vf||side||alt||');
    put("neutral();stop();caption(z);\n  {", "if(api.ready&&!window.khCam.calm)window.khCam.dissolve(canvas,620);\n  neutral();stop();caption(z);\n  {");
  }
  if (/^\/(tour|voyage\/flight)\//.test(path)) {
    const far = /flight/.test(path);
    put('function at(sec){', `let route,ramp=1,jumped=0;
    function at(sec){
      route??=window.khCam.film(keyed,stops,${far ? '{from:46,linger:.3,soft:.55,tight:[72,110]}' : '{}'});
      const q=route(sec);return {...q,lens:[q.lens,q.lens*canvas.width/canvas.height]};
    }
    function keyed(sec){`);
    put('if(!manual)roll=0;', 'if(!manual)roll=cam.lean||0;');
    put('t=Math.min(end,t+dt);', 'ramp=Math.min(1,ramp+dt*.8);t=Math.min(end,t+dt*ramp*ramp*(3-2*ramp));');
    put('playing=true;\n      show();', 'playing=true;ramp=.12;\n      show();');
    put('manual=false;\n      held.clear();', 'if(manual)window.khCam.dissolve(canvas);\n      manual=false;\n      held.clear();');
    put('pause();\n      manual=false;\n      t=clamp(s,', 'pause();\n      if(api.ready&&!window.khCam.calm&&Math.abs(s-t)>2&&performance.now()-jumped>900)window.khCam.dissolve(canvas,700);\n      jumped=performance.now();\n      manual=false;\n      t=clamp(s,');
  }
  if (html !== page) put('</head>', '<script src="/camera.js"></' + 'script></head>');
  if (lost) {console.warn('camera.js: this page has changed, its own camera stays. Missing:', lost); return page;}
  return html;
};
})();
