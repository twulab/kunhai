/* KUNHAI frame, one file for every page: back, home, forward at the upper left, always in this order and place.
   It also holds the glass used by every button (--kh-glass, --kh-edge, --kh-blur, --kh-shade). Rules: RULES.md.
   Back and forward are the browser's own. With nothing to go back to (opened from LINE or a bookmark), back leads one level up. */
(() => {
'use strict';
if (window.khNav) return;
const d = document, W = {
  'zh-Hant': ['返回', '首頁', '前進', '你在首頁', '頁面導覽'], en: ['Back', 'Home', 'Forward', 'You are on the home page', 'Page navigation'],
  ja: ['戻る', 'ホーム', '進む', '現在ホームです', 'ページ移動'], ko: ['뒤로', '홈', '앞으로', '현재 홈입니다', '페이지 이동']};
const css = d.createElement('style');
css.textContent = `:root{--kh-glass:linear-gradient(155deg,#ffffff42,#ffffff14 46%,#ffffff26);--kh-edge:#ffffff6b;--kh-blur:blur(7px) saturate(1.5) brightness(.8);--kh-shade:inset 0 1px 1px #ffffffa8,inset 0 -12px 18px -12px #c9fbff61,0 8px 24px #00141f40}
.kh-nav{display:flex;flex:none;padding:2px;border:1px solid var(--kh-edge);border-radius:999px;color:#fff;background:var(--kh-glass);-webkit-backdrop-filter:var(--kh-blur);backdrop-filter:var(--kh-blur);box-shadow:var(--kh-shade)}
.kh-nav button{all:unset;box-sizing:border-box;position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:background .2s,opacity .2s}
.kh-nav svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 2px #00182bb3)}
.kh-nav button:active{background:#ffffff4d}.kh-nav button[aria-disabled=true]{opacity:.36;cursor:default}.kh-nav [aria-current]{background:#eafffa40;box-shadow:inset 0 0 0 1px #eafffa66}
.kh-nav button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.kh-tip{position:relative}@media(hover:hover){.kh-nav button:hover:not([aria-disabled=true]){background:#ffffff33}}
:is(.kh-nav button,.kh-tip):after{content:attr(aria-label);position:absolute;z-index:5;top:calc(100% + 9px);left:50%;translate:-50% -3px;padding:5px 12px;border-radius:999px;font:500 14px/1.4 system-ui,-apple-system,"PingFang TC","Noto Sans TC",sans-serif;letter-spacing:.02em;white-space:nowrap;color:#fff;background:#032a3ceb;border:1px solid #ffffff40;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .2s .25s,translate .2s .25s}
.kh-nav button:first-child:after{left:0;translate:0 -3px}.kh-tip.end:after{left:auto;right:0;translate:0 -3px}.kh-tip.up:after{top:auto;bottom:calc(100% + 9px)}
:is(.kh-nav button,.kh-tip):focus-visible:after{opacity:1;visibility:visible}@media(hover:hover){:is(.kh-nav button,.kh-tip):hover:after{opacity:1;visibility:visible}}`;
(d.head || d.documentElement).append(css);

/* Where are we in this visit? Newer browsers say so; older ones get a list kept for this tab. */
const N = window.navigation && 'canGoBack' in navigation ? navigation : null, here = () => location.pathname + location.search.replace(/([?&])lang=[^&]*&?/, '$1').replace(/[?&]$/, '');
let trail = {u: [], i: -1};
const keep = () => {try {sessionStorage.khTrail = JSON.stringify(trail);} catch {}};
function note(back) {
  if (N) return;
  try {trail = JSON.parse(sessionStorage.khTrail) || trail;} catch {}
  const u = here(), {i} = trail;
  if (trail.u[i] === u) return;
  if (back && trail.u[i - 1] === u) trail.i--; else if (back && trail.u[i + 1] === u) trail.i++;
  else {trail.u = trail.u.slice(Math.max(0, i - 40), i + 1).concat(u); trail.i = trail.u.length - 1;}
  keep();
}
const can = {back: () => N ? N.canGoBack : trail.i > 0, next: () => N ? N.canGoForward : trail.i < trail.u.length - 1};
const atHome = () => /^\/(index\.html)?$/.test(location.pathname), lang = () => W[d.documentElement.lang] ? d.documentElement.lang : 'zh-Hant';
const go = path => {const u = new URL(path, location.origin); u.searchParams.set('lang', lang()); location.href = u.pathname + u.search;};
const up = () => location.pathname.replace(/(index|stage|page)\.html$/, '').replace(/[^/]+\/?$/, '') || '/';
let bar;
function paint() {
  if (!bar) return;
  const w = W[lang()], home = atHome();
  bar.setAttribute('aria-label', w[4]);
  for (const b of bar.children) {
    const n = b.dataset.nav, off = n === 'back' ? home && !can.back() : n === 'next' && !can.next();
    b.setAttribute('aria-label', n === 'back' ? w[0] : n === 'next' ? w[2] : home ? w[3] : w[1]);
    b.setAttribute('aria-disabled', !!off);
    if (n === 'home') home ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  }
}
function press(e) {
  const b = e.target.closest('[data-nav]'); if (!b || b.getAttribute('aria-disabled') === 'true') return;
  const n = b.dataset.nav;
  if (n === 'next') history.forward();
  else if (n === 'back') can.back() ? history.back() : go(up());
  else if (atHome()) scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
  else go('/');
}
function start() {
  bar = d.querySelector('.kh-nav'); if (!bar) return;
  bar.addEventListener('click', press); paint();
}
const type = performance.getEntriesByType?.('navigation')[0]?.type;
note(type === 'back_forward');
addEventListener('pageshow', e => {if (e.persisted) note(true); paint();});
addEventListener('popstate', () => {note(true); paint();}); addEventListener('hashchange', paint);
d.addEventListener('kunhai-language', paint);
N?.addEventListener('currententrychange', paint);
d.readyState === 'loading' ? d.addEventListener('DOMContentLoaded', start) : start();
window.khNav = {paint, can, up};
})();
