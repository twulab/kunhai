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
  if (tour && zones && $('#pad') && $('#lift')) {
    // zone, camera, what it looks at (site metres; height z)
    const path = [
      ['A',[-12,34,38],[62,84,5]],['A',[150,18,40],[86,84,6]],['E',[66,166,36],[20,110,1]],['G',[-28,108,24],[10,72,3]],['H',[-96,116,28],[-54,97,2]],
      ['I',[-132,-4,30],[-84,2,2]],['B',[-78,-76,30],[-50,-20,3]],['C',[2,-98,28],[20,-46,2]],['J',[80,-34,30],[44,10,2]],['D',[40,18,20],[-4,38,2]],['D',[42,-150,140],[20,40,0]]];
    const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), secs = [0];
    for (let i = 1; i < path.length; i++) secs.push(secs[i - 1] + Math.max(5, gap(path[i][1], path[i - 1][1]) / 17));
    const total = secs.at(-1);
    const curve = (n, t) => {
      let i = 1; while (i < secs.length - 1 && secs[i] < t) i++;
      const u = (t - secs[i - 1]) / (secs[i] - secs[i - 1]), p = k => path[Math.max(0, Math.min(path.length - 1, k))][n], [a, b, c, d] = [p(i - 2), p(i - 1), p(i), p(i + 1)];
      return b.map((v, k) => .5 * (2 * v + (c[k] - a[k]) * u + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * u * u + (3 * v - a[k] - 3 * c[k] + d[k]) * u * u * u));
    };
    let on = false, at = 0, raf = 0, before = 0, ease = 0, slow = 3, from;
    const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
    const label = text => {tour.textContent = text; tour.setAttribute('aria-pressed', String(on));};
    const halt = again => {
      if (!on) return;
      on = false; cancelAnimationFrame(raf); if (at >= total) at = 0;
      label(again ? say('繼續','Resume','再開','계속') : say('巡遊','Tour','巡回','둘러보기'));
    };
    const step = now => {
      const k = window.kunhai; if (!on || !k?.ready) return halt();
      const dt = Math.min(.07, (now - before) / 1000); before = now; ease = Math.min(1, ease + dt / slow);
      if (ease > .35) at = Math.min(total, at + dt);
      const u = ease * ease * (3 - 2 * ease);
      k.inspect(mix(from[0], curve(1, at), u), mix(from[1], curve(2, at), u));
      let z = 0; while (z < path.length - 1 && at > (secs[z] + secs[z + 1]) / 2) z++;
      const name = [...zones.options].find(o => o.value === path[z][0])?.text.replace(/^\S+\s+/, '');
      zones.value = path[z][0]; $('#title').textContent = name || ''; $('#kind').textContent = path[z][0] + '  /  ' + say('空中巡遊','Aerial tour','空から巡る','공중 투어');
      $('#note').textContent = Math.round(at / total * 100) + '%';
      label(say('暫停','Pause','一時停止','일시 정지'));
      if (at >= total) {halt(); return;}
      raf = requestAnimationFrame(step);
    };
    const go = () => {
      const k = window.kunhai; from = [[...k.eye], k.eye.map((v, i) => v + k.forward[i] * 60)];
      const to = curve(1, at), aim = curve(2, at), v = aim.map((x, i) => x - to[i]), l = Math.hypot(...v), turn = Math.acos(Math.max(-1, Math.min(1, v.reduce((n, x, i) => n + x / l * k.forward[i], 0))));
      slow = Math.max(2.4, Math.min(8, Math.max(gap(from[0], to) / 26, turn / .5)));
      on = true; ease = 0; before = performance.now(); raf = requestAnimationFrame(step);
    };
    document.addEventListener('click', e => {
      const k = window.kunhai, b = e.target.closest?.('button,#nav');
      if (b === tour && k?.ready && (on || (k.mode === 'fly' && !k.playing))) {e.preventDefault(); e.stopImmediatePropagation(); on ? halt(true) : go(); return;}
      if (b && on && !['sun','layers','kh-full'].includes(b.id)) halt(true);
      if (b && ['walk','reset'].includes(b.id)) at = 0;
    }, true);
    for (const t of ['pointerdown','wheel']) document.addEventListener(t, e => {if (on && e.target.closest?.('#scene,#pad,#lift')) halt(true);}, true);
    addEventListener('keydown', e => {if (on && /^(Key[WASDQEZX]|Escape)$/.test(e.code)) halt(true);}, true);
    zones.addEventListener('change', () => {halt(); at = 0;}, true);
    document.addEventListener('visibilitychange', () => {if (document.hidden) halt(true);});
    window.khAir = {get on() {return on;}, get at() {return at;}, total, path, curve};
  }
})();
