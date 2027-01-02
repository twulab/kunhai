/* KUNHAI labels on pictures that are not the current design. One family everywhere: clear glass, rounded, a thin red frame, lower left corner of the picture.
   Three shapes, always with their words:  rounded rectangle = an earlier picture (or an architect's original);  circle = something is missing;  diamond = a concept: an engineer still has to check it.
   Every label is a link to /whale/, which shows what that place looks like now and leads back. Rules: RULES.md section 7. List of pictures: DRAWINGS.md.
   To mark a picture add its address to PICTURES, to mark a whole page add it to PAGES. Every page loads this file (stage.js puts it in). */
(() => {
'use strict';
if (window.khMark) return;
const d = document, L = ['zh-Hant', 'en', 'ja', 'ko'], li = () => Math.max(0, L.indexOf(d.documentElement.lang));
const WORDS = {
  was: ['過程圖，以新構圖為準', 'Earlier picture. See it now', '過程の図。現在の姿へ', '과정 그림. 현재 모습 보기'],
  raw: ['原始圖，以新構圖為準', 'Original drawing. Current layout', '原図。現在の配置へ', '원본 도면. 현재 배치 보기'],
  gap: ['缺圖<br>待補', 'To be<br>added', '図は<br>準備中', '그림<br>준비 중'],
  ask: ['概念<br>設計', 'Early<br>design', '構想<br>段階', '개념<br>설계']
};
/* address of the picture or film: [kind, place on /whale/] */
const PICTURES = {
  '/review/tail-side.png': ['was', 'tail'], '/pic/tail.webp': ['ask', 'tail'], '/worlds/ad/A-tail.webp': ['ask', 'tail'],
  '/tour/old_aerial.webp': ['was', ''], '/tour/old_gallery.webp': ['was', 'rest'], '/tour/18-stops.mp4': ['was', ''], '/tour/travelling.mp4': ['was', ''], '/voyage/waterfront.mp4': ['was', 'tail'], '/voyage/cover.jpg': ['was', 'tail'], '/park/shore.mp4': ['gap', 'gate1'], '/review/restaurant-model/restaurant_A.png': ['was', 'rest'], '/ar/7309.png': ['was', 'rest']
};
const FILMS = {'/park/': '/park/shore.mp4', '/park/lake/site/': '/park/shore.mp4', '/tour/': '/tour/18-stops.mp4'};   // films these pages load by themselves (blob:)
/* whole pages: [kind, place, where it stands, 'after' that element or 'fixed' in the corner] */
const PAGES = {
  '/legacy/': ['was', '', 'body', 'fixed'], '/downloads/': ['raw', '', 'main .preface', 'after'], '/review/issues/v2-001/': ['raw', 'rest', 'main h1', 'after'], '/review/': ['raw', '', '#spatial-bar', 'after']
};
const big = r => r.width >= 420;                                // the 34 sheets: only on the opened sheet, not on every small one
const find = u => {try {const p = new URL(u, location.href); return p.origin === location.origin ? PICTURES[p.pathname] || (/^\/plates\/\d+\.jpg$/.test(p.pathname) ? ['raw', '', big] : null) : null;} catch {return null;}};
const CSS = `.kh-mark{all:unset;box-sizing:border-box;position:absolute;z-index:3;left:0;top:0;display:inline-grid;place-items:center;text-align:center;cursor:pointer;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent;font:600 14px/1.25 system-ui,-apple-system,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;letter-spacing:.02em;color:#fff;text-shadow:0 1px 2px #001626d9}
.kh-mark:before{content:"";position:absolute;z-index:-1;inset:0;border:1.5px solid #f2564c;border-radius:14px;background:linear-gradient(155deg,#ffffff40,#ffffff12 46%,#ffffff2b),#0a2b3a66;-webkit-backdrop-filter:blur(8px) saturate(1.4) brightness(.66);backdrop-filter:blur(8px) saturate(1.4) brightness(.66);box-shadow:inset 0 1px 1px #ffffff8c,0 6px 18px #00141f47}
.kh-mark[data-k=was],.kh-mark[data-k=raw]{display:inline-flex;align-items:center;gap:7px;min-height:38px;padding:6px 13px;max-width:calc(100% - 20px)}.kh-mark svg{flex:none;width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.kh-mark[data-k=gap]{width:66px;height:66px}.kh-mark[data-k=gap]:before{border-radius:50%}
.kh-mark[data-k=ask]{width:76px;height:76px}.kh-mark[data-k=ask]:before{inset:11px;border-radius:12px;transform:rotate(45deg)}
.kh-mark:after{content:"";position:absolute;inset:-4px}.kh-mark:focus-visible{outline:2px solid #fff;outline-offset:3px;border-radius:16px}@media(hover:hover){.kh-mark:hover:before{background:linear-gradient(155deg,#ffffff66,#ffffff2e 46%,#ffffff4d),#0a2b3a4d}}
.kh-mark.flow{position:relative;margin:10px 0 14px;left:auto;top:auto;max-width:100%}.kh-mark.fixed{position:fixed;z-index:60;left:max(18px,env(safe-area-inset-left));top:auto;bottom:max(18px,env(safe-area-inset-bottom))}@media print{.kh-mark.fixed{display:none}}`;
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
const link = (kind, place) => '/whale/?was=1&kind=' + kind + '&lang=' + L[li()] + (place ? '#' + place : '');
function label(kind, place) {
  const a = d.createElement('a'); a.className = 'kh-mark'; a.dataset.k = kind; a.translate = false; a.dataset.place = place; say(a);
  a.addEventListener('click', e => e.stopPropagation()); a.addEventListener('pointerdown', e => e.stopPropagation()); return a;
}
function say(a) {const k = a.dataset.k, w = WORDS[k][li()]; a.href = link(k, a.dataset.place); a.innerHTML = '<span>' + w + '</span>' + (k === 'was' || k === 'raw' ? ARROW : ''); a.setAttribute('aria-label', w.replace('<br>', ' '));}

/* The new pictures are read from GitHub (/pic/ in _redirects). Out of reach? Then the drawing that is on this site. */
const NEW = /^\/(pic\/|(park|tour)\/(aerial|cover|water|sunset|lens)|review\/basin-tail|worlds\/ad\/A-(tail|shore)|voyage\/cover)/;
const spare = e => {if (e.tagName !== 'IMG' || e.dataset.spare || !e.src) return; const p = new URL(e.src, location.href).pathname; if (!NEW.test(p)) return; e.dataset.spare = 1; e.removeAttribute('srcset'); e.src = '/whale.svg';};
const on = new Map(), watch = window.ResizeObserver && new ResizeObserver(() => later());
let due = 0; const later = () => {if (!due) due = requestAnimationFrame(() => {due = 0; look();});};
function put(e, a) {                                             // measured, so it also holds on pages that are magnified (read.js)
  const r = e.getBoundingClientRect(), t = on.get(e), seen = r.width > 120 && r.height > 90 && getComputedStyle(e).visibility !== 'hidden' && (!t.rule || t.rule(r));
  a.style.display = seen ? '' : 'none'; if (!seen) return;
  a.style.left = '0px'; a.style.top = '0px'; const o = a.getBoundingClientRect(); a.style.left = '100px'; const k = (a.getBoundingClientRect().left - o.left) / 100 || 1;
  const up = e.tagName === 'VIDEO' && e.controls ? 62 : 10; let box = r;
  if (e.tagName === 'IMG' && e.naturalWidth && getComputedStyle(e).objectFit === 'contain') {const s = Math.min(r.width / e.naturalWidth, r.height / e.naturalHeight), w = e.naturalWidth * s, h = e.naturalHeight * s; box = {left: r.left + (r.width - w) / 2, bottom: r.top + (r.height + h) / 2};}
  a.style.left = (box.left - o.left) / k + 10 + 'px'; a.style.top = (box.bottom - o.top - o.height) / k - up + 'px';
}
function look() {
  for (const e of d.querySelectorAll('img,video')) {
    if (e.tagName === 'IMG' && e.complete && !e.naturalWidth && e.currentSrc) spare(e);
    const m = find(e.currentSrc || e.src || e.dataset.src || e.poster || '') || (e.tagName === 'VIDEO' && e.src.startsWith('blob:') && PICTURES[FILMS[location.pathname.replace(/index\.html$/, '')]]), t = on.get(e);
    if (t && (!m || t.key !== m[0] + m[1])) {t.a.remove(); on.delete(e);}
    if (m && !on.has(e)) {
      const a = label(m[0], m[1]); let after = e.closest('picture') || e; const outer = e.closest('a,button'); if (outer) after = outer;
      on.set(e, {a, key: m[0] + m[1], rule: m[2]}); after.after(a); watch && watch.observe(e); e.addEventListener('load', later);
    }
  }
  for (const [e, t] of on) if (e.isConnected) {if (!t.a.isConnected) (e.closest('a,button') || e.closest('picture') || e).after(t.a); put(e, t.a);} else {t.a.remove(); on.delete(e);}
}
function start() {
  if (/^\/(ar\/[B-K]|preview|whale)\//.test(location.pathname)) return;
  d.addEventListener('error', e => e.target && spare(e.target), true);
  const css = d.createElement('style'); css.textContent = CSS; d.head.append(css);
  const page = PAGES[location.pathname.replace(/(index|stage)\.html$/, '')];
  if (page) {const at = d.querySelector(page[2]); if (at) {const a = label(page[0], page[1]); a.classList.add(page[3] === 'fixed' ? 'fixed' : 'flow'); page[3] === 'fixed' ? d.body.append(a) : at.after(a);}}
  look();
  new MutationObserver(l => {if (l.some(m => !(m.target.closest && m.target.closest('.kh-mark')) && ![...m.addedNodes, ...m.removedNodes].some(n => n.classList && n.classList.contains('kh-mark')))) later();}).observe(d.body, {subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'srcset', 'hidden', 'open', 'class']});
  new MutationObserver(() => {d.querySelectorAll('.kh-mark').forEach(say); later();}).observe(d.documentElement, {attributeFilter: ['lang']});
  addEventListener('resize', later); addEventListener('load', later); d.addEventListener('toggle', later, true); d.addEventListener('transitionend', later, true);
}
window.khMark = {label, CSS, WORDS, PICTURES, PAGES};
d.readyState === 'loading' ? d.addEventListener('DOMContentLoaded', start) : start();
})();
