/* Shows a page from stage.html beside this address: loads it, puts read.js (type sizes, big screens) and nav.js (back, home, forward, directory) first in its head, lets
   scene.js change the 3D where the small page asks for it, adds the <template id="patch">, and keeps the address. See HANDOFF.md. */
(async () => {
  'use strict';
  const me = document.currentScript, file = me.dataset.page || 'stage.html', size = +me.dataset.size || 0, patch = document.getElementById('patch')?.innerHTML || '';
  const bar = document.querySelector('progress'), get = async u => {const r = await fetch(u); if (!r.ok) throw Error(r.status); return r;};
  try {
    const first = Promise.all(['/read.js', '/nav.js'].map(u => get(u).then(r => r.text()))), r = await get(file), rd = r.body.getReader(), parts = []; let n = 0;
    for (;;) {const {done, value} = await rd.read(); if (done) break; parts.push(value); n += value.length; if (bar && size) bar.value = n / size;}
    let html = new TextDecoder().decode(await new Blob(parts).arrayBuffer());
    const read = await first, edit = window.khEdit;
    if (edit) html = edit(html, location.pathname);
    if (!/^\s*<!doctype/i.test(html)) throw Error('page');
    const i = html.lastIndexOf('</body>'), z = i < 0 ? html.length : i, code = read.map(c => '<script>' + c + '</' + 'script>').join('');
    html = html.slice(0, z) + patch + html.slice(z);
    html = /<head[\s>]/i.test(html.slice(0, 2000)) ? html.replace(/<head[^>]*>/i, m => m + code) : html.replace(/<title/i, m => code + m);
    document.open(); document.write(html); document.close();
  } catch (e) {location.replace(file + location.search + location.hash);}
})();
