/* Shows a page from stage.html beside this address: loads it, puts read.js (type sizes, big screens) first in its head, lets
   scene.js change the 3D where the small page asks for it and arc.js put the curved roof where a page still has the gable, adds the <template id="patch">, and keeps the address. See HANDOFF.md. */
(async () => {
  'use strict';
  const me = document.currentScript, file = me.dataset.page || 'stage.html', size = +me.dataset.size || 0, patch = document.getElementById('patch')?.innerHTML || '';
  const roof = /^\/(control|directory|tour|review(\/(restaurant-model|spatial-review))?)\/(index\.html)?$/.test(location.pathname);
  const bar = document.querySelector('progress'), get = async u => {const r = await fetch(u); if (!r.ok) throw Error(r.status); return r;};
  try {
    const first = get('/read.js').then(r => r.text()), arc = roof && new Promise((ok, no) => {const s = document.createElement('script'); s.src = '/arc.js'; s.onload = ok; s.onerror = no; document.head.append(s);}), r = await get(file), rd = r.body.getReader(), parts = []; let n = 0;
    for (;;) {const {done, value} = await rd.read(); if (done) break; parts.push(value); n += value.length; if (bar && size) bar.value = n / size;}
    let html = new TextDecoder().decode(await new Blob(parts).arrayBuffer());
    const read = await first; await arc; const edit = window.khEdit;
    if (edit) html = edit(html, location.pathname);
    if (!/^\s*<!doctype/i.test(html)) throw Error('page');
    const i = html.lastIndexOf('</body>'), z = i < 0 ? html.length : i, code = '<script>' + read + '</' + 'script>';
    html = html.slice(0, z) + patch + html.slice(z);
    html = /<head[\s>]/i.test(html.slice(0, 2000)) ? html.replace(/<head[^>]*>/i, m => m + code) : html.replace(/<title/i, m => code + m);
    document.open(); document.write(html); document.close();
  } catch (e) {location.replace(file + location.search + location.hash);}
})();
