/* KUNHAI 字級與大螢幕 / type sizes and big screens. Every page loads this first (stage.js puts it in; the home page links it).
   1. Small type: any font-size under 20px written in a page's CSS is lifted: new = 10px + half of the old (12 → 16, 14 → 17, 16 → 18).
      Headings of 20px and up stay as drawn. Phones start from 9px instead of 10px. Keep writing plain px in the pages.
   2. Big screens (100-inch TV, projector, desktop): the whole page is magnified like the browser's own zoom, so a 1920×1080 screen shows
      the 1333×750 layout 1.44 times larger. Media queries, vw/vh, pointer positions and canvas sharpness follow, so pages need no own TV layout.
   3. Small fixes for single pages are at the end (FIX). */
(() => {
  'use strict';
  const w = window, d = document;
  if (w.khRead) return;
  const own = (o, n) => {for (let p = o; p; p = Object.getPrototypeOf(p)) {const q = Object.getOwnPropertyDescriptor(p, n); if (q) return q;}};
  const real = {w: own(w, 'innerWidth').get, h: own(w, 'innerHeight').get, r: own(w, 'devicePixelRatio').get, mm: w.matchMedia.bind(w)};
  let k = 1, rk = 1;                       // k: magnification. rk: how getBoundingClientRect reports it in this browser.
  const wanted = () => {
    const x = real.w.call(w), y = real.h.call(w), n = Math.min(y / 750, x / 1280, 3);
    return n < 1.05 ? 1 : Math.round(n * 50) / 50;
  };

  /* ---- CSS ---- */
  const lift = px => px >= 20 || px < 6 ? px + 'px' : 'calc(var(--kh-f,10px) + ' + +(px / 2).toFixed(2) + 'px)';
  const size = v => v.replace(/(\d*\.?\d+)(px|rem|em)\b/g, (m, n, u) => u === 'px' ? lift(+n) : u === 'rem' ? lift(n * 16) : +n < 1 ? 'max(' + m + ',var(--kh-m,14.5px))' : m);
  const short = v => v.replace(/^((?:(?!\d*\.?\d+(?:px|r?em)\b).)*?)(\d*\.?\d+(?:px|r?em)|calc\([^()]*\))(?:\s*\/\s*(\d*\.?\d+)px)?/, (m, a, b, lh) => a + (/^calc/.test(b) ? b : size(b)) + (lh ? '/' + (lh / parseFloat(b)).toFixed(3) : ''));
  const unit = /(^|[^\w.#-])(-?\d*\.?\d+)([sdl]?v(?:w|h|min|max))\b/g;
  const seen = new WeakSet(), media = [];
  function text(t, type) {
    if (type) t = t.replace(/(^|[;\s{])(font(?:-size)?)\s*:\s*([^;}]+)/g, (m, a, p, v) => a + p + ':' + (/kh-f/.test(v) ? v : p === 'font' ? short(v) : size(v)));
    return t.replace(/([\w-]+)\s*:\s*([^;]+)/g, (m, p, v) => /url\(|kh-k/.test(v) || !/\dv|\d[sdl]v/.test(v) ? m : p + ':' + v.replace(unit, '$1calc($2$3/var(--kh-k,1))'));
  }
  const scaled = q => q.replace(/((?:min|max)-(?:device-)?(?:width|height)\s*:\s*)(\d*\.?\d+)px/g, (m, a, n) => a + +(n * k).toFixed(2) + 'px');
  function walk(rules) {
    for (const r of rules) {
      if (seen.has(r)) continue; seen.add(r);
      if (r.media && r.cssRules) {const was = r.media.mediaText; if (/width|height/.test(was)) {media.push([r, was]); if (k > 1) r.media.mediaText = scaled(was);}}
      if (r.style && !(w.CSSFontFaceRule && r instanceof CSSFontFaceRule)) {
        const a = r.style.cssText;
        if (/font|\dv|\d[sdl]v/.test(a)) {
          const drawn = /(^|[\s>+~])(svg|text|tspan)\b/.test(r.selectorText || ''), b = text(a, !drawn);
          if (b !== a) r.style.cssText = b;
        }
      }
      if (r.cssRules) walk(r.cssRules);
      if (r.styleSheet) sheet(r.styleSheet);
    }
  }
  const sheet = s => {try {if (s.cssRules) walk(s.cssRules);} catch {}};      // another site's sheet cannot be read: it still gets magnified
  const all = () => {for (const s of d.styleSheets) sheet(s);};

  /* ---- magnify ---- */
  const inside = v => v / k;
  function magnify(first) {
    const n = wanted();
    if (n === k && !first) return;
    k = n;
    const r = d.documentElement; r.style.setProperty('--kh-k', k); r.style.zoom = k === 1 ? '' : k; r.classList.toggle('kh-big', k > 1);
    for (const [q, was] of media) q.media.mediaText = k > 1 ? scaled(was) : was;
    if (k > 1) {
      const t = d.createElement('div'); t.style.cssText = 'position:absolute;width:100px;height:1px;visibility:hidden'; r.append(t);
      rk = rect.call(t).width / 100 || k; t.remove();
    } else rk = 1;
    w.khRead.k = k;
  }
  const rect = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function () {const b = rect.call(this); return rk === 1 ? b : new DOMRect(b.x / rk, b.y / rk, b.width / rk, b.height / rk);};
  const set = (o, n, f) => {const q = own(o, n); if (q?.get) Object.defineProperty(o, n, {configurable: true, enumerable: true, get() {return f(q.get.call(this));}, set: q.set});};
  set(w, 'innerWidth', inside); set(w, 'innerHeight', inside); set(w, 'devicePixelRatio', v => v * k);
  for (const n of ['clientX','clientY','pageX','pageY','x','y','movementX','movementY']) set(MouseEvent.prototype, n, inside);
  if (w.Touch) for (const n of ['clientX','clientY','pageX','pageY']) set(Touch.prototype, n, inside);
  const at = d.elementFromPoint.bind(d); d.elementFromPoint = (x, y) => at(x * k, y * k);
  w.matchMedia = q => {
    if (!/width|height/.test(q)) return real.mm(q);
    const t = new EventTarget(), now = () => real.mm(k > 1 ? scaled(q) : q).matches; let was = now();
    Object.defineProperties(t, {matches: {get: now}, media: {value: q}, onchange: {value: null, writable: true}});
    t.addListener = f => t.addEventListener('change', f); t.removeListener = f => t.removeEventListener('change', f);
    w.addEventListener('resize', () => {const n = now(); if (n === was) return; was = n; const e = new Event('change'); e.matches = n; e.media = q; t.dispatchEvent(e); t.onchange?.(e);});
    return t;
  };
  w.khRead = {k: 1};

  /* Mouse drags: on a page shown by stage.js some browsers refuse setPointerCapture for a mouse, and sticks would not move. Stand in for it. */
  const P = Element.prototype, grab = P.setPointerCapture, has = P.hasPointerCapture, free = P.releasePointerCapture, held = new Map();
  const drop = id => {const t = held.get(id); if (held.delete(id)) t.dispatchEvent(new PointerEvent('lostpointercapture', {pointerId: id, bubbles: true}));};
  P.setPointerCapture = function (id) {grab.call(this, id); if (!has.call(this, id)) held.set(id, this);};
  P.hasPointerCapture = function (id) {return has.call(this, id) || held.get(id) === this;};
  P.releasePointerCapture = function (id) {held.get(id) === this ? drop(id) : free.call(this, id);};
  for (const n of ['pointermove','pointerup','pointercancel']) w.addEventListener(n, e => {
    const t = held.get(e.pointerId); if (!t || !e.isTrusted) return;
    if (!t.contains(e.target)) {
      e.stopImmediatePropagation();
      t.dispatchEvent(new PointerEvent(n, {bubbles: true, cancelable: true, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, button: e.button, buttons: e.buttons, clientX: e.clientX * k, clientY: e.clientY * k, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey}));
    }
    if (n !== 'pointermove') setTimeout(drop, 0, e.pointerId);
  }, true);

  /* ---- shared rules and single-page fixes ---- */
  const wide = '@media(min-width:1100px) and (orientation:landscape){#stage:not(.immersive){width:100%;grid-template-columns:minmax(0,1fr) min(300px,24vw);grid-template-rows:auto minmax(0,1fr) auto auto;column-gap:26px}' +
    '#stage:not(.immersive) header,#stage:not(.immersive) .controls{grid-column:1/3}#stage:not(.immersive) figure{grid-column:1;grid-row:2/4}#stage:not(.immersive) .controls{grid-row:4}' +
    '#stage:not(.immersive) .detail{grid-column:2;grid-row:2;flex-direction:column;align-items:stretch;justify-content:center;gap:20px;margin:0}#stage:not(.immersive) .detail .picker,#stage:not(.immersive) .detail select{width:100%;max-width:none}' +
    '#stage:not(.immersive) .tips{grid-column:2;grid-row:3;margin:0;align-content:end;line-height:1.55;padding-bottom:12px}#stage:not(.immersive) .tips #help span{display:block;margin-top:8px}}';
  const FIX = {
    '/': '@media(max-width:600px) and (max-height:340px){.home .deck a svg{width:15px;height:15px;right:5px}.home .deck .group a{padding-right:16px;padding-left:9px;font-size:14.5px;letter-spacing:-.02em}}@media(max-width:1330px) and (min-width:1141px){.home .deck .group{padding:11px}.home .deck .group a{padding:8px 9px;column-gap:8px}.home .deck .group small{font-size:11px}}@media(max-width:380px){.home .mark em{font-size:12px;line-height:1.25;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}}',
    '/review/': 'header a[href^="/"]>small{font-size:clamp(11.5px,.72em,13px)!important;letter-spacing:.08em!important;white-space:nowrap}@media(min-width:601px){summary>small{white-space:nowrap!important;letter-spacing:-.05em!important;word-spacing:-.45em}}@media(max-width:600px){header a[href^="/"]>small{font-size:10.5px!important}}',
    '/directory/': '#kh-language select{width:116px!important;min-width:116px!important;padding:8px!important}@media(max-width:360px),(max-height:400px) and (max-width:950px){body[data-kh-way=index] .kh-dock{position:static!important;width:auto!important;margin:12px 16px!important;transform:none!important}body[data-kh-way=index]{padding-bottom:0!important}}@media(max-width:600px){header a>small{font-size:10.5px!important;letter-spacing:.06em!important}}@media(max-width:430px){header a>small{display:none!important}}@media(max-width:350px){#kh-language{flex:none!important}#mast>a{letter-spacing:0!important}#mast{gap:4px!important}}',
    '/tour/': wide + '@media(max-width:400px){#stage>header .status{display:none}}',
    '/voyage/flight/': wide,
    '/voyage/': '@media(max-width:600px){footer time{font-size:14.5px;white-space:nowrap}footer :is(#back,#ahead,#wide){min-width:44px;width:44px;padding:0}footer .hop{gap:5px}footer>*,section>*{min-width:0}select,input{max-width:100%}body{overflow-x:clip}}@media(max-width:350px){footer time{grid-column:1/-1;justify-self:end}footer>a{font-size:15px}}',
    '/meeting/': '@media(max-width:700px) and (max-height:400px){#left,#right{min-width:0;overflow:hidden}#left .cap h2{display:none}#zones{visibility:hidden}#current .status{white-space:nowrap}}@media(max-width:620px) and (max-height:340px){#current .status{display:none}}#record{white-space:nowrap;min-width:max-content}@media(max-width:1180px){#prompt p{font-size:17px}}@media(max-width:360px){.cap{padding-left:8px}.cap h2{font-size:14.5px;gap:4px}#left .cap h2{display:none}.cap button{padding-inline:5px!important}}',
    '/control/': '.railLabel .tag{white-space:nowrap;letter-spacing:.04em}@media(min-width:900px) and (max-height:830px){#overview svg:not(.ico){max-height:64px}}@media(max-height:340px){#zoom{flex-direction:row!important;top:auto!important;bottom:4px!important;right:auto!important;left:8px!important;transform:none!important}}@media(max-width:380px){#heading h1{font-size:19px;white-space:nowrap}#readout{font-size:11.5px;white-space:nowrap;bottom:4px}#readout .mono{font-size:11.5px}#readout>*{padding:0 3px;min-width:0}}',
    '/park/lake/site/': '@media(max-height:340px){#caption #pv2{left:calc(100% + 10px);bottom:0;transform:none}}',
    '/worlds/eco/': '@media(max-width:350px){header{padding-inline:8px!important}header :is(a,button){min-width:38px!important;width:38px!important}#lang{width:62px!important;min-width:0!important}}',
    '/worlds/ad/': '#steps{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 24px),#0002);mask-image:linear-gradient(90deg,#000 calc(100% - 24px),#0002);padding-right:12px}@media(max-width:350px){#zones a{min-width:33px!important;padding:0!important}header>a{min-width:34px!important;padding-inline:3px!important}#locale{min-width:46px!important}}',
    '/park/': '#caption{max-width:min(620px,56vw)}@media(max-width:350px){#choices{gap:5px}#choices :is(#flags,#browse,#lakeDoor){padding-inline:6px!important;min-width:0!important;font-size:13.5px;letter-spacing:0}#note{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}#title{font-size:20px}#choices #kh-full{display:none}}',
    '/worlds/ek/': '@media(max-width:350px){header,main,footer{width:100vw!important;min-width:0!important;box-sizing:border-box}header,.links{gap:6px!important}.links a{padding-inline:6px!important;min-width:40px}#lang{max-width:64px}header{padding-inline:10px!important}#zones{gap:0!important;width:100%}#zones>*{min-width:0!important;flex:1;padding-inline:0!important}}',
    '/worlds/wash/': '@media(max-width:350px){header,main,footer{width:100vw!important;min-width:0!important;box-sizing:border-box}header,.links{gap:6px!important}.links a{padding-inline:6px!important;min-width:40px}#lang{max-width:64px}}'
  };
  for (const z of 'BCDEFGHIJ') FIX['/ar/' + z + '/'] = '@media(max-width:600px){header{display:flex!important;flex-wrap:nowrap!important;justify-content:space-between;align-items:center;gap:8px}header>b{font-size:12.5px;letter-spacing:0;white-space:nowrap;overflow:hidden;min-width:0}header>a,header>select{flex:none}}@media(max-width:350px){header>b{display:none}}';
  const page = location.pathname.replace(/(index|stage)\.html$/, '');
  const css = d.createElement('style');
  css.textContent = ':root{--kh-f:10px;--kh-m:14.5px}@media(max-width:600px),(max-height:480px){:root{--kh-f:9px;--kh-m:13.5px}}:where(small){font-size:max(.84em,var(--kh-m))}' +
    '.kh-big body{-webkit-font-smoothing:auto}' + (FIX[page] || '');
  seen.add(css);
  const head = d.head || d.documentElement; head.append(css);
  magnify(true); all();
  new MutationObserver(list => {
    for (const m of list) if (m.target.nodeName === 'STYLE') sheet(m.target.sheet); else for (const n of m.addedNodes) {
      if (n.nodeName === 'STYLE') sheet(n.sheet);
      else if (n.nodeName === 'LINK' && /stylesheet/.test(n.rel)) n.sheet ? sheet(n.sheet) : n.addEventListener('load', () => sheet(n.sheet), {once: true});
    }
  }).observe(d.documentElement, {childList: true, subtree: true});
  d.addEventListener('DOMContentLoaded', () => {all(); head.append(css);});
  w.addEventListener('load', () => {
    all();
    const h = decodeURIComponent(location.hash.slice(1)), e = h && !/=/.test(h) && d.getElementById(h);      // a page shown by stage.js does not jump to its anchor by itself
    if (e && !w.scrollY) e.scrollIntoView();
  });
  w.addEventListener('resize', () => magnify(), true);
})();
