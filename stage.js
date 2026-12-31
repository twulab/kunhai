/* Loads a large 3D page (stage.html beside this address), adds the small patch from <template id="patch">,
   and shows it at the same address. The large file stays untouched; see HANDOFF.md. */
(async () => {
  'use strict';
  const me = document.currentScript, file = me.dataset.page, size = +me.dataset.size, patch = document.getElementById('patch').innerHTML;
  const bar = document.querySelector('progress');
  try {
    const r = await fetch(file); if (!r.ok || !r.body) throw Error(r.status);
    const rd = r.body.getReader(), parts = []; let n = 0;
    for (;;) {const {done, value} = await rd.read(); if (done) break; parts.push(value); n += value.length; if (bar) bar.value = n / size;}
    const html = new TextDecoder().decode(await new Blob(parts).arrayBuffer()), i = html.lastIndexOf('</body>');
    if (i < 0) throw Error('page');
    document.open(); document.write(html.slice(0, i) + patch + html.slice(i)); document.close();
  } catch (e) {location.replace(file + location.search + location.hash);}
})();
