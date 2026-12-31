/* KUNHAI · optional J study link in the park guide. No scene changes. */
(() => {
  'use strict';
  const door = document.getElementById('zoneDoor');
  const zones = document.getElementById('zones');
  if (!door || !zones || document.getElementById('washDoor')) return;
  const labels = new Map([
    ['zh-Hant', '盥洗空間提案'],
    ['en', 'Washroom concept'],
    ['ja', '洗面・シャワー案'],
    ['ko', '세면·샤워 공간 제안']
  ]);
  const link = document.createElement('a');
  link.id = 'washDoor';
  link.hidden = true;
  link.style.background = 'var(--cream, #f4dcac)';
  link.style.color = 'var(--green, #102d29)';
  link.style.overflowWrap = 'anywhere';
  door.after(link);
  const safeLink=document.createElement('a');
  safeLink.id='washBackup';
  const fallback=document.getElementById('studyReturn');
  if(fallback)fallback.after(safeLink);
  

  function sync() {
    // The park populates #zones asynchronously. Its current selection takes
    // priority over the entry hash, including after a tour or map jump.
    const zone = zones.value || new URLSearchParams(location.hash.slice(1)).get('zone');
    const requested = document.documentElement.lang || new URLSearchParams(location.search).get('lang');
    const lang = labels.has(requested) ? requested : 'zh-Hant';
    link.textContent = labels.get(lang);
    link.href = '/worlds/wash/?lang=' + lang + '&view=0';
    link.hidden = zone !== 'J';
    safeLink.href=link.href;
    safeLink.textContent='J · '+labels.get(lang);
  }

  // Programmatic map, tour and reset updates rewrite the original link
  // without firing a select change. Reuse that signal, never poll WebGL.
  const updates = new MutationObserver(sync);
  updates.observe(door, {attributes: true, attributeFilter: ['href']});
  updates.observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  zones.addEventListener('change', sync);
  window.addEventListener('pageshow', sync);
  sync();
})();
