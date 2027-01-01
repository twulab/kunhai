/* Home page entrances. Two flat bars lie under the whale; a tap opens one list, and it fades and folds by itself when nothing moves. */
(() => {
'use strict';
const REST = 8000, OVER = 16000, FADE = 1500;      // rest: nothing moves. over: the mouse lies still on the list, so someone may be reading.
const $ = s => document.querySelector(s), deck = $('.deck'), sea = $('#opening'), bars = [...deck.querySelectorAll('.fold')], lists = bars.map(b => document.getElementById(b.getAttribute('aria-controls')));
const calm = matchMedia('(prefers-reduced-motion:reduce)'), mouse = matchMedia('(hover:hover)');
let open = -1, timer, fade, keys = false;
function set(i) {
  clearTimeout(timer); clearTimeout(fade); deck.classList.remove('fading'); open = i;
  bars.forEach((b, n) => {b.setAttribute('aria-expanded', n === i); lists[n].classList.toggle('open', n === i);});
  sea.classList.toggle('picking', i >= 0); wake();
}
function wake() {
  if (open < 0) return;
  clearTimeout(timer); clearTimeout(fade); deck.classList.remove('fading');
  timer = setTimeout(rest, mouse.matches && lists[open].matches(':hover') ? OVER : REST);
}
function rest() {
  if (keys && deck.contains(document.activeElement)) return wake();      // keyboard and screen-reader users keep the list while they are in it
  if (calm.matches) return set(-1);
  deck.classList.add('fading'); fade = setTimeout(set, FADE, -1);
}
bars.forEach((b, i) => b.addEventListener('click', e => {keys = e.detail === 0; set(open === i ? -1 : i);}));
for (const t of ['pointermove', 'pointerdown', 'touchmove', 'wheel', 'scroll']) addEventListener(t, wake, {passive: true, capture: true});
addEventListener('keydown', e => {
  keys = true;
  if (e.key === 'Escape' && open >= 0 && !$('dialog[open]')) {const b = bars[open]; set(-1); b.focus();} else wake();
}, true);
document.addEventListener('pointerdown', e => {keys = false; if (open >= 0 && !deck.contains(e.target)) set(-1);});
$('#guideEntry').addEventListener('click', () => set(-1));
addEventListener('pagehide', () => set(-1));
})();
