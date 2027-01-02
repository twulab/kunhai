/* KUNHAI: one restaurant, one roof.
   Three early pages still carry the first model of restaurant A, with a pointed gable: /control/, /review/restaurant-model/ and
   /tour/. Their own files are too big to replace, so when such a page opens this swaps its roof, frame and glass for the curved
   shell of /meeting/v3/base.glb, the same one the other pages show, and moves the words and pictures of the gable to the curved
   version. Loaded before stage.js by the pages in WORDS below. See RULES.md and HANDOFF.md. */
(() => {
  'use strict';
  const core = () => {
    if (window.khArc) return;
    let wait;
    /* the shell in metres, y up: {name: {P, N, I}} */
    const load = () => wait = wait || fetch('/meeting/v3/base.glb').then(r => {if (!r.ok) throw Error('Roof ' + r.status); return r.arrayBuffer();}).then(buf => {
      const n = new DataView(buf).getUint32(12, true), g = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, n))), out = {};
      const read = k => {
        const a = g.accessors[k], v = g.bufferViews[a.bufferView], C = {5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array}[a.componentType], at = 28 + n + (v.byteOffset || 0) + (a.byteOffset || 0);
        return new C(buf.slice(at, at + a.count * ({SCALAR: 1, VEC2: 2, VEC3: 3}[a.type]) * C.BYTES_PER_ELEMENT));
      };
      for (const node of g.nodes) {
        const p = g.meshes[node.mesh].primitives[0], t = node.translation || [0, 0, 0];
        out[node.name.slice(5)] = {P: read(p.attributes.POSITION).map((v, i) => v + t[i % 3]), N: read(p.attributes.NORMAL), I: read(p.indices)};
      }
      return out;
    });

    /* the 1:200 table model: layers 4, 5 and 6 and the ridge tube. Its materials stay, 23 is the carrier glass the page looks for */
    const table = async g => {
      const s = await load(), put = (data, type) => g.accessors.push({data, type, count: data.length / (type === 'VEC3' ? 3 : 1), componentType: data instanceof Float32Array ? 5126 : data instanceof Uint16Array ? 5123 : 5125}) - 1, made = {};
      const part = (name, material, index) => {
        if (!made[name]) {
          const P = s[name].P.map((v, i) => v / 200 + [-.058, .01, -.025][i % 3]), at = put(P, 'VEC3'), min = [9, 9, 9], max = [-9, -9, -9];
          for (let i = 0; i < P.length; i++) {const k = i % 3; if (P[i] < min[k]) min[k] = P[i]; if (P[i] > max[k]) max[k] = P[i];}
          Object.assign(g.accessors[at], {min, max});
          made[name] = {POSITION: at, NORMAL: put(s[name].N, 'VEC3')};
        }
        return {attributes: made[name], indices: put(index || s[name].I, 'SCALAR'), material};
      };
      const mesh = (i, name, parts) => {g.nodes[i].name = name; g.meshes[g.nodes[i].mesh].primitives = parts;};
      const cells = s['PV-001'].I, shades = [19, 20, 21, 22], sorted = [[], [], [], []];
      for (let k = 0; k < cells.length; k += 6) sorted[[1, 0, 1, 2, 1, 3][(k / 6 * 7 + (k / 48 | 0) * 5) % 6]].push(...cells.subarray(k, k + 6));
      const portal = g.meshes[g.nodes[3].mesh].primitives.filter(p => [4, 10, 11, 13].includes(p.material));
      mesh(3, '04_Arc_Glazing', [part('GLS-001', 17), part('GLS-002', 16), ...portal]);
      mesh(4, '05_White_Branches', [...['STR-001', 'STR-003/F06', 'STR-003/OTHERS', 'SEC-001'].map(n => part(n, 14)), part('STR-002', 3), part('STR-004', 0), part('SEC-002', 16)]);
      mesh(5, '06_Curved_PV', [...sorted.map((a, i) => part('PV-001', shades[i], new cells.constructor(a))), part('PV-002', 23), part('PV-003', 16), part('PV-004', 14)]);
      mesh(7, '05a_Ridge_CHS_Option', [part('TUB-001', 33)]);
    };

    /* the 18-stop tour: triangles of 3 x 16 bytes, x y z (z up, metres) and a colour */
    const raw = text => Uint8Array.fromBase64 ? Uint8Array.fromBase64(text) : Uint8Array.from(atob(text), c => c.charCodeAt(0));
    const text = a => {if (a.toBase64) return a.toBase64(); const out = []; for (let i = 0; i < a.length; i += 24576) out.push(btoa(String.fromCharCode(...a.subarray(i, i + 24576)))); return out.join('');};
    const join = list => {const out = new Uint8Array(list.reduce((n, a) => n + a.length, 0)); let at = 0; for (const a of list) {out.set(a, at); at += a.length;} return out;};
    const site = async groups => {
      const s = await load(), of = kind => groups.find(g => g.kind === kind && !g.instances);
      const old = {}, size = {steel: 64344, wall: 15272, glass: 1848, pv: 5632, fin: 9241};
      for (const k in size) {old[k] = raw(of(k).data); if (old[k].length !== size[k] * 48) return;}   // another model than the gable: leave it
      const tris = (names, colour) => join(names.map(name => {
        const {P, I} = s[name], f = new Float32Array(I.length * 4), b = new Uint8Array(f.buffer);
        for (let i = 0; i < I.length; i++) {const k = I[i] * 3, j = i * 4; f[j] = P[k] + 70.5; f[j + 1] = 84 - P[k + 2]; f[j + 2] = P[k + 1] + 1; b.set(colour, j * 4 + 12);}
        return b;
      }));
      const cut = (k, a, b) => old[k].slice(a * 48, b * 48);
      /* the tail stands on its own past the east end now */
      const T = [[.92564, .25338, -.28105, 98.7604], [-.28585, .95488, -.08059, 5.24153], [.24795, .15493, .9563, -15.64016]], move = a => {
        const f = new Float32Array(a.buffer, a.byteOffset, a.length / 4);
        for (let i = 0; i < f.length; i += 4) {const [x, y, z] = [f[i], f[i + 1], f[i + 2]]; for (let r = 0; r < 3; r++) f[i + r] = T[r][0] * x + T[r][1] * y + T[r][2] * z + T[r][3];}
        return a;
      };
      const ivory = [250, 249, 243, 255], metal = [182, 182, 173, 255];
      of('fin').data = text(move(old.fin));
      of('wall').data = text(cut('wall', 0, 14704));
      of('steel').data = text(join([move(cut('steel', 0, 2392)), cut('steel', 5304, 7916), tris(['STR-001', 'STR-002', 'STR-003/F06', 'STR-003/OTHERS', 'SEC-001', 'SEC-002', 'PV-003', 'PV-004', 'GLS-002'], ivory), tris(['STR-004', 'TUB-001'], metal)]));
      of('glass').data = text(join([cut('glass', 200, 440), tris(['GLS-001'], [82, 133, 146, 255]), tris(['PV-002'], [188, 217, 229, 255])]));
      of('pv').data = text(tris(['PV-001'], [97, 126, 155, 255]));
      for (const g of groups) if (g.kind === 'tree' && g.instances) {   // no tree where the tail stands
        const a = raw(g.instances), d = new DataView(a.buffer, a.byteOffset), keep = [];
        for (let i = 0; i < a.length; i += 20) {const x = d.getFloat32(i, true), y = d.getFloat32(i + 4, true); if (!(x > 126 && x < 137 && y > 72 && y < 91)) keep.push(a.slice(i, i + 20));}
        if (keep.length * 20 < a.length) g.instances = text(join(keep));
      }
    };
    window.khArc = {load, table, site};
  };

  /* [from, to] for each page. Words come with their four languages, so the page's own dictionary still finds them. */
  const nine = (a, b) => a.map((from, i) => [from, b[i]]);
  const MODEL = [
    ['雙坡光電屋面', '圓弧光電屋面'], ['切妻の太陽光発電屋根', 'アーチの太陽光発電屋根'], ['박공지붕 태양광', '아치 지붕 태양광'], ['Solar roof|', 'Curved solar roof|'],
    ['白色分枝拱架承接雙坡造型。', '白色分枝拱架承接圓弧屋面。'],
    ['const nodes=g.nodes.slice(0,6)', 'await window.khArc.table(g);\nconst nodes=g.nodes.slice(0,6)'],
    ['function read(k){\n', 'function read(k){\n if(g.accessors[k].data)return g.accessors[k].data;\n']];
  const INSIDE = [
    ['<a class="kh-archive-link" href="/review/issues/v2-002/owner.jpg"><kh-edition role="note" translate="no"></kh-edition><img src="/review/issues/v2-002/owner.jpg" width="2688" height="1512"', '<a class="kh-archive-link" href="/worlds/ad/?zone=A"><img src="/worlds/ad/A-inside.webp" width="1920" height="1080"'],
    ['白色拱架、屋面光電板與兩側落地玻璃"', '圓弧屋頂下的餐廳室內"'], ['放大參考圖', '走進餐廳 3D'],
    ['["早期室內參考。現行', '["走進餐廳 3D", "Walk into the restaurant · 3D", "レストランの中へ · 3D", "레스토랑 안으로 · 3D"], ["早期室內參考。現行'],
    ...nine(['早期室內參考。現行方案採連續圓弧屋面，拱架與光電配置待核。', 'Earlier interior reference. The current roof is a continuous arc. Framing and PV layout are pending.', '初期の内観参考図。現案は連続したアーチ屋根で、架構と太陽光パネルの配置は未確定です。', '초기 실내 참고 이미지입니다. 현안은 연속 아치형 지붕이며 골조와 태양광 배치는 미정입니다.'],
      ['圓弧屋頂下的餐廳室內。拱架與光電配置待核。', 'The restaurant under its curved roof. Framing and PV layout are pending.', 'アーチ屋根の下のレストラン内観。架構と太陽光パネルの配置は未確定です。', '아치 지붕 아래 레스토랑 실내입니다. 골조와 태양광 배치는 미정입니다.']),
    ...nine(['查看早期室內參考', 'Earlier interior reference', '初期の内観参考図', '초기 실내 참고 자료'], ['查看餐廳室內', 'Restaurant interior', 'レストランの内観', '레스토랑 실내']),
    ...nine(['早期雙坡｜六層比較', 'Earlier gable · Six layers', '初期切妻案 · 6層比較', '초기 박공지붕 · 6개 층 비교'], ['餐廳六層分解 3D', 'Restaurant in six layers · 3D', 'レストラン 6 層分解 3D', '레스토랑 6개 층 분해 3D']),
    ...nine(['早期路線與建築圖集', 'Early route and gallery', '初期ルートと建築図集', '초기 경로와 건축 도록'], ['園區路線與建築圖集', 'Park route and gallery', '園内ルートと建築図集', '공원 경로와 건축 도록']),
    ['18 站為早期導覽。', '']];
  const WORDS = {
    '/control/': [...MODEL,
      ["connect-src 'none'", "connect-src 'self'"],
      [`<div class="tag'+(a?' kh-glass':'')+'">`, `<div class="tag">`],
      ["(a&&(z===3||z===4)?tr('V1 舊設計|V1 Earlier design|V1 旧デザイン|V1 이전 디자인'):sheets[z])", 'sheets[z]'],
      ['早期拱架比較|Earlier frames|初期架構比較|초기 아치 비교', '拱架比較|Frames|架構比較|아치 비교'],
      ['早期雙坡 · 點選構件|Earlier gable · Pick a part|初期切妻案 · 部材を選択|초기 박공지붕 · 부재 선택', '圓弧屋頂 · 點選構件|Curved roof · Pick a part|アーチ屋根 · 部材を選択|아치 지붕 · 부재 선택']],
    '/review/restaurant-model/': [...MODEL,
      ['<kh-edition role="note" translate="no"></kh-edition>', ''],
      ['A2　/　早期雙坡比較', 'A2　/　圓弧屋頂'],
      ...nine(['A2 · 早期雙坡比較', 'A2 · Earlier gable', 'A2 · 初期切妻案', 'A2 · 초기 박공지붕'], ['A2 · 圓弧屋頂', 'A2 · Curved roof', 'A2 · アーチ屋根', 'A2 · 아치 지붕']),
      ...nine(['現行圓弧方案 3D →', 'Current curved roof · 3D →', '現案のアーチ屋根 · 3D →', '현재 아치 지붕 · 3D →'], ['走進餐廳 3D →', 'Walk into the restaurant · 3D →', 'レストランの中へ · 3D →', '레스토랑 안으로 · 3D →']),
      ['<a id="render" href="A2-owner.png"', '<a id="render" hidden href="/park/entrance.webp"'],
      ["$('still').src='A2-owner.png'", "$('still').src='/park/entrance.webp'"]],
    '/review/': INSIDE, '/directory/': INSIDE,
    '/review/spatial-review/': [['業主方案｜餐廳六層 3D|Owner concept · 6-layer restaurant 3D|オーナー案｜レストラン 6 層 3D|건축주안 · 레스토랑 6개 층 3D', '圓弧屋頂｜餐廳六層 3D|Curved roof · 6-layer restaurant 3D|アーチ屋根｜レストラン 6 層 3D|아치 지붕 · 레스토랑 6개 층 3D']],
    '/tour/': [
      ['function run() {', 'async function run() {'], ['try{run();}catch(e){failed(e);}', 'run().catch(failed);'],
      ['const {stops,groups}=data, last=stops.length-1;', 'const {stops,groups}=data, last=stops.length-1;\n    await window.khArc.site(groups);'],
      ...nine(['沿用業主選定的白色分枝拱架、雙坡光電屋面與內退玻璃廳。西端暫依圖面入口對位。', 'The owner selected white branching arches, a gabled solar roof and a recessed glass hall.', '施主が選んだ白い分岐アーチ、切妻の太陽光発電屋根、奥まったガラスホールを採用。', '건축주가 선택한 흰색 가지형 아치, 태양광 박공지붕과 안쪽으로 물린 유리 홀을 반영했습니다.'],
        ['白色分枝拱架撐起連續圓弧光電屋面，玻璃廳向內退。西端暫依圖面入口對位。', 'White branching arches carry one continuous curved solar roof over a recessed glass hall.', '白い分岐アーチが連続したアーチの太陽光発電屋根を支え、ガラスホールは奥まっています。', '흰색 가지형 아치가 이어진 아치형 태양광 지붕을 받치고, 유리 홀은 안쪽으로 물러나 있습니다.']),
      ...nine(['A  光電屋面與主脊', 'A  Solar roof and main ridge', 'A  太陽光発電屋根と大棟', 'A  태양광 지붕과 주 용마루'], ['A  圓弧光電屋面', 'A  Curved solar roof', 'A  アーチの太陽光発電屋根', 'A  아치형 태양광 지붕']),
      ...nine(['原有脊蓋下方另示意連續圓管，截面、接點與承載尚待確認。', 'A continuous round tube is shown beneath the original ridge cap as a concept. Its section', '既存の棟包みの下に連続する丸管を概念図として示しています。', '기존 용마루 덮개 아래에 연속된 원형 관을 개념으로 표시했습니다.'],
        ['屋頂最高處下方有一支連續圓管，截面、接點與承載尚待確認。', 'A continuous round tube runs under the top of the roof as a concept. Its section', '屋根の頂部の下に連続する丸管を概念図として示しています。', '지붕 꼭대기 아래에 연속된 원형 관을 개념으로 표시했습니다.']),
      ...nine(['水岸｜翹尾裝置', 'Waterfront · Raised tail', '水辺・跳ね上がる尾の造形', '수변 · 치켜든 꼬리 조형물'], ['水岸｜預留空地', 'Waterfront · Open ground', '水辺・空地', '수변 · 빈터']),
      ...nine(['兩片原造型板轉向上揚，與餐廳分離展示。角度和位置待核。', 'The two original panels tilt upward, shown separately from the restaurant. Angle and position await confirmation.', '元の造形パネル2枚を上向きにし、レストランとは別に示しています。角度と位置は要確認です。', '기존 조형 패널 두 장을 위로 기울여 레스토랑과 분리해 보여 줍니다. 각도와 위치는 확인이 필요합니다.'],
        ['滯洪池與餐廳之間預留空地，翹尾獨立立在餐廳東側。角度和位置待核。', 'Open ground is kept between the basin and the restaurant. The tail stands on its own at the east end. Angle and position await confirmation.', '調整池とレストランの間は空地です。尾びれは東側に独立して立ちます。角度と位置は要確認です。', '저류지와 레스토랑 사이는 빈터입니다. 꼬리 조형물은 동쪽에 따로 서 있습니다. 각도와 위치는 확인이 필요합니다.']),
      ["['早期導覽 · 18 站','Early tour · 18 stops','初期案 · 18地点','초기안 · 18곳']", "['全區導覽 · 18 站','Park tour · 18 stops','園内ツアー · 18地点','공원 투어 · 18곳']"],
      ["['▶　播放早期 18 站','▶　Play earlier tour','▶　初期案を再生','▶　초기 투어 재생']", "['▶　播放 18 站','▶　Play the 18 stops','▶　18地点を再生','▶　18곳 재생']"],
      ["['V2 圓弧屋頂 · 高度待定','V2 Curved roof · Height pending','V2 アーチ屋根 · 高さ未定','V2 아치 지붕 · 높이 미정']", "['圓弧屋頂 · 高度待定','Curved roof · Height pending','アーチ屋根 · 高さ未定','아치 지붕 · 높이 미정']"],
      /* the films and the two old pictures show the gable and can't be drawn again here: their buttons are gone */
      ['</head>', '<style>#filmOpen,#studioMovie,#studioCompare,#archiveMark,#khShortPlate,#khFilmPlate{display:none!important}</style></head>']]
  };
  const before = window.khEdit, path = p => p.replace(/index\.html$/, '');
  window.khEdit = (html, at) => {
    const words = WORDS[path(at)] || [], page = html, lost = [];
    for (const [from, to] of words) {if (!html.includes(from)) lost.push(from); html = html.split(from).join(to);}
    if (at.includes('spatial-review')) html = html.replace(/a\.src="data:image\/png;base64,iVBOR[A-Za-z0-9+\/=]+",a\.alt=/, 'a.src="/park/entrance.webp",a.alt=');
    if (lost.length) console.warn('arc.js: not found on this page:', lost);
    if (html.includes('window.khArc.')) {
      if (words.some(([from, to]) => /khArc/.test(to) && !page.includes(from))) html = page;   // the page changed: show it as it is
      else html = html.replace(/<head[^>]*>/i, m => m + '<script>(' + core + ')()</' + 'script>');
    }
    return before ? before(html, at) : html;
  };
})();
