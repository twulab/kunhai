/* Kunhai V2 | Navigation only. The page still owns every image, model, URL and viewer. */
(() => {
  'use strict';
  const pages = {'/':'home','/directory/':'index','/review/':'drawing','/meeting/':'room','/park/':'park','/downloads/':'files'};
  const page = pages[location.pathname.replace(/index\.html$/, '')];
  if (!page) return;
  const media = matchMedia('(max-width:1050px), (pointer:coarse) and (max-width:1366px)');
  const $ = selector => document.querySelector(selector);
  const names = {
    'zh-Hant':['全區總覽','親子餐廳','極限冒險場','探索教育場','生態教育屋','園區管理室','紀念品販賣部','牌坊','廁所 1','廁所 2','團康活動區','停車場','分區圖面','原圖 PDF','H 住宿提案、K 停車場界線待核。','其他入口'],
    en:['Site plan','Family Restaurant','Adventure Course','Discovery Play','Ecology Center','Park Office','Gift Shop','Torii and Bell','Restroom 1','Restroom 2','Group Activities','Parking','Zone plans','PDF sheets','H lodging and K parking limits are pending review.','More'],
    ja:['全体図','親子レストラン','冒険広場','探究学習広場','生態学習館','管理事務所','売店','鳥居と鐘','トイレ 1','トイレ 2','団体活動広場','駐車場','エリア図','原図 PDF','H 宿泊案・K 駐車場の範囲は未承認です。','その他'],
    ko:['전체 배치도','가족 식당','모험 놀이터','탐구 학습장','생태 교육관','관리 사무소','기념품점','도리이와 종','화장실 1','화장실 2','단체 활동장','주차장','구역 도면','원본 PDF','H 숙박안과 K 주차장 경계는 검토 중입니다.','더 보기']
  };
  const fragments = 'site whale play discovery ecology office shop gate wc1 wc2 camp traffic'.split(' ');
  let undo = [], activeLocale;
  function put(node, to, before=null) {
    const mark = document.createComment('original navigation slot');
    node.before(mark);
    to.insertBefore(node, before);
    undo.push(() => mark.replaceWith(node));
    return node;
  }
  function group(tag, name, to, before=null, text='') {
    const el=document.createElement(tag);
    el.className=name;
    if (text) el.textContent=text;
    to.insertBefore(el,before);
    undo.push(()=>el.remove());
    return el;
  }
  function home() {
    const opening=$('#opening'), routes=$('#opening .routes'), park=$('#parkLink'), meet=$('#conference'),
          index=$('#opening .contents'), plans=$('#opening a.primary');
    if (![opening,routes,park,meet,index,plans].every(Boolean)) return false;
    const nav=group('nav','kh-deck',opening);
    put(park,nav);
    put(index,nav);
    put(plans,nav);
    put(meet,nav);
    return true;
  }
  function directory() {
    const front=$('.guide .front'), title=$('.front h1'), park=$('#parkLink'),
          meet=$('.front a[href^="/meeting/"]'), review=$('.shortcuts a[href^="/review/"]'),
          downloads=$('#chapters a[href^="/downloads/"]'), pdf=$('#downloads a[href*="#sheets"]');
    if (![front,title,park,meet,review,downloads,pdf].every(Boolean)) return false;
    const lang=new URLSearchParams(location.search).get('lang') || document.documentElement.lang;
    const locale=Object.hasOwn(names,lang)?lang:'zh-Hant', t=names[locale];
    activeLocale=locale;
    const link=(base,fragment) => {
      const url=new URL(base.href);
      url.searchParams.set('lang',locale);
      url.hash=fragment;
      return url.pathname+url.search+url.hash;
    };
    const spread=group('section','kh-spread',front,front.firstChild);
    const intro=group('div','kh-intro',spread);
    put(title,intro);
    put(park,intro);
    const atlas=group('nav','kh-atlas',spread);
    atlas.setAttribute('aria-label',t[12]);
    const head=group('div','kh-heading',atlas);
    group('h2','',head,null,t[12]).translate=false;
    put(review,head);
    review.classList.add('kh-review');
    undo.push(()=>review.classList.remove('kh-review'));
    const zones=group('div','kh-grid',atlas);
    zones.translate=false;
    fragments.forEach((slug,i)=>{
      const a=group('a','kh-zone',zones);
      a.href=link(review,slug);
      group('b','',a,null,i?'ABCDEFGHIJK'[i-1]:'◎');
      group('span','',a,null,t[i]);
    });
    group('div','kh-status',atlas,null,t[14]).translate=false;
    const dock=group('nav','kh-dock',spread);
    dock.setAttribute('aria-label',t[15]);
    put(meet,dock);
    const sheets=group('a','kh-pdf',dock,null,t[13]);
    sheets.href=link(pdf,'sheets');
    sheets.translate=false;
    put(downloads,dock);
    // Collapse a repeated chapter only if its live destination is still present.
    for (const target of [review, $('.cover a[data-tour]')]) {
      if (!target) continue;
      const twin=[...document.querySelectorAll('#chapters a')].find(a=>a.href===target.href);
      if (!twin) continue;
      twin.dataset.khRepeat='';
      undo.push(()=>delete twin.dataset.khRepeat);
    }
    return true;
  }
  const narrow = matchMedia('(max-width:359px)');
  function refresh() {
    while(undo.length) undo.pop()();
    delete document.body.dataset.khWay;
    if (!media.matches) return;
    if (page==='home' && !home()) return;
    if (page==='index' && !directory()) return;
    if (page==='room' && narrow.matches && $('#full') && $('.dock .secondary')) {
      put($('#full'),$('.dock .secondary'));
    }
    document.body.dataset.khWay=page;
  }
  function start() {
    refresh();
    if(page==='index') document.addEventListener('kunhai-language',()=>{
      if(media.matches && activeLocale!==document.documentElement.lang) refresh();
    });
    media.addEventListener('change',refresh);
    if(page==='room') narrow.addEventListener('change',refresh);
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
