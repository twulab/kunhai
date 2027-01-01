/* KUNHAI | Optional D study. Load with defer on /park/ and /worlds/ad/. */
(() => {
  'use strict';
  const root = document.documentElement;
  const name = 'ecoDoor';
  if (document.getElementById(name)) return;

  const park = /^\/park\/(?:index\.html)?$/.test(location.pathname);
  const door = park && document.querySelector('#help .links #zoneDoor');
  const zones = park && document.querySelector('select#zones');
  const heading = !park && /^\/worlds\/ad\/(?:index\.html)?$/.test(location.pathname)
    && new URLSearchParams(location.search).get('zone')?.toUpperCase() === 'D'
    && document.getElementById('heading');
  if (!heading && !(door && zones)) return;

  const labels = new Map([
    ['zh-Hant', '生態教育屋・螺旋樁'],
    ['en', 'Ecology Center · Helical piles'],
    ['ja', '生態学習館・スクリュー杭'],
    ['ko', '생태 교육관 · 스크루 말뚝']
  ]);
  const link = document.createElement('a');
  link.id = name;
  link.translate = false;
  link.style.cssText = 'background:#ffe1ab;color:#133733;overflow-wrap:anywhere;text-align:center';
  if (heading) {
    // Participate in the host heading's own layout and hotspot exclusion area.
    Object.assign(link.style, {
      pointerEvents:'auto', display:'flex', width:'max-content', maxWidth:'64vw',
      minHeight:'44px', padding:'5px 13px', borderRadius:'10px', marginTop:'7px',
      font:'650 14px/1.25 system-ui', textShadow:'none', gap:'8px'
    });
    heading.append(link);
  }
  function sync() {
    // Only expose the secondary choice beside an active D link.
    if (park && (door.hidden || zones.value !== 'D' ||
                 new URL(door.href).searchParams.get('zone') !== 'D')) {
      link.remove();
      return;
    }
    const lang = labels.has(root.lang) ? root.lang : 'zh-Hant';
    link.lang = lang;
    link.textContent = labels.get(lang);
    link.href = '/worlds/eco/?lang=' + lang + '&view=0';
    if (heading) {
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';
      link.append(arrow);
    } else if (door.nextElementSibling !== link) {
      door.after(link);
    }
  }

  const changes = new MutationObserver(sync);
  changes.observe(root, {attributes:true, attributeFilter:['lang']});
  if (park) {
    changes.observe(door, {attributes:true, attributeFilter:['href','hidden']});
    zones.addEventListener('change', sync);
  }
  addEventListener('pageshow', sync);
  sync();
})();
