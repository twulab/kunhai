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

/* Shared fixes, 2.2.0. Runs at every width.
   1. Links keep the visitor's language. 2. Park: auto tour from ?tour=1, a close button on the map,
   full screen, level horizon and a language menu. */
(() => {
  'use strict';
  const all = ['zh-Hant','en','ja','ko'], key='kunhai.lang', url=new URL(location.href);
  const now = () => all.includes(document.documentElement.lang) ? document.documentElement.lang : 'zh-Hant';
  document.addEventListener('click', e => {
    const a=e.target.closest?.('a[href]');
    if (!a || a.hasAttribute('download') || a.origin!==location.origin || /\.[a-z0-9]{2,5}$/i.test(a.pathname) || (a.getAttribute('href')||'').startsWith('#')) return;
    const u=new URL(a.href);
    if (!u.searchParams.has('lang')) {u.searchParams.set('lang',now()); a.href=u.pathname+u.search+u.hash;}
  }, true);
  if (!/^\/park\/(index\.html)?$/.test(location.pathname)) return;
  const nav3d=document.createElement('script'); nav3d.src='/nav3d.js'; document.head.append(nav3d);
  let saved; try {saved=localStorage.getItem(key);} catch {}
  if (!url.searchParams.has('lang') && all.includes(saved) && saved!=='zh-Hant') {
    url.searchParams.set('lang',saved); location.replace(url); return;
  }
  const words = {close:['關閉配置圖','Close map','地図を閉じる','지도 닫기'],full:['全螢幕','Full screen','全画面','전체 화면'],level:['回正','Level','水平','수평'],hint:['把畫面轉回水平','Level the horizon','画面を水平に戻す','화면을 수평으로'],lang:['語言','Language','言語','언어']};
  const say = k => words[k][all.indexOf(now())];
  const $ = id => document.getElementById(id);
  const button = (text,label) => {const b=document.createElement('button');b.type='button';b.innerHTML=text;b.title=label;b.setAttribute('aria-label',label);b.translate=false;return b;};
  function park() {
    const map=$('nav'), over=$('overview'), choices=$('choices'), lift=$('lift'), help=$('help');
    const css=document.createElement('style');
    css.textContent=`#nav .kh-x{display:none}#nav.large .kh-x{display:grid;place-items:center;position:absolute;right:6px;top:6px;width:44px;height:44px;border-radius:50%;background:#0b2f33e6;border:1px solid #dffbff80;color:#fff;font:400 22px/1 system-ui;z-index:2}
    #nav.large small{font-size:14px;min-height:42px;align-items:center;padding-right:50px}#nav.large .legend{font-size:14px;line-height:1.55}
    #kh-full{display:grid;place-items:center;width:44px;min-width:44px;height:44px;padding:0;border-radius:13px;background:rgb(4 37 52/.79);color:#fff;border:1px solid #eeffff57;pointer-events:auto}#kh-full svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7}
    #lift #kh-level{font-size:14px;letter-spacing:0;min-width:44px;width:auto;padding:0 6px}
    #kh-park-lang{display:flex;align-items:center;gap:10px;margin:14px 0 0;font-size:16px}#kh-park-lang select{min-height:44px;font-size:16px;padding:0 12px}`;
    document.head.append(css);
    if (map && over) {
      const x=button('×',say('close')); x.className='kh-x'; map.append(x);
      const open=()=>map.classList.contains('large');
      x.addEventListener('click',e=>{e.stopPropagation();if(open())over.click();});
      x.addEventListener('keydown',e=>e.stopPropagation());
      // Any other control closes the map first, so it never stays on top of the park.
      document.addEventListener('click',e=>{if(e.isTrusted && open() && e.target.closest('header,footer,#choices,#lift') && !e.target.closest('#overview'))over.click();},true);
      window.addEventListener('keydown',e=>{if(e.key==='Escape' && open()){e.stopImmediatePropagation();over.click();}},true);
    }
    if (choices && document.fullscreenEnabled) {
      const f=button('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',say('full')); f.id='kh-full';
      f.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
      choices.append(f);
    }
    if (lift) {
      const l=button(say('level'),say('hint')); l.id='kh-level';
      l.onclick=()=>{const k=window.kunhai;if(k?.ready&&k.eye)k.inspect(k.eye,k.eye.map((v,i)=>v+k.forward[i]*10));};
      lift.append(l);
    }
    if (help) {
      const row=document.createElement('label'), s=document.createElement('select'); row.id='kh-park-lang'; row.translate=false; row.append(say('lang'),s);
      ['繁中','English','日本語','한국어'].forEach((t,i)=>s.add(new Option(t,all[i]))); s.value=now();
      s.onchange=()=>{try{localStorage.setItem(key,s.value);}catch{} const u=new URL(location.href);u.searchParams.set('lang',s.value);u.searchParams.delete('tour');location.assign(u);};
      help.querySelector('nav')?.after(row);
    }
    if (url.searchParams.get('tour')==='1') {
      const started=Date.now(), wait=setInterval(()=>{
        const k=window.kunhai;
        if (k?.error || Date.now()-started>120000) return clearInterval(wait);
        if (!k?.ready) return;
        clearInterval(wait); k.play();
        const u=new URL(location.href);u.searchParams.delete('tour');history.replaceState(history.state,'',u);
      },250);
    }
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',park,{once:true}); else park();
})();
