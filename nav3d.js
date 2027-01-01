/* Moving around in the 3D pages. Arrow keys, WASD after a button press, on-screen move buttons where the
   page has none, and an aerial tour in the park's 飛行 mode. The pages keep their own camera code: everything
   here is sent to them as the W A S D Q E keys they already understand. */
(() => {
  'use strict';
  if (window.khNav3d) return;
  window.khNav3d = true;
  const $ = q => document.querySelector(q), langs = ['zh-Hant','en','ja','ko'];
  const say = (...t) => t[Math.max(0, langs.indexOf(document.documentElement.lang))];
  const send = (type, code) => window.dispatchEvent(new KeyboardEvent(type, {code, key: code.slice(3).toLowerCase(), cancelable: true}));

  /* keys */
  const arrows = {ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'}, down = new Map();
  addEventListener('keydown', e => {
    if (!e.isTrusted || e.ctrlKey || e.metaKey || e.altKey || $('dialog[open]')) return;
    const tag = e.target.tagName;
    if (/^(SELECT|INPUT|TEXTAREA|VIDEO)$/.test(tag)) return;
    const to = arrows[e.code] || (tag === 'BUTTON' && /^Key[WASDQE]$/.test(e.code) ? e.code : '');
    if (!to) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!down.has(e.code)) {down.set(e.code, to); send('keydown', to);}
  }, true);
  const lift = code => {if (down.has(code)) {send('keyup', down.get(code)); down.delete(code);}};
  addEventListener('keyup', e => {if (e.isTrusted) lift(e.code);}, true);
  addEventListener('blur', () => [...down.keys()].forEach(lift));
  // After a menu or the time bar is used, give the keys back to the 3D view.
  document.addEventListener('change', e => {if (/^(SELECT|INPUT)$/.test(e.target.tagName) && !$('dialog[open]')) e.target.blur();});

  /* on-screen move buttons for the two film-like tours, which only had a hidden two-finger gesture */
  const frame = $('#frame'), scene = $('#scene');
  if (frame && scene && !$('#pad') && !$('#stick')) {
    const css = document.createElement('style');
    css.textContent = `#kh-move,#kh-rise{position:absolute;z-index:3;bottom:max(8px,2.5%);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
    #kh-move{left:max(8px,1.5%);width:clamp(84px,13cqw,128px);aspect-ratio:1;border-radius:50%;background:#0c26306b;border:1px solid #e8fffb80;backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);cursor:grab}
    #kh-move i{position:absolute;inset:30%;border-radius:50%;background:#f1fffaeb;box-shadow:0 2px 10px #0006;pointer-events:none}
    #kh-move svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
    #kh-rise{right:max(8px,1.5%);display:grid;gap:6px}
    #kh-rise button{width:46px;min-width:46px;height:46px;min-height:46px;padding:0;border-radius:14px;background:#0c26309e;border:1px solid #e8fffb80;color:#fff;touch-action:none;backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}
    #kh-rise svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block;margin:auto;pointer-events:none}
    #kh-rise button.on,#kh-move.on{background:#2a6b67c9}#frame{container-type:inline-size}#kh-move[hidden],#kh-rise[hidden]{display:none}
    #archiveMark{left:50%!important;transform:translateX(-50%);max-width:calc(100% - 220px)}`;
    document.head.append(css);
    const pad = document.createElement('div'), rise = document.createElement('div');
    pad.id = 'kh-move'; rise.id = 'kh-rise'; pad.setAttribute('role', 'group'); pad.translate = rise.translate = false;
    pad.innerHTML = '<svg viewBox="0 0 100 100"><path d="m43 14 7-7 7 7M43 86l7 7 7-7M14 43l-7 7 7 7M86 43l7 7-7 7"/></svg><i></i>';
    rise.innerHTML = '<button type="button" data-k="KeyE"><svg viewBox="0 0 24 24"><path d="M12 20V5m-6 6 6-6 6 6"/></svg></button><button type="button" data-k="KeyQ"><svg viewBox="0 0 24 24"><path d="M12 4v15m-6-6 6 6 6-6"/></svg></button>';
    frame.append(pad, rise);
    const held = new Set(), knob = pad.lastElementChild;
    const hold = want => {
      for (const k of [...held]) if (!want.includes(k)) {held.delete(k); send('keyup', k);}
      for (const k of want) if (!held.has(k)) {held.add(k); send('keydown', k);}
    };
    const steer = e => {
      const r = pad.getBoundingClientRect(), n = r.width * .36, x = (e.clientX - r.left - r.width / 2) / n, y = (e.clientY - r.top - r.height / 2) / n, t = Math.max(1, Math.hypot(x, y));
      knob.style.transform = `translate(${x / t * n * .8}px,${y / t * n * .8}px)`;
      const want = [];
      if (Math.hypot(x, y) > .28) {
        if (y / t < -.38) want.push('KeyW'); if (y / t > .38) want.push('KeyS');
        if (x / t < -.38) want.push('KeyA'); if (x / t > .38) want.push('KeyD');
      }
      hold(want);
    };
    const rest = () => {hold([]); knob.style.transform = ''; pad.classList.remove('on');};
    pad.addEventListener('pointerdown', e => {e.preventDefault(); e.stopPropagation(); pad.setPointerCapture(e.pointerId); pad.classList.add('on'); steer(e);});
    pad.addEventListener('pointermove', e => {if (pad.hasPointerCapture(e.pointerId)) steer(e);});
    for (const t of ['pointerup','pointercancel','lostpointercapture']) pad.addEventListener(t, rest);
    for (const b of rise.children) {
      b.addEventListener('pointerdown', e => {e.preventDefault(); e.stopPropagation(); b.setPointerCapture(e.pointerId); b.classList.add('on'); send('keydown', b.dataset.k);});
      for (const t of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(t, () => {if (b.classList.contains('on')) {b.classList.remove('on'); send('keyup', b.dataset.k);}});
      // Keyboard and assistive taps: a short step.
      b.addEventListener('click', e => {if (!e.detail) {send('keydown', b.dataset.k); setTimeout(send, 300, 'keyup', b.dataset.k);}});
    }
    addEventListener('blur', rest);
    for (const el of [pad, rise]) el.addEventListener('contextmenu', e => e.preventDefault());
    const help = $('#help'), tip = document.createElement('span'); tip.translate = false; help?.prepend(tip);
    const name = () => {
      pad.setAttribute('aria-label', say('移動：前後左右','Move','移動','이동'));
      rise.children[0].setAttribute('aria-label', say('上升','Rise','上昇','위로')); rise.children[1].setAttribute('aria-label', say('下降','Descend','下降','아래로'));
      tip.textContent = say('畫面左下搖桿或鍵盤方向鍵：前後左右。右下按鈕：上升、下降。','Lower-left stick or arrow keys move you. Lower-right buttons go up and down.','左下のスティックか矢印キーで前後左右、右下のボタンで上昇・下降します。','왼쪽 아래 스틱이나 방향키로 이동하고, 오른쪽 아래 버튼으로 오르내립니다.');
    };
    name(); new MutationObserver(name).observe(document.documentElement, {attributeFilter: ['lang']});
    // Stay out of the way until the 3D is running (the 18-stop page opens on a still picture).
    const cover = $('#currentCover'), seen = () => {const off = !window.kunhai?.ready || !!(cover && !cover.hidden); pad.hidden = rise.hidden = off;};
    seen(); const wait = setInterval(() => {seen(); if (window.kunhai?.error) clearInterval(wait);}, 300);
  }

  /* park: 巡遊 pressed while flying now flies the whole site instead of dropping back to walking */
  const tour = $('#tour'), zones = $('#zones');
  const aerial = () => {
    // place, camera, what it looks at (site metres; height z), speed in m/s. camera.js turns the list into one even curve.
    // Low over the lawn to the restaurant, along the cars, over the trees, round the climbing wall, down over the pond to the torii, up to the whole site.
    const flight = khCam.fly([
      ['A',[-12,6,44],[66,80,4],12.2], ['A',[44,26,19],[86,82,7],14.9], ['A',[108,32,14],[92,80,8],10.8], ['A',[152,58,20],[112,84,8],13.5], ['A',[152,110,25],[98,104,3],14.9],
      ['E',[106,140,18],[62,112,1],12.2], ['E',[52,142,18],[16,114,2],13.5], ['H',[-10,122,21],[-48,97,2],14.9], ['H',[-54,122,20],[-54,94,2],10.8], ['H',[-96,100,22],[-46,62,1],16.2],
      ['I',[-124,36,23],[-88,4,2],16.2], ['I',[-120,-14,21],[-82,0,3],12.2], ['B',[-96,-58,25],[-58,-22,8],14.9], ['B',[-40,-64,21],[-54,-20,8],10.8], ['C',[2,-86,17],[18,-48,2],12.2],
      ['J',[60,-70,19],[44,-18,2],16.2], ['J',[88,-12,17],[46,10,2],13.5], ['J',[46,40,15],[6,44,2],14.9], ['D',[14,10,14],[-8,42,2],10.8], ['D',[-26,0,10.5],[-16,50,3],10.8],
      ['G',[-36,38,6.5],[-8,72,5],8.8], ['G',[-32,66,8],[6,76,6],9.5], ['G',[-52,96,30],[36,74,4],14.9], ['S',[-112,48,78],[14,50,0],21.6], ['S',[-122,-62,112],[12,34,0],18.9]]);
    const gap = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
    const total = flight.total;
    let on = false, at = 0, raf = 0, before = 0, ease = 0, slow = 3, coast = 0, from;
    const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
    const label = text => {tour.textContent = text; tour.setAttribute('aria-pressed', String(on));};
    const halt = again => {
      if (!on) return;
      on = false; if (!again) {cancelAnimationFrame(raf); coast = 0;} if (at >= total) at = 0;
      label(again ? say('繼續','Resume','再開','계속') : say('巡遊','Tour','巡回','둘러보기'));
    };
    const still = () => {coast = 0; cancelAnimationFrame(raf);};   // a hand on the controls stops the glide at once
    const step = now => {
      const k = window.kunhai; if (!k?.ready) return halt();
      const dt = Math.min(.07, (now - before) / 1000); before = now;
      // the speed itself is eased, both when the tour starts and when it is paused
      coast = on ? Math.min(1, coast + dt * .55) : Math.max(0, coast - dt * 1.7);
      if (on || coast > 0) at = Math.min(total, at + dt * coast * coast * (3 - 2 * coast));
      ease = Math.min(1, ease + dt / slow * (on ? 1 : coast * coast));
      const u = khCam.ease(ease), q = flight.at(at);
      k.inspect(mix(from[0], q.eye, u), mix(from[1], q.aim, u), q.roll * u);
      const name = q.stop === 'S' ? say('全區總覽','Site overview','全体図','전체 배치도') : [...zones.options].find(o => o.value === q.stop)?.text.replace(/^\S+\s+/, '');
      if (q.stop !== 'S') zones.value = q.stop; $('#title').textContent = name || ''; $('#kind').textContent = (q.stop === 'S' ? 'A–J' : q.stop) + '  /  ' + say('空中巡遊','Aerial tour','空から巡る','공중 투어');
      $('#note').textContent = Math.round(at / total * 100) + '%';
      if (on) label(say('暫停','Pause','一時停止','일시 정지'));
      if (on && at >= total) {halt(); return;}
      if (on || coast > 0) raf = requestAnimationFrame(step); else label(say('繼續','Resume','再開','계속'));
    };
    const go = () => {
      const k = window.kunhai, q = flight.at(at), aim = q.aim, v = aim.map((x, i) => x - q.eye[i]), l = Math.hypot(...v);
      from = [[...k.eye], k.eye.map((x, i) => x + k.forward[i] * l)];
      const away = gap(from[0], q.eye), turn = Math.acos(Math.max(-1, Math.min(1, v.reduce((n, x, i) => n + x / l * k.forward[i], 0))));
      if (away > 90) {khCam.dissolve($('#scene'), 1100); from = [q.eye, aim];}   // from far away: a soft cut instead of a rush across the site
      slow = away > 90 ? .1 : Math.max(2.2, Math.min(7, Math.max(away / 14, turn / .42)));
      on = true; ease = 0; coast = 0; cancelAnimationFrame(raf); before = performance.now(); raf = requestAnimationFrame(step);
    };
    document.addEventListener('click', e => {
      const k = window.kunhai, b = e.target.closest?.('button,#nav');
      if (b === tour && k?.ready && (on || (k.mode === 'fly' && !k.playing))) {e.preventDefault(); e.stopImmediatePropagation(); on ? halt(true) : go(); return;}
      if (b && (on || coast > 0) && !['sun','layers','kh-full'].includes(b.id)) {halt(true); still();}
      if (b && ['walk','reset'].includes(b.id)) at = 0;
    }, true);
    for (const t of ['pointerdown','wheel']) document.addEventListener(t, e => {if ((on || coast > 0) && e.target.closest?.('#scene,#pad,#lift')) {halt(true); still();}}, true);
    addEventListener('keydown', e => {if ((on || coast > 0) && /^(Arrow\w+|Key[WASDQEZX]|Escape)$/.test(e.code)) {halt(true); still();}}, true);
    zones.addEventListener('change', () => {halt(); still(); at = 0;}, true);
    document.addEventListener('visibilitychange', () => {if (document.hidden) halt(true);});
    window.khAir = {get on() {return on;}, get at() {return at;}, set at(t) {at = Math.max(0, Math.min(total, t));}, total, flight};
  };
  if (tour && zones && $('#pad') && $('#lift')) {
    if (window.khCam) aerial(); else document.head.append(Object.assign(document.createElement('script'), {src: '/camera.js', onload: aerial}));
  }
})();
