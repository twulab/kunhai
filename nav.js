/* KUNHAI frame, one file for every page: back, home, forward at the upper left, the page's name beside them, language and directory
   at the upper right. Always the same order and place. Rules: RULES.md.
   - Every page loads it once: a script tag with src="/nav.js" in the head (stage.js puts it into the pages it shows).
   - Another site can take this file as it is: set window.khSite = {home, directory, pages} before it. pages: path -> {n: names, hide, ...} as below.
   - It holds the glass used by every button: --kh-glass, --kh-edge, --kh-blur, --kh-shade.
   - Back and forward are the browser's own. With nothing to go back to (opened from LINE or a bookmark), back leads one level up.
   - Steps inside a page (a zone, a part that was opened) are undone first: pages with step: below. A page can also answer the event kh-back.
   - The language chosen last holds on every page, also after going back. */
(() => {
'use strict';
if (window.khNav) return;
const d = document, L = ['zh-Hant', 'en', 'ja', 'ko'];
const W = [['返回', '首頁', '前進', '你在首頁', '頁面導覽', '網站目錄', '語言'], ['Back', 'Home', 'Forward', 'You are on the home page', 'Page navigation', 'Directory', 'Language'],
  ['戻る', 'ホーム', '進む', '現在ホームです', 'ページ移動', 'サイト一覧', '言語'], ['뒤로', '홈', '앞으로', '현재 홈입니다', '페이지 이동', '사이트 목록', '언어']];

/* n: names (zh-Hant, en, ja, ko). hide: the page's own back, home and brand, which the frame replaces. lang: the page's language menu (default #kh-language, made by i18n.js).
   head: the page's own tool bar (default: its first header). one: the page exists in Chinese only.
   css: what this page needs besides. light: dark signs on a light page, where the colours do not tell. tall: the page's own sizes that follow the height of its tool bar. step: what counts as a step inside the page, 'hash' or 'zone' of its address. */
const mast = '#mast>a,#mast>strong', walk = {css: 'body>header{top:0!important}#choices{top:calc(var(--kh-head,60px) + 5px)!important}', tall: h => ({'--kh-head': h})}, SITE = window.khSite || {home: '/', directory: '/directory/', pages: {
  '/': {n: ['首頁', 'Home', 'ホーム', '홈']},
  '/directory/': {n: ['網站目錄', 'Directory', 'サイト一覧', '사이트 목록'], hide: mast + ',#mast .shortcuts a[href^="/?"],#mast .shortcuts a[href="/"]'},
  '/downloads/': {n: ['圖面下載', 'Downloads', '図面ダウンロード', '도면 다운로드'], hide: mast + ',#mast a[href^="/directory/"],.closing a[href^="/?"],.closing a[href="/"]'},
  '/bim/': {n: ['爆炸圖與 BIM', 'Exploded view, BIM', '分解図と BIM', '분해도와 BIM']},
  '/review/': {n: ['互動圖面', 'Drawings', '図面', '도면'], hide: 'body>header>a,body>header>strong,.bridge a[href^="/directory/"]', step: 'hash'},
  '/review/spatial-review/': {n: ['6DoF 空間審查', '6DoF spatial review', '6DoF 空間レビュー', '6DoF 공간 검토'], hide: 'header .brand,header label.lang', lang: '#language'},
  '/review/earth-zoom/': {n: ['地球定位', 'Earth to site', '地球から敷地へ', '지구에서 부지로'], hide: '#return,header .word'},
  '/review/whale-architecture/': {n: ['全球鯨魚建築', 'Whale buildings', '世界のクジラ建築', '세계의 고래 건축'], hide: 'header .brand,#back', lang: '#lang'},
  '/review/structures/': {n: ['曲面結構圖庫', 'Curved structures', '曲面構造', '곡면 구조 자료'], hide: mast + ',#mast a[href^="/directory/"]'},
  '/review/play-facilities/': {n: ['共融遊具', 'Inclusive play', 'インクルーシブ遊具', '통합 놀이시설'], hide: 'header .flex', lang: '#lang'},
  '/review/issues/v2-001/': {n: ['圖面比對', 'Drawing comparison', '図面比較', '도면 비교'], hide: 'main>nav'},
  '/review/restaurant-model/': {n: ['餐廳結構 3D', 'Restaurant in 3D', 'レストラン構造 3D', '식당 구조 3D'], hide: 'header .meta>svg,header>label', lang: '#lang'},
  '/control/': {n: ['專業控制中心', 'Control centre', 'コントロールセンター', '전문 제어 센터'], hide: '#backToPlan,header .product,header #language', css: '@media(max-width:700px) and (orientation:portrait){#top{display:none!important}}'},
  '/meeting/': {n: ['建築師會議', 'Architect meeting', '建築設計会議', '건축 설계 회의'], hide: '.mast .mark,.mast .identity', one: 1, step: 'zone'},
  '/meeting/v3/': {n: ['材質審閱', 'Material review', '素材レビュー', '재질 검토'], hide: 'header .brand,header .product,header .return', one: 1},
  '/whale/': {n: ['鯨魚構圖', 'One whale', 'クジラの構図', '고래 구도']},
  '/visit-flow/': {n: ['入園與餐飲', 'Access and dining', '入園と食事', '입장과 식사'], hide: 'header strong,#back', lang: '#lang'},
  '/park/': {n: ['全園漫遊', 'Park walk', '園内散策', '공원 산책'], hide: '#logo,#escape,#front', ...walk},
  '/park/lake/': {n: ['環池步道與光電', 'Lake walk and solar', '湖畔の歩道と太陽光', '호숫길과 태양광'], hide: '#returnPark'},
  '/park/lake/site/': {n: ['環池 3D', 'Lake in 3D', '湖畔 3D', '호숫가 3D'], hide: '#logo,#escape,#front', ...walk},
  '/tour/': {n: ['18 站導覽', '18-stop tour', '18 地点ツアー', '18개 지점 투어'], hide: '#tourBack,#tourLinks a[href="/"],#tourLinks a[href^="/?"],#tourLinks a[href^="/directory/"]', lang: '#locale'},
  '/voyage/': {n: ['水岸長鏡頭', 'Waterfront film', '水辺の長回し', '수변 롱테이크'], hide: '#return,#home,body>header>b', one: 1},
  '/voyage/flight/': {n: ['飛行長鏡頭', 'Flight film', '飛行の長回し', '비행 롱테이크'], hide: '#movieBack', one: 1},
  '/worlds/ad/': {n: ['A–D 空間探索', 'Zones A–D in 3D', 'A〜D 区画 3D', 'A~D 구역 3D'], hide: '#back', lang: '#locale', light: 1, css: 'header.glass{top:0!important;left:0!important;right:0!important;border-radius:0 0 20px 20px!important}', tall: h => ({'--top': h - 60})},
  '/worlds/ek/': {n: ['E–J 空間探索', 'Zones E–J in 3D', 'E〜J 区画 3D', 'E~J 구역 3D'], hide: '#home', lang: '#lang', tall: h => ({'--hd': h})},
  '/worlds/wash/': {n: ['盥洗提案', 'Washroom proposal', '洗面・浴室案', '세면·욕실 제안'], hide: '#home', lang: '#lang', tall: h => ({'--hd': h})},
  '/worlds/eco/': {n: ['D 生態教育屋', 'D · Ecology centre', 'D 生態学習館', 'D 생태 교육관'], hide: '#home', lang: '#lang', light: 1, tall: h => ({'--header': h})},
  '/ar/': {n: ['桌上 AR', 'Tabletop AR', '卓上 AR', '탁상 AR'], hide: 'header .brand,#prev', lang: '#language', step: 'zone'},
  '/ar/shrine-codex/': {n: ['神社 AR', 'Shrine AR', '神社 AR', '신사 AR'], hide: 'header .brand,#back', lang: '#lang'},
  '/legacy/': {n: ['V1 舊版', 'V1 archive', 'V1 旧版', 'V1 이전 버전'], hide: '#site,#menu,#v1>a', head: 'nothing'}
}};
const clean = p => p.replace(/(index|stage|page)\.html$/, ''), path = clean(location.pathname), P = SITE.pages[path] || {}, atHome = () => clean(location.pathname) === SITE.home;
const li = () => Math.max(0, L.indexOf(d.documentElement.lang));

const glass = ':root{--kh-glass:linear-gradient(155deg,#ffffff42,#ffffff14 46%,#ffffff26);--kh-edge:#ffffff6b;--kh-blur:blur(7px) saturate(1.5) brightness(.8);--kh-shade:inset 0 1px 1px #ffffffa8,inset 0 -12px 18px -12px #c9fbff61,0 8px 24px #00141f40}';
const buttons = `.kh-nav{display:flex;flex:none;padding:2px;border:1px solid var(--kh-edge);border-radius:999px;color:#fff;background:var(--kh-glass);-webkit-backdrop-filter:var(--kh-blur);backdrop-filter:var(--kh-blur);box-shadow:var(--kh-shade)}
.kh-nav button{all:unset;box-sizing:border-box;position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:background .2s,opacity .2s}
.kh-nav svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 2px #00182bb3)}
.kh-nav button:active{background:#ffffff4d}.kh-nav button[aria-disabled=true]{opacity:.36;cursor:default}.kh-nav [aria-current]{background:#eafffa40;box-shadow:inset 0 0 0 1px #eafffa66}
.kh-nav button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.kh-tip{position:relative}@media(hover:hover){.kh-nav button:hover:not([aria-disabled=true]){background:#ffffff33}}
:is(.kh-nav button,.kh-tip):after{content:attr(aria-label);position:absolute;z-index:5;top:calc(100% + 9px);left:50%;translate:-50% -3px;padding:5px 12px;border-radius:999px;font:500 14px/1.4 system-ui,-apple-system,"PingFang TC","Noto Sans TC",sans-serif;letter-spacing:.02em;white-space:nowrap;color:#fff;background:#032a3ceb;border:1px solid #ffffff40;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .2s .25s,translate .2s .25s}
.kh-nav button:first-child:after{left:0;translate:0 -3px}.kh-tip.end:after{left:auto;right:0;translate:0 -3px}.kh-tip.up:after{top:auto;bottom:calc(100% + 9px)}
:is(.kh-nav button,.kh-tip):focus-visible:after{opacity:1;visibility:visible}@media(hover:hover){:is(.kh-nav button,.kh-tip):hover:after{opacity:1;visibility:visible}}
@media(max-width:600px) and (orientation:portrait){.kh-nav button{width:40px;height:40px}.kh-nav button:before{content:"";position:absolute;inset:-4px -1px}.kh-nav svg{width:22px;height:22px}}`;
const abc = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2.5 5.5h11M8 3v2.5M11 5.5C10 9.5 6.5 13 3 14.5M5 8.5c1 2.5 3.5 4.8 6 6M12.5 21 17 10l4.5 11M14 17.5h6'/%3E%3C/svg%3E")`;
/* Only inside the frame: the page's own styles cannot reach in here, and these cannot leak out. */
const inner = `:host{all:initial;position:fixed!important;z-index:80;inset:0 0 auto;display:block;pointer-events:none;--b:68px;--s:46px;--e:max(20px,min(calc(5vw/var(--kh-k,1)),96px));font-family:system-ui,-apple-system,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif}
.bar{position:relative;display:flex;align-items:center;gap:10px;box-sizing:border-box;height:calc(var(--b) + env(safe-area-inset-top));padding:env(safe-area-inset-top) max(var(--e),env(safe-area-inset-right)) 0 max(var(--e),env(safe-area-inset-left))}
.bar:before{content:"";position:absolute;inset:0;z-index:-1;opacity:0;transition:opacity .3s;background:#02202fb8;border-bottom:1px solid #d8fbff3d;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}:host([data-under]) .bar:before{opacity:1}
.bar>:not(.name),::slotted(*){pointer-events:auto}
.name{flex:0 1 auto;min-width:0;margin:0 auto 0 8px;font-size:19px;font-weight:700;line-height:1.25;letter-spacing:.06em;color:#fff;text-shadow:0 1px 3px #001626cc,0 2px 16px #001f32;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dir{box-sizing:border-box;flex:none;display:grid;place-items:center;width:var(--s);height:var(--s);border-radius:50%;color:#fff;background:var(--kh-glass);border:1px solid var(--kh-edge);-webkit-backdrop-filter:var(--kh-blur);backdrop-filter:var(--kh-blur);box-shadow:var(--kh-shade)}
.dir svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;filter:drop-shadow(0 1px 2px #00182bb3)}.dir:focus-visible{outline:2px solid #fff;outline-offset:3px}.dir[aria-current]{background:#eafffa59}
:host([data-light]){--kh-glass:linear-gradient(155deg,#1b7c97d9,#0b536cc9 46%,#15718ad1);--kh-edge:#ffffffb3;--kh-blur:blur(9px) saturate(1.4);--kh-shade:inset 0 1px 1px #ffffffb8,inset 0 -12px 18px -12px #c9fbff80,0 5px 16px #0a3d5038}
:host([data-light]) .name{color:#063b4d;text-shadow:0 0 10px #fff,0 0 3px #fff}:host([data-light]) .bar:before{background:#f4fbfce0;border-color:#0a4c6329}:host([data-light]) :focus-visible{outline-color:#063b4d}
@media(hover:hover){.dir:hover{background:linear-gradient(155deg,#ffffff6b,#ffffff2b 46%,#ffffff42)}:host([data-light]) .dir:hover{background:#0b6480}}
:host([data-light]) .dir[aria-current]{background:#063b4d}
@media(max-width:600px){:host{--b:60px;--s:42px;--e:18px}.bar{gap:7px}.name{margin:0 auto;font-size:16px;letter-spacing:.02em;text-align:center;white-space:normal;max-height:2.5em}}
@media(orientation:landscape) and (max-height:540px){:host{--b:56px;--s:42px;--e:16px}.bar{gap:8px}.kh-nav button{width:40px;height:40px}.name{font-size:16px;letter-spacing:.02em}}
@media print{:host{display:none!important}}`;
const css = d.createElement('style');
css.textContent = glass + buttons + `#top>#dir{order:2}#top>#kh-language{order:1}@media(max-width:600px) and (orientation:portrait){#top>#kh-language{margin-left:auto}#top>#dir{margin-left:0}}` + (P.hide ? ':is(' + P.hide + '):not(#_#_#_){display:none!important}' : '') + (P.css || '');
(d.head || d.documentElement).append(css);

/* The language chosen last, kept for all pages. Going back to an address that names another one: the chosen one wins. */
const said = {get: () => {try {return localStorage.getItem('kunhai.lang');} catch {}}, put: v => {try {L.includes(v) && localStorage.setItem('kunhai.lang', v);} catch {}}};
const type = performance.getEntriesByType?.('navigation')[0]?.type, with_ = v => {const u = new URL(location.href); u.searchParams.set('lang', v); return u.pathname + u.search + u.hash;};
{
  const asked = new URLSearchParams(location.search).get('lang'), last = said.get();
  if (type === 'back_forward' && asked && L.includes(last) && last !== asked) history.replaceState(history.state, '', with_(last)); else if (asked) said.put(asked);
}

/* Where are we in this visit? Newer browsers say so; older ones get a list kept for this tab. */
const N = window.navigation && 'canGoBack' in navigation ? navigation : null, here = () => location.pathname + location.search.replace(/([?&])lang=[^&]*&?/, '$1').replace(/[?&]$/, '') + (P.step === 'hash' ? location.hash : '');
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
/* Steps inside a page: the page writes its zone into the address itself. Right after a touch that becomes a step that back undoes. */
if (P.step) {
  const real = history.replaceState.bind(history), key = u => (u.searchParams.get('zone') || '') + (P.step === 'hash' ? u.hash : ''); let touch = -1e4, used = 0, quiet = 0, first;
  for (const t of ['pointerup', 'click', 'keydown', 'change']) addEventListener(t, e => {if (e.isTrusted && !(e.target.closest && e.target.closest('#kh-frame'))) touch = performance.now();}, true);
  history.replaceState = (s, t, to) => {
    const now = performance.now();
    if (to == null || now < quiet || now - touch > 1200 || touch === used || key(new URL(to, location.href)) === key(new URL(location.href))) return real(s, t, to);
    used = touch; history.pushState(s, t, to); note(); paint();
  };
  d.addEventListener('DOMContentLoaded', () => setTimeout(() => {first = d.querySelector('#zoneChoice')?.value;}, 1500));
  addEventListener('popstate', () => {
    quiet = performance.now() + 900;
    if (path === '/review/' && !location.hash) d.querySelectorAll('.sta-nav details[open]').forEach(e => {e.open = false;});
    const z = path === '/ar/' && d.querySelector('#zoneChoice'), want = z && (new URLSearchParams(location.search).get('zone') || first);
    if (want && z.value !== want) {z.value = want; z.dispatchEvent(new Event('change'));}
  });
}
const go = to => {const u = new URL(to, location.origin); u.searchParams.set('lang', L[li()]); location.href = u.pathname + u.search;};
const up = () => {let p = path; do p = p.replace(/[^/]+\/?$/, '') || '/'; while (p !== '/' && !SITE.pages[p]); return p === '/' ? SITE.home : p;};
let bar, host, name, dir, menu;
function paint() {
  if (!bar) return;
  const w = W[li()], home = atHome();
  bar.setAttribute('aria-label', w[4]);
  for (const b of bar.children) {
    const n = b.dataset.nav, off = n === 'back' ? home && !can.back() : n === 'next' && !can.next();
    b.setAttribute('aria-label', n === 'back' ? w[0] : n === 'next' ? w[2] : home ? w[3] : w[1]);
    b.setAttribute('aria-disabled', !!off);
    if (n === 'home') home ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  }
  if (!host) return;
  name.textContent = P.n ? P.n[li()] : d.title.split(/[|｜·]/)[0];
  dir.setAttribute('aria-label', w[5]); dir.href = SITE.directory + '?lang=' + L[li()];
  if (menu) {menu.setAttribute('aria-label', w[6]); menu.title = w[6];}
}
function press(e) {
  const b = e.target.closest('[data-nav]'); if (!b || b.getAttribute('aria-disabled') === 'true') return;
  const n = b.dataset.nav;
  if (n === 'next') history.forward();
  else if (n === 'back' && !d.dispatchEvent(new Event('kh-back', {cancelable: true}))) return;      // the page closed something of its own
  else if (n === 'back') can.back() ? history.back() : go(up());
  else if (atHome()) scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
  else go(SITE.home);
}
const icon = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
function build() {
  host = d.createElement('div'); host.id = 'kh-frame'; host.translate = false;
  const r = host.attachShadow({mode: 'open'});
  r.innerHTML = `<style>${buttons}${inner}</style><div class="bar"><nav class="kh-nav"><button type="button" data-nav="back">${icon('m15 5-7 7 7 7')}</button><button type="button" data-nav="home">${icon('M3.5 11.6 12 4.2l8.5 7.4M6 9.8v9.4h4.3v-5.1h3.4v5.1H18V9.8')}</button><button type="button" data-nav="next">${icon('m9 5 7 7-7 7')}</button></nav><b class="name"></b><slot></slot><a class="dir kh-tip end">${icon('M3 6h18M3 12h13M3 18h18')}</a></div>`;
  name = r.querySelector('.name'); dir = r.querySelector('.dir'); if (path === SITE.directory) dir.setAttribute('aria-current', 'page');
  d.body.prepend(host);
  return r.querySelector('.kh-nav');
}
/* The page's own language menu moves into the frame as a symbol. It stays the same element, so the page's code keeps working. */
function language() {
  if (menu || P.one) return;
  let m = P.lang ? d.querySelector(P.lang) : d.querySelector('#kh-language select'), old = m?.closest('#kh-language');
  if (!m && !P.lang && !d.querySelector('script[src*="i18n.js"]')) {       // pages that read ?lang= but have no menu of their own in the bar
    m = d.createElement('select'); m.autocomplete = 'off'; m.innerHTML = ['繁中', 'English', '日本語', '한국어'].map((t, i) => `<option value="${L[i]}">${t}</option>`).join(''); m.value = L[li()];
    m.onchange = () => {said.put(m.value); location.replace(with_(m.value));};
  }
  if (!m) return;
  const s = {all: 'unset', 'box-sizing': 'border-box', flex: 'none', width: 'var(--s)', height: 'var(--s)', 'border-radius': '50%', cursor: 'pointer', color: 'transparent', 'font-size': '16px', overflow: 'hidden', background: abc + ' center/24px no-repeat,var(--kh-glass)', border: '1px solid var(--kh-edge)', 'backdrop-filter': 'var(--kh-blur)', '-webkit-backdrop-filter': 'var(--kh-blur)', 'box-shadow': 'var(--kh-shade)'};
  m.removeAttribute('style'); for (const k in s) m.style.setProperty(k, s[k], 'important');
  for (const o of m.options) o.style.cssText = 'color:#111;background:#fff;font-size:16px';
  m.addEventListener('focus', () => m.matches(':focus-visible') && m.style.setProperty('outline', '2px solid #fff', 'important')); m.addEventListener('blur', () => m.style.setProperty('outline', 'none', 'important'));
  m.addEventListener('change', () => said.put(m.value)); menu = m; host.append(m); if (old) old.style.setProperty('display', 'none', 'important');
}
/* The page's own tool bar makes room: beside the name where it fits, otherwise one row below the frame. */
let head, base;
function fit() {
  if (!host) return;
  const see = e => e && e.getClientRects().length, B = host.shadowRoot.firstElementChild.nextElementSibling.getBoundingClientRect().height;
  d.documentElement.style.setProperty('--kh-bar', B + 'px');
  head ||= d.querySelector(P.head || 'header:not(dialog header)');
  if (!head) {if (!d.body.style.paddingTop) d.body.style.paddingTop = B + 'px'; return;}
  for (const k of ['padding-left', 'padding-right', 'padding-top', 'min-height', 'height']) head.style.removeProperty(k);
  if (P.tall) for (const k in P.tall(0)) d.documentElement.style.removeProperty(k);
  base = getComputedStyle(head);
  const t0 = parseFloat(base.paddingTop), l0 = parseFloat(base.paddingLeft), r0 = parseFloat(base.paddingRight), put = (k, v) => head.style.setProperty(k, v + 'px', 'important'), kids = [...head.children].filter(see);
  put('min-height', B);
  const tall = () => {if (!P.tall) return; const v = P.tall(head.offsetHeight); for (const k in v) d.documentElement.style.setProperty(k, v[k] + 'px');};
  if (!kids.length) return tall();
  const q = head.getBoundingClientRect(), gone = [...host.shadowRoot.querySelectorAll('.name')].map(e => e.getBoundingClientRect().right)[0], from = (menu || dir).getBoundingClientRect().left;
  put('padding-left', Math.max(l0, gone + 16 - q.left)); put('padding-right', Math.max(r0, q.right - from + 12));
  const over = head.scrollWidth > head.clientWidth + 1 || head.getBoundingClientRect().height > B + 10 || kids.some(k => {const a = k.getBoundingClientRect(); return a.left < gone + 4 || a.right > from - 2;});
  if (over) {head.style.removeProperty('padding-left'); head.style.removeProperty('padding-right'); head.style.setProperty('height', 'auto', 'important'); put('padding-top', t0 + B);}
  tall();
}
function tone() {
  const solid = x => {const s = getComputedStyle(x), c = s.backgroundColor; return /^rgb\(/.test(c) ? c : (s.backgroundImage.match(/rgb\([^)]*\)/) || [])[0];};
  const c = [head, d.querySelector('main'), d.body, d.documentElement].filter(Boolean).map(solid).find(Boolean)?.match(/[\d.]+/g);
  host.toggleAttribute('data-light', P.light ?? !!(c && (.3 * c[0] + .59 * c[1] + .11 * c[2]) > 140));
}
function start() {
  if (/^\/(ar\/[B-K]|preview)\//.test(path)) return;
  bar = d.querySelector('.kh-nav') || build();
  bar.addEventListener('click', press); paint();
  if (!host) return;
  const again = () => {language(); paint(); fit(); tone();}; again();
  for (const t of [300, 1200, 3500]) setTimeout(again, t);
  addEventListener('load', again); addEventListener('resize', fit); d.addEventListener('kunhai-language', again);
  new MutationObserver(again).observe(d.documentElement, {attributeFilter: ['lang']});
  const under = () => host.toggleAttribute('data-under', scrollY > 16); addEventListener('scroll', under, {passive: true}); under();
}
note(type === 'back_forward');
addEventListener('pageshow', e => {
  if (e.persisted) {note(true); const v = said.get(); if (!P.one && L.includes(v) && v !== d.documentElement.lang && L.includes(d.documentElement.lang)) return location.replace(with_(v));}
  paint();
});
addEventListener('popstate', () => {note(true); paint();}); addEventListener('hashchange', paint);
d.addEventListener('kunhai-language', paint);
N?.addEventListener('currententrychange', paint);
d.readyState === 'loading' ? d.addEventListener('DOMContentLoaded', start) : start();
window.khNav = {paint, fit, can, up, site: SITE};
})();
