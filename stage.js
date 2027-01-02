/* Shows a page from stage.html beside this address: loads it, puts the shared files first in its head, adds the <template id="patch">, and keeps the address. See HANDOFF.md.
   Shared files: read.js (type sizes, big screens), nav.js (back, home, forward, name, language, directory), mark.js (labels on earlier pictures), words.js (old words about the whale).
   Before the page is shown, scene.js changes the 3D where the small page asks for it, arc.js puts the curved roof where a page still has the gable, whale.js the new tail, torii and notes. */
(async () => {
  'use strict';
  const me = document.currentScript, file = me.dataset.page || 'stage.html', size = +me.dataset.size || 0, patch = document.getElementById('patch')?.innerHTML || '', at = location.pathname.replace(/index\.html$/, '');
  const roof = /^\/(control|directory|tour|review(\/(restaurant-model|spatial-review))?)\/$/.test(at), whale = /^\/(park|park\/lake\/site|tour|voyage\/flight|worlds\/ad)\/$/.test(at);
  const bar = document.querySelector('progress'), get = async u => {const r = await fetch(u); if (!r.ok) throw Error(r.status); return r;};
  const load = u => new Promise((ok, no) => {const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s);});
  try {
    const first = Promise.all(['/read.js', '/nav.js', '/mark.js', '/words.js'].map(u => get(u).then(r => r.text()))), more = (async () => {if (roof) await load('/arc.js'); if (whale) await load('/whale.js');})(), r = await get(file), rd = r.body.getReader(), parts = []; let n = 0;
    for (;;) {const {done, value} = await rd.read(); if (done) break; parts.push(value); n += value.length; if (bar && size) bar.value = n / size;}
    let html = new TextDecoder().decode(await new Blob(parts).arrayBuffer());
    const code = await first; await more; const edit = window.khEdit;
    if (edit) html = edit(html, location.pathname);
    const s = document.createElement('script'); s.textContent = code[3]; document.head.append(s); if (window.khWords) html = window.khWords(html);
    if (!/^\s*<!doctype/i.test(html)) throw Error('page');
    const i = html.lastIndexOf('</body>'), z = i < 0 ? html.length : i, heads = code.map(c => '<script>' + c + '</' + 'script>').join('');
    html = html.slice(0, z) + patch + html.slice(z);
    html = /<head[\s>]/i.test(html.slice(0, 2000)) ? html.replace(/<head[^>]*>/i, m => m + heads) : html.replace(/<title/i, m => heads + m);
    document.open(); document.write(html); document.close();
  } catch (e) {location.replace(file + location.search + location.hash);}
})();
