/* KUNHAI: the whale the park is laid out as, confirmed by TONY on 2027-01-02. From the lake to the far end:
   lake (head), second torii, shrine, first torii with the wash basin on its right, restaurant, kinetic tail.
   1. In the 3D pages (/park/, /park/lake/site/, /tour/, /voyage/flight/, /worlds/ad/) this puts in what their models lack: the large
      tail that bends at A and tips its flukes at B, and the first torii. The shrine and its wash basin are in the models already.
   2. It makes the seven places open their notes, in the 3D pages and on /whale/. Closed until someone taps.
   3. parts(): the same models as layers with names, for every page that needs them (exploded views, lists of parts). See models/README.md.
   To change the tail, change TAIL: its size, its two joints, its curves. stage.js loads this file. See WHALE.md and HANDOFF.md. */
(() => {
  'use strict';
  /* stage.js loads this twice: once to edit the page, once inside the page it writes, where every listener starts afresh. So there is no early return. */
  const SITE = 'https://kunhai-kinetic-tail.pages.dev/';
  const TAIL = {
    at: [141, 82], foot: 21, half: 24, a: 7.5, b: 19.6,                      // metres: where it stands, height of the stem, half its span, joints A and B
    stem: s => ({x: 1.7 * Math.sin(Math.PI * s * .9), rx: 1.5 + 3 * (1 - s) ** 3 - .3 * s, ry: 1.9 + 2.6 * (1 - s) ** 3 + 2.8 * s ** 4}),
    fluke: (u, v) => {const low = 19.6 + 16 * u - 8.5 * u ** 2.4, wide = (4 + 5.6 * Math.sin(Math.PI * u ** .62)) * (1 - u ** 2.6) ** .8; return [.53 + .9 * Math.sin(Math.PI * v) * (1 - .7 * u) + 4 * u * u, .5 + 19.5 * u + 2.8 * v * u * (1 - u), low + wide * v];}
  };
  const GATE2 = -5.454, GATE1 = 25.5;                                          // x of the torii in the lake (in the models) and of the first one (added here)

  /* ---- shapes: triangles of 3 x 16 bytes, x y z and a colour ---- */
  function pen() {
    const out = [], tri = (a, b, c, k) => {out.push([a, k], [b, k], [c, k]);}, sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => {const l = Math.hypot(...a) || 1; return a.map(v => v / l);};
    const P = {
      quad(a, b, c, e, k) {tri(a, b, c, k); tri(a, c, e, k);},
      rod(a, b, r, k, n = 3) {
        const d = unit(sub(b, a)), p = unit(cross(d, Math.abs(d[2]) > .9 ? [1, 0, 0] : [0, 0, 1])), q = cross(d, p), ring = (c, i) => {const t = i / n * 2 * Math.PI; return c.map((v, j) => v + r * (p[j] * Math.cos(t) + q[j] * Math.sin(t)));};
        for (let i = 0; i < n; i++) P.quad(ring(a, i), ring(a, i + 1), ring(b, i + 1), ring(b, i), k);
      },
      line(list, r, k, n) {for (let i = 1; i < list.length; i++) P.rod(list[i - 1], list[i], r, k, n);},
      box([x, y, z], [l, w, h], k) {
        const c = [[x - l / 2, y - w / 2], [x + l / 2, y - w / 2], [x + l / 2, y + w / 2], [x - l / 2, y + w / 2]];
        for (let i = 0; i < 4; i++) {const a = c[i], b = c[(i + 1) % 4]; P.quad([...a, z], [...b, z], [...b, z + h], [...a, z + h], k);}
        P.quad(...c.map(p => [...p, z + h]), k); P.quad(...c.map(p => [...p, z]).reverse(), k);
      },
      disc([x, y], r, z0, z1, k, n = 48) {for (let i = 0; i < n; i++) {const p = j => [x + r * Math.cos(j / n * 2 * Math.PI), y + r * Math.sin(j / n * 2 * Math.PI)], a = p(i), b = p(i + 1); tri([x, y, z1], [...a, z1], [...b, z1], k); P.quad([...a, z0], [...b, z0], [...b, z1], [...a, z1], k);}},
      raw() {const b = new Uint8Array(out.length * 16), f = new Float32Array(b.buffer); out.forEach(([p, k], i) => {f.set(p, i * 4); b.set([...k, 255], i * 16 + 12);}); return b;}
    };
    return P;
  }
  function tail() {
    const [X, Y] = TAIL.at, net = [166, 211, 219], edge = [243, 250, 249], gold = [246, 205, 122], skin = [124, 194, 206], post = [226, 196, 128];
    const stem = (i, n, z) => {const s = z / TAIL.foot, q = TAIL.stem(s), t = i / n * 2 * Math.PI; return [X + q.x + q.rx * Math.cos(t), Y + q.ry * Math.sin(t), .2 + z];};
    const fin = (side, u, v) => {const p = TAIL.fluke(u, v), k = TAIL.half / 20; return [X + p[0], Y + side * p[1] * k, .2 + p[2]];}, upto = (n, f) => Array.from({length: n + 1}, (_, i) => f(i / n));
    const low = pen(), top = pen(), lowSkin = pen(), topSkin = pen(), base = pen(), deck = pen(), N = 26, R = 20;
    for (let i = 0; i < N; i++) low.line(upto(R, t => stem(i, N, t * TAIL.foot)), .055, net);
    for (let j = 1; j < R; j++) low.line(upto(N, t => stem(t * N, N, j / R * TAIL.foot)), .05, net);
    low.line(upto(N, t => stem(t * N, N, TAIL.foot)), .15, edge); low.line(upto(N, t => stem(t * N, N, 0)), .18, edge);
    low.line(upto(N, t => stem(t * N, N, TAIL.a)), .2, gold, 5); low.line(upto(N, t => stem(t * N, N, TAIL.b)), .2, gold, 5);
    for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) lowSkin.quad(stem(i, N, j / R * TAIL.foot), stem(i + 1, N, j / R * TAIL.foot), stem(i + 1, N, (j + 1) / R * TAIL.foot), stem(i, N, (j + 1) / R * TAIL.foot), skin);
    for (const s of [-1, 1]) {
      for (let j = 1; j < 12; j++) top.line(upto(26, u => fin(s, u * .985, j / 12)), .05, net);
      for (let i = 1; i < 28; i++) top.line(upto(10, v => fin(s, i / 28 * .985, v)), i % 7 ? .045 : .09, net);
      top.line(upto(28, u => fin(s, u, 0)), .17, edge, 4); top.line(upto(28, u => fin(s, u, 1)), .13, edge, 4); top.line(upto(8, v => fin(s, 0, v)), .13, edge, 4);
      for (let i = 0; i < 24; i++) for (let j = 0; j < 8; j++) topSkin.quad(fin(s, i / 24, j / 8), fin(s, (i + 1) / 24, j / 8), fin(s, (i + 1) / 24, (j + 1) / 8), fin(s, i / 24, (j + 1) / 8), skin);
    }
    /* the round floor, a swing and three bicycles: people make the light */
    deck.disc(TAIL.at, 9.6, 0, .2, [214, 207, 192]); deck.disc(TAIL.at, 5.3, .2, .34, [188, 186, 178]);
    base.line(upto(60, t => [X + 9.2 * Math.cos(t * 6.2832), Y + 9.2 * Math.sin(t * 6.2832), .24]), .06, edge);
    const sy = Y - 7.1; for (const x of [-1.7, 1.7]) for (const d of [-.9, .9]) base.rod([X + x, sy + d, .2], [X + x, sy, 3.5], .07, post, 5);
    base.rod([X - 1.9, sy, 3.5], [X + 1.9, sy, 3.5], .08, post, 5); for (const x of [-.45, .45]) base.rod([X + x, sy, 3.5], [X + x, sy + .5, .8], .018, edge); deck.box([X, sy + .5, .74], [1.1, .34, .06], [176, 122, 70]);
    for (const a of [.55, 1.15, 1.75]) {
      const cx = X + 7.2 * Math.cos(a), cy = Y + 7.2 * Math.sin(a), dx = -Math.sin(a), dy = Math.cos(a), p = (l, h) => [cx + dx * l, cy + dy * l, .2 + h];
      for (const l of [-.52, .52]) base.line(upto(14, t => p(l + .34 * Math.cos(t * 6.2832), .36 + .34 * Math.sin(t * 6.2832))), .024, post);
      for (const [m, n] of [[[-.52, .36], [-.12, .36]], [[-.12, .36], [-.24, .92]], [[-.52, .36], [-.2, .78]], [[-.2, .78], [.34, .84]], [[-.12, .36], [.34, .84]], [[.52, .36], [.36, 1.02]], [[.36, 1.02], [.24, 1.06]], [[-.34, .94], [-.1, .94]]]) base.rod(p(...m), p(...n), .026, post);
    }
    const around = (r, top, part) => ({center: [X, Y, top / 2], radius: r, part});
    return [
      {kind: 'fin', raw: low.raw(), tail: 1, ...around(16, 22, 'stem')}, {kind: 'fin', raw: top.raw(), tail: 2, ...around(28, 42, 'flukes')}, {kind: 'steel', raw: base.raw(), ...around(11, 4, 'power')}, {kind: 'gravel', raw: deck.raw(), ...around(11, 1, 'floor')},
      {kind: 'glass', raw: lowSkin.raw(), tail: 1, ...around(16, 22, 'stemSkin')}, {kind: 'glass', raw: topSkin.raw(), tail: 2, ...around(28, 42, 'flukeSkin')}];
  }
  const bytes = g => g.raw || (Uint8Array.fromBase64 ? Uint8Array.fromBase64(g.data) : Uint8Array.from(atob(g.data), c => c.charCodeAt(0)));
  const move = (raw, f) => {raw = raw.slice(); const v = new Float32Array(raw.buffer); for (let i = 0; i < v.length; i += 4) [v[i], v[i + 1]] = f(v[i], v[i + 1]); return raw;};

  /* ---- into a 3D page's list of meshes, before they are drawn ---- */
  function into(groups) {
    if (groups.some(g => g.tail)) return groups;
    const old = groups.findIndex(g => g.kind === 'fin' && !g.instances); if (old < 0) return groups;
    const more = [];
    groups.splice(old, 1);
    for (const g of groups) {
      if (g.instances) {                                         // no tree under the tail or the first torii
        const raw = bytes({data: g.instances}).slice(), v = new Float32Array(raw.buffer);
        for (let i = 0; i < v.length; i += 5) if (Math.hypot(v[i] - TAIL.at[0], v[i + 1] - TAIL.at[1]) < 12 || Math.abs(v[i] - GATE1) < 3 && v[i + 1] > 66 && v[i + 1] < 79) v[i + 4] = 1e-4;
        g.instances = pack(raw);
      } else if (g.kind === 'steel') {                           // the footing of the small old tail
        const raw = bytes(g), v = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4), keep = [];
        for (let i = 0; i < raw.length; i += 48) if (!(raw[i + 12] === 80 && raw[i + 13] === 98 && raw[i + 14] === 104 && v[i / 4] > 130 && v[i / 4] < 150 && v[i / 4 + 1] > 70 && v[i / 4 + 1] < 94)) keep.push(i);
        if (keep.length * 48 < raw.length) {const out = new Uint8Array(keep.length * 48); keep.forEach((i, n) => out.set(raw.subarray(i, i + 48), n * 48)); g.raw = out;}
      }
    }
    for (const g of groups) if (g.zone === 'G' && !g.instances && g.kind !== 'gravel') more.push({...g, raw: move(bytes(g), (x, y) => [x - GATE2 + GATE1, y]), center: g.center && [g.center[0] - GATE2 + GATE1, g.center[1], g.center[2]]});
    for (const g of more) g.zone = 'G1'; for (const g of [...more, ...tail()]) groups.push({data: 'x', zone: 'T', ...g});
    return groups;
  }
  const pack = a => {let t = ''; for (let i = 0; i < a.length; i += 8190) t += btoa(String.fromCharCode(...a.subarray(i, i + 8190))); return t;};


  /* ---- the same models as layers with names: [{id, name, en, zone, kind, groups}] ---- */
  const ZONES = {site: ['基地與湖', 'Site and lake'], A: ['親子餐廳', 'Restaurant'], B: ['極限冒險場', 'Adventure course'], C: ['探索教育場', 'Discovery yard'], D: ['生態教育屋', 'Ecology centre'], E: ['園區管理室', 'Park office'], F: ['神社', 'Shrine'], G: ['第二座鳥居', 'Second torii'], G1: ['第一座鳥居', 'First torii'], H: ['廁所 1', 'Toilet 1'], I: ['廁所 2', 'Toilet 2'], J: ['團康活動區', 'Group area'], T: ['鯨尾', 'Kinetic tail'], W: ['洗手台', 'Wash basin'], road: ['道路', 'Road']};
  const KINDS = {grass: ['草地', 'lawn'], water: ['水面', 'water'], tree: ['植栽', 'planting'], gravel: ['鋪面', 'paving'], wall: ['量體與室內', 'walls and fittings'], glass: ['玻璃', 'glass'], pv: ['光電板', 'solar panels'], steel: ['鋼構', 'steel'], fin: ['格柵', 'lattice'], lamp: ['燈具', 'lamps'], asphalt: ['車道', 'asphalt'], curb: ['路緣', 'kerbs'], mark: ['標線', 'markings'], v2: ['配置線', 'layout lines']};
  const PARTS = {stem: ['下段格柵（關節 A）', 'stem lattice (joint A)'], flukes: ['兩片尾鰭格柵（關節 B）', 'fluke lattice (joint B)'], power: ['鞦韆和三台腳踏車', 'swing and three bicycles'], floor: ['圓形平台', 'round floor'], stemSkin: ['下段透光面', 'stem skin'], flukeSkin: ['尾鰭透光面', 'fluke skin']};
  const WASH = [16.6, 75.6, 20.4, 79.2];                                       // the wash basin is modelled together with the shrine: its rectangle on the ground
  function parts(groups) {
    const list = new Map(), put = (zone, kind, g) => {
      const z = ZONES[zone] || [zone, zone], k = PARTS[g.part] || KINDS[kind] || [kind, kind], id = zone + '/' + (g.part || kind);
      if (!list.has(id)) list.set(id, {id, name: z[0] + '｜' + k[0], en: z[1] + ' | ' + k[1], zone, kind, groups: []}); list.get(id).groups.push(g);
    };
    for (const g of into(groups)) {
      const zone = g.zone || 'road';
      if (zone !== 'F' || g.instances) {put(zone, g.kind, g); continue;}
      const raw = bytes(g), v = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4), A = [], B = [];
      for (let i = 0; i < v.length; i += 12) {const x = (v[i] + v[i + 4] + v[i + 8]) / 3, y = (v[i + 1] + v[i + 5] + v[i + 9]) / 3; (x > WASH[0] && x < WASH[2] && y > WASH[1] && y < WASH[3] && g.kind !== 'gravel' ? B : A).push(i * 4);}
      for (const [z, l] of [['F', A], ['W', B]]) if (l.length) {const out = new Uint8Array(l.length * 48); l.forEach((i, n) => out.set(raw.subarray(i, i + 48), n * 48)); put(z, g.kind, {...g, zone: z, raw: out});}
    }
    return [...list.values()];
  }
  /* the meshes of the park's own 3D page: the one model that every page should use */
  async function park() {
    let file = 'mesh-f2bd928672fb.bin'; try {file = /mesh-[0-9a-f]+\.bin/.exec(await (await fetch('/park/stage.html')).text())[0];} catch {}
    const r = await fetch('/park/' + file); if (!r.ok) throw Error('park model ' + r.status);
    return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();
  }

  /* ---- the seven places ---- */
  const L = ['zh-Hant', 'en', 'ja', 'ko'], li = () => Math.max(0, L.indexOf(document.documentElement.lang));
  const PLACES = [
    {id: 'lake', at: [-40, 32, .6], from: [-98, -52, 44], to: [-22, 50, 0], link: '/park/lake/', go: ['環池步道', 'Lake walk', '湖畔の歩道', '호숫길'],
      n: ['湖（鯨頭）', 'The lake (head)', '湖（クジラの頭）', '호수 (고래 머리)'], d: ['這片湖是滯洪池，也是整隻鯨魚的頭。從第二座鳥居走進湖區，水上可以放裝置藝術。', 'This lake holds storm water and is the head of the whale. From the second torii the path leads onto the water, where art can be shown.', 'この湖は調整池で、クジラの頭です。第二の鳥居から湖へ進み、水上にはアートを置けます。', '이 호수는 저류지이자 고래의 머리입니다. 두 번째 도리이를 지나 호수로 나가면 물 위에 설치 미술을 둘 수 있습니다.']},
    {id: 'gate2', at: [-5.45, 72.1, 6.7], from: [-27, 55, 9], to: [-2, 73, 3], link: '/worlds/ek/?zone=G', go: ['走近看 3D', 'See it in 3D', '3D で見る', '3D로 보기'],
      n: ['第二座鳥居', 'The second torii', '第二の鳥居', '두 번째 도리이'], d: ['立在湖裡的鳥居。參拜或婚禮結束後，從神社後面穿過它走向湖。兩座鳥居前後相對，像進出兩個時空的門。', 'It stands in the lake. After worship or a wedding you walk behind the shrine and through it towards the water. The two torii face each other like doors between two times.', '湖の中に立つ鳥居です。参拝や結婚式の後、神社の裏からここをくぐって湖へ向かいます。二つの鳥居は、二つの時空を結ぶ門のように向かい合います。', '호수 안에 선 도리이입니다. 참배나 결혼식을 마치면 신사 뒤에서 이곳을 지나 호수로 나아갑니다. 마주 선 두 도리이는 두 시공을 잇는 문과 같습니다.']},
    {id: 'shrine', at: [12.5, 72.8, 7.4], from: [31, 61, 7], to: [13, 73.5, 3], link: '/worlds/ek/?zone=F', go: ['走近看 3D', 'See it in 3D', '3D で見る', '3D로 보기'],
      n: ['神社', 'The shrine', '神社', '신사'], d: ['在兩座鳥居中間，參拜和婚禮都在這裡。正面朝餐廳，背面朝湖。', 'Between the two torii, for worship and weddings. Its front faces the restaurant, its back the lake.', '二つの鳥居の間にあり、参拝と結婚式の場です。正面はレストラン、背面は湖に向きます。', '두 도리이 사이에 있으며 참배와 결혼식을 하는 곳입니다. 앞은 레스토랑, 뒤는 호수를 향합니다.']},
    {id: 'gate1', at: [GATE1, 72.1, 6.7], from: [37.5, 68.2, 2.9], to: [15, 73.2, 3.4], link: '/whale/#gate1', go: ['看說明', 'Read more', '説明を見る', '설명 보기'],
      n: ['第一座鳥居', 'The first torii', '第一の鳥居', '첫 번째 도리이'], d: ['參拜從這裡開始，它朝向餐廳。穿過鳥居，先到右邊洗手，再走到神社。', 'Worship starts here. It faces the restaurant. Pass through, wash your hands on the right, then go on to the shrine.', '参拝はここから始まり、レストランに向いています。くぐって右で手を清め、神社へ進みます。', '참배는 여기서 시작하며 레스토랑을 향합니다. 지나서 오른쪽에서 손을 씻고 신사로 갑니다.']},
    {id: 'wash', at: [18.3, 77.4, 3.2], from: [26, 70.5, 3], to: [18, 77.5, 1.4], link: '/worlds/ek/?zone=F', go: ['走近看 3D', 'See it in 3D', '3D で見る', '3D로 보기'],
      n: ['洗手台', 'The wash basin', '手水舎', '손 씻는 곳'], d: ['進第一座鳥居後的右手邊。先把手洗乾淨，再去參拜。', 'On your right after the first torii. Clean your hands before you worship.', '第一の鳥居をくぐって右側です。手を清めてから参拝します。', '첫 번째 도리이를 지나 오른쪽에 있습니다. 손을 씻고 참배합니다.']},
    {id: 'rest', at: [80, 84, 17.3], from: [6, 20, 34], to: [74, 84, 7], link: '/worlds/ad/?zone=A', go: ['走進餐廳 3D', 'Walk in · 3D', '中へ入る · 3D', '안으로 · 3D'],
      n: ['圓弧親子餐廳', 'The curved restaurant', 'アーチ屋根の親子レストラン', '아치 지붕 가족 레스토랑'], d: ['鯨魚的身體。一道連續的圓弧屋頂蓋住整座餐廳，上面是太陽能板，底下是玻璃大廳。', 'The body of the whale. One continuous curved roof with solar panels covers the glass hall.', 'クジラの胴体です。太陽光パネルを載せた連続するアーチ屋根が、ガラスのホールを覆います。', '고래의 몸통입니다. 태양광 패널을 얹은 하나의 아치 지붕이 유리 홀을 덮습니다.']},
    {id: 'tail', at: [143, 82, 24], from: [92, 24, 13], to: [141, 82, 17.5], link: SITE, go: ['動力鯨尾網站', 'Kinetic tail site', '動くクジラの尾のサイト', '움직이는 꼬리 사이트'],
      n: ['鯨尾', 'The tail', 'クジラの尾', '고래 꼬리'], d: ['立在餐廳最後面。下段和尾鰭兩處關節會動，踩腳踏車和盪鞦韆的人讓它搖擺、發光。高約 34 公尺、寬約 48 公尺，示意，尺寸待確認。', 'It stands past the far end of the restaurant. The stem and the flukes bend at two joints. People on bicycles and a swing make it sway and glow. About 34 m high and 48 m wide. A concept, size to be confirmed.', 'レストランの一番奥に立ちます。下部と尾びれの二つの関節が動き、自転車とブランコの人の力で揺れて光ります。高さ約34m、幅約48m。概念図で、寸法は未確定です。', '레스토랑 맨 끝에 섭니다. 아래쪽과 꼬리지느러미의 두 관절이 움직이고, 자전거와 그네를 타는 사람의 힘으로 흔들리며 빛납니다. 높이 약 34m, 폭 약 48m. 개념안이며 치수는 확인이 필요합니다.']}];
  const WORDS = [['鯨魚導覽', '關閉', '飛到這裡', '整座園區是一隻鯨魚，點圓點看說明'], ['The whale', 'Close', 'Fly here', 'The whole park is one whale. Tap a dot'], ['クジラの案内', '閉じる', 'ここへ飛ぶ', '園全体が一頭のクジラです。点をタップ'], ['고래 안내', '닫기', '이곳으로', '공원 전체가 한 마리 고래입니다. 점을 누르세요']];

  /* ---- the 18 stops use the park's model, and the tail gets a stop of its own ---- */
  async function tour(data) {
    const {stops, groups} = data, now = await park(), n = li(), at = t => stops.find(s => s.t === t), east = (t, e, a) => {const s = at(t); if (s) {s.eye[0] += e; s.aim[0] += a;}};
    groups.splice(0, groups.length, ...now);
    for (const t of [30, 35, 39, 43, 47]) east(t, 10, 10); east(25, 0, 10);
    const say = (t, label, desc, eye, aim) => {const s = at(t); if (!s) return; s.label = label[n]; s.desc = desc[n]; if (eye) Object.assign(s, {eye, aim, marker: undefined});};
    say(15, ['湖（鯨頭）', 'The lake (head)', '湖（クジラの頭）', '호수 (고래 머리)'], PLACES[0].d);
    say(21, ['水岸｜兩座鳥居和神社', 'Waterfront · Two torii and the shrine', '水辺・二つの鳥居と神社', '수변 · 두 도리이와 신사'], ['從餐廳過來，先過第一座鳥居、在右邊洗手，到神社參拜，再從後面穿過第二座鳥居走向湖。', 'From the restaurant: through the first torii, wash your hands on the right, worship at the shrine, then leave behind it through the second torii towards the lake.', 'レストランから第一の鳥居をくぐり、右で手を清め、神社に参拝し、裏手の第二の鳥居から湖へ向かいます。', '레스토랑에서 첫 번째 도리이를 지나 오른쪽에서 손을 씻고, 신사에 참배한 뒤 뒤쪽의 두 번째 도리이로 호수에 나아갑니다.']);
    const k = stops.findIndex(s => s.t === 51);
    if (k > 0) {
      for (let i = k + 1; i < stops.length; i++) stops[i].t += 7;
      Object.assign(stops[k], {t: 54, eye: [104, 20, 24], aim: [140, 82, 16], fov: 58, hidden: false, label: ['鯨尾｜會動、會發光', 'The tail · It moves and glows', 'クジラの尾・動いて光る', '고래 꼬리 · 움직이고 빛납니다'][n], desc: PLACES[6].d[n]});
      Object.assign(stops[k + 1], {eye: [70, -40, 60], aim: [-3, 30, 2]});
    }
    say(96, ['F  神社', 'F  Shrine', 'F  神社', 'F  신사'], PLACES[2].d, [33, 59, 9], [13.5, 73, 3]); say(100, ['G  第二座鳥居', 'G  Second torii', 'G  第二の鳥居', 'G  두 번째 도리이'], PLACES[1].d, [-25, 52, 10], [-3, 73, 3]);
    const last = stops[stops.length - 1]; if (!last.hidden && stops.filter(s => !s.hidden).length > 18) last.hidden = true;
  }
  /* the long flight's model has no zones E to J: they come from the park */
  async function whole(data) {
    const {groups, stops} = data; if (!groups.some(g => g.zone === 'G')) for (const g of await park()) if (/^[E-J]$/.test(g.zone || '')) groups.push(g);
    /* the camera stands further off, so that the whole tail is in the picture: x, y, z, heading, tilt, angle of view */
    const at = (t, vec, label, desc) => {const s = stops.find(q => q.t === t); if (s && s.vec) {Object.assign(s, {vec, eye: vec.slice(0, 3), fov: vec[5]}); if (label) Object.assign(s, {label, desc});}};
    at(112, [90, 16, 15, 412.3, 2, 66], '鯨尾  /  餐廳後方', '動力鯨尾獨立立在餐廳東端，不接屋頂。兩處關節會動，尺寸待確認。'); at(115, [110, 20, 17, 423.5, 2, 68]);
    at(232, [108, 142, 32, 298.8, -9, 68], '鯨尾  /  夜間主景', '踩腳踏車和盪鞦韆的人讓鯨尾搖擺、發光。亮度與能耗待工程評估。'); at(236, [186, 116, 18, 217, 0, 68]); at(240, [198, 84, 20, 182, -1.5, 64]);
    for (let i = 1; i < stops.length - 1; i++) if (stops[i].vec && (Math.abs(stops[i].t - 114) < 9 || stops[i].t > 227)) stops[i].tangent = stops[i].vec.map((_, k) => (stops[i + 1].vec[k] - stops[i - 1].vec[k]) / (stops[i + 1].t - stops[i - 1].t));
  }

  /* ---- movement: the stem bends at A, the flukes tip at B a little later, like a slow stroke of a tail ---- */
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), touch = matchMedia('(pointer:coarse)').matches;
  function pose(part, lit) {
    if (!part) return [0, 0, 0, 0];
    if (!lit || calm.matches) return [0, 0, 0, 2];
    const t = performance.now() / 1000, push = .72 + .28 * Math.sin(t * .17), w = t * 1.05;
    return [.062 * push * Math.sin(w), .2 * push * Math.sin(w - 1.05), t % 1000, 2];
  }
  const BEND = `satinNormal=vec3(mat2(c,s,-s,c)*plateNormal.xy,plateNormal.z);
  if(paint.w>1.5){
    khCar.y=paint.z;
    for(int i=0;i<2;i++){
      float k=i==0?paint.y*smoothstep(${(TAIL.b - 1.3).toFixed(1)},${(TAIL.b + 1.6).toFixed(1)},position.z):paint.x*smoothstep(${(TAIL.a - 3.5).toFixed(1)},${(TAIL.a + 4).toFixed(1)},position.z);
      vec2 joint=vec2(${TAIL.at[0]}.5,i==0?${(TAIL.b + .2).toFixed(1)}:${(TAIL.a + .2).toFixed(1)});float a=cos(k),b=sin(k);
      pos.xz=joint+mat2(a,-b,b,a)*(pos.xz-joint);satinNormal.xz=mat2(a,-b,b,a)*satinNormal.xz;
    }
  }`;
  const GLOW = `if((material==8||material==5)&&pos.x>130.&&khCar.y>0.){
    float run=fract(pos.z*.042-khCar.y*.19),beat=smoothstep(0.,.22,run)*(1.-smoothstep(.22,.85,run));
    color+=vec3(.20,.86,.84)*(material==5?.16:1.)*(.05+.34*khPhase.y+1.25*khPhase.w)*(.30+1.5*beat);
  }
  `;

  /* ---- the page around the model ---- */
  let cam = null, draw = null, timer = 0, gap = 16, seenAt = 0, used = performance.now();
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(e, () => {used = performance.now(); wake();}, {passive: true, capture: true});
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function inView() {
    if (!cam) return false;
    const d = [TAIL.at[0] - cam.eye[0], TAIL.at[1] - cam.eye[1], 18 - cam.eye[2]], z = dot(d, cam.forward), r = 32;
    return z > -r && z < 290 && Math.abs(dot(d, cam.right)) * cam.lens[0] < z + r * (1 + cam.lens[0]) && Math.abs(dot(d, cam.up)) * cam.lens[1] < z + r * (1 + cam.lens[1]);
  }
  /* the pages draw only when something changes. While the tail is in sight it asks for a new picture now and then; less on a slow or a touch screen, and no more after a while without a hand on it. */
  function wake() {
    if (timer || !draw || calm.matches || document.hidden || performance.now() - used > (touch ? 60000 : 240000) || !inView()) return;
    timer = setTimeout(() => {
      timer = 0; if (performance.now() - seenAt < 30) return wake();
      const t = performance.now(); try {draw();} catch {return;}
      requestAnimationFrame(() => requestAnimationFrame(() => {gap = gap * .8 + (performance.now() - t) * .2;}));
    }, Math.min(260, Math.max(touch ? 62 : 38, gap * 1.6)));
  }
  function seen(c) {cam = c; seenAt = performance.now(); place(); wake();}
  document.addEventListener('visibilitychange', wake);

  /* ---- notes on the picture: one glass button, closed by default ---- */
  let root, note, open = false, shown = null;
  const CSS = `:host{all:initial;position:fixed;z-index:12;inset:0;pointer-events:none;overflow:hidden;font-family:system-ui,-apple-system,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;--g:linear-gradient(155deg,#ffffff4d,#ffffff1a 46%,#ffffff30)}
button,a{all:unset;box-sizing:border-box;cursor:pointer;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent;color:#fff}
:focus-visible{outline:2px solid #fff;outline-offset:2px}.glass,.dot b,.card{border:1px solid #ffffff73;background:var(--g);-webkit-backdrop-filter:blur(9px) saturate(1.5) brightness(.72);backdrop-filter:blur(9px) saturate(1.5) brightness(.72);box-shadow:inset 0 1px 1px #ffffff9e,0 8px 24px #00141f4d}
.key{position:absolute;z-index:2;right:max(18px,env(safe-area-inset-right));top:34%;display:flex;align-items:center;gap:9px;height:48px;min-width:48px;padding:0 12px;border-radius:999px;font-size:16px;font-weight:600;text-shadow:0 1px 3px #001626cc}
.key svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.key span{display:none}.on .key span{display:inline}
.dot{position:absolute;left:0;top:0;width:46px;height:46px;margin:-23px;display:none;place-items:center}.on .dot.see{display:grid}.dot b{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;font-size:15px;font-weight:700;text-shadow:0 1px 3px #001626}.dot[aria-pressed=true] b{background:#e9fffbe6;color:#04303f;text-shadow:none}
.dot i{position:absolute;left:50%;top:50%;width:1px;transform-origin:0 0;background:#ffffffa6;z-index:-1}
.card{position:absolute;z-index:3;left:max(18px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));width:min(360px,calc(100% - 36px));box-sizing:border-box;padding:16px 18px 16px;border-radius:22px;color:#fff;pointer-events:auto;background:linear-gradient(155deg,#0d4457d9,#04293ae0);line-height:1.6;font-size:16px}
.card[hidden]{display:none}.card h3{margin:0 40px 6px 0;font-size:19px;letter-spacing:.03em}.card p{margin:0 0 12px;color:#dcf4f5}.card .x{position:absolute;right:8px;top:8px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;font-size:22px}
.row{display:flex;flex-wrap:wrap;gap:8px}.row>*{padding:9px 16px;border-radius:999px;font-size:15px;font-weight:600}
@media(orientation:landscape) and (max-height:550px){.key{top:64px;height:42px}.card{left:auto;right:max(18px,env(safe-area-inset-right));bottom:12px;max-height:calc(100% - 76px);overflow:auto;padding:12px 16px;font-size:15px;line-height:1.5}}`;
  const TAILICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c0-5-.6-7.600-1.600-10C7.500 11 4 9 2.500 4.500 6 4 10 5.500 12 9c2-3.500 6-5 9.500-4.500C20 9 16.500 11 13.600 11 12.600 13.400 12 16 12 21z"/></svg>';
  function notes(canvas) {
    const host = document.createElement('div'); host.id = 'kh-places'; host.translate = false; root = host.attachShadow({mode: 'open'});
    root.innerHTML = '<style>' + CSS + '</style><div class="all"><button class="key glass" aria-pressed="false">' + TAILICON + '<span></span></button>' + PLACES.map((p, i) => '<button class="dot" data-i="' + i + '"><i></i><b>' + (i + 1) + '</b></button>').join('') + '<section class="card" hidden aria-live="polite"><button class="x">×</button><h3></h3><p></p><div class="row"><button class="fly glass"></button><a class="more glass"></a></div></section></div>';
    (canvas.closest('#stage') || document.body).append(host); note = root.querySelector('.card');
    const all = root.querySelector('.all'), key = root.querySelector('.key');
    key.onclick = () => {open = !open; all.classList.toggle('on', open); key.setAttribute('aria-pressed', open); if (!open) tell(null); words(); place();};
    for (const d of root.querySelectorAll('.dot')) d.onclick = () => tell(shown === +d.dataset.i ? null : +d.dataset.i);
    root.querySelector('.x').onclick = () => tell(null);
    document.addEventListener('kh-back', e => {if (shown !== null) tell(null); else if (open) key.click(); else return; e.preventDefault();});   // nav.js: back closes the note first
    root.querySelector('.fly').onclick = () => fly(PLACES[shown].id);
    const fit = () => {const r = canvas.getBoundingClientRect(); Object.assign(host.style, {left: r.left + 'px', top: r.top + 'px', right: 'auto', bottom: 'auto', width: r.width + 'px', height: r.height + 'px'}); place();};
    new ResizeObserver(fit).observe(canvas); addEventListener('resize', fit); addEventListener('scroll', fit, {passive: true}); fit(); words();
    new MutationObserver(words).observe(document.documentElement, {attributeFilter: ['lang']});
    /* dialogs, menus and loading screens of the page come first */
    const busy = () => {host.style.visibility = document.querySelector('dialog[open],#nav.large') || document.querySelector('#loading:not([hidden])') ? 'hidden' : '';};
    new MutationObserver(busy).observe(document.body, {subtree: true, attributes: true, attributeFilter: ['open', 'hidden', 'class']}); busy();
  }
  function words() {
    if (!root) return; const w = WORDS[li()], key = root.querySelector('.key');
    key.setAttribute('aria-label', w[0]); key.title = w[0]; key.querySelector('span').textContent = w[0]; root.querySelector('.x').setAttribute('aria-label', w[1]); root.querySelector('.fly').textContent = w[2];
    root.querySelectorAll('.dot').forEach((d, i) => d.setAttribute('aria-label', PLACES[i].n[li()])); if (shown !== null) tell(shown);
  }
  function tell(i) {
    shown = i; note.hidden = i === null; root.querySelectorAll('.dot').forEach((d, n) => d.setAttribute('aria-pressed', n === i)); if (i === null) return;
    const p = PLACES[i], n = li(), more = note.querySelector('.more'); note.querySelector('h3').textContent = p.n[n]; note.querySelector('p').textContent = p.d[n];
    more.textContent = p.go[n]; more.href = p.link; note.querySelector('.fly').hidden = !fly.can(); note.querySelector('.fly').style.display = fly.can() ? '' : 'none';
  }
  const api = () => window.kunhai;
  function fly(id) {const p = PLACES.find(q => q.id === id); if (p && fly.can()) {if (window.khCam && !calm.matches) window.khCam.dissolve(document.getElementById('scene'), 620); api().inspect(p.from, p.to);}}
  fly.can = () => !!(api() && typeof api().inspect === 'function');
  /* where the seven places are on the screen now. Dots that would touch move up, with a line to their place. */
  function place() {
    if (!root || !open || !cam) return;
    const W = root.host.clientWidth, H = root.host.clientHeight, put = [];
    PLACES.map((p, i) => {const d = p.at.map((v, k) => v - cam.eye[k]), z = dot(d, cam.forward); return {i, z, x: W * (.5 + .5 * cam.lens[0] * dot(d, cam.right) / z), y: H * (.5 - .5 * cam.lens[1] * dot(d, cam.up) / z)};})
      .sort((a, b) => a.z - b.z).forEach(q => {
        const e = root.querySelector('.dot[data-i="' + q.i + '"]'), ok = q.z > 2 && q.x > 20 && q.x < W - 20 && q.y > 20 && q.y < H - 20; e.classList.toggle('see', ok); if (!ok) return;
        let y = q.y; for (let n = 0; n < 12 && put.some(([a, b]) => Math.abs(a - q.x) < 36 && Math.abs(b - y) < 36); n++) y -= 12;
        put.push([q.x, y]); e.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; const line = e.firstChild; line.style.height = Math.max(0, q.y - y - 14) + 'px'; line.style.marginTop = '14px';
      });
  }

  /* ---- hooks into the text of the 3D pages, after scene.js ---- */
  const MINE = /^\/(park|park\/lake\/site|tour|voyage\/flight)\/(index\.html)?$/, before = window.khEdit;
  window.khEdit = (html, at) => {
    if (before) html = before(html, at);
    if (AD.test(at)) return html.replace('<script src="/scene.js" defer></' + 'script>', m => m + '<script src="/whale.js" defer></' + 'script>');
    if (!MINE.test(at) || new URLSearchParams(location.search).has('plain')) return html;
    const page = html, lost = [], put = (a, b) => {if (!html.includes(a)) return void lost.push(a); html = html.replace(a, () => b);};
    put('groups.sort((a,b)=>Number(["glass"', 'window.khWhale.into(groups);groups.sort((a,b)=>Number(["glass"');
    put('let raw=decode(g.data),far=0;', 'let raw=g.raw||decode(g.data),far=0;');
    put('concept:!!g.concept,', 'tail:g.tail||0,concept:!!g.concept,');
    put('gl.vertexAttrib2f(3,0,1);gl.vertexAttrib4f(6,0,0,0,0);', 'gl.vertexAttrib2f(3,0,1);gl.vertexAttrib4f(6,...window.khWhale.pose(m.tail,p===lit));');
    put('satinNormal=vec3(mat2(c,s,-s,c)*plateNormal.xy,plateNormal.z);', BEND);
    put('if(material==9)color+=', GLOW + 'if(material==9)color+=');
    put('view=cam;submitted=0;', 'view=cam;submitted=0;window.khWhale.seen(cam);');
    put('function show(){', 'window.khWhale.draws(()=>show());function show(){');
    if (/tour/.test(at)) {
      put('const kinds=["grass","water","tree","gravel","wall","glass","pv","steel","fin"];', 'const kinds=["grass","water","tree","gravel","wall","glass","pv","steel","fin","lamp","asphalt","curb","mark","v2"];');
      put('const {stops,groups}=data, last=stops.length-1;', 'await window.khWhale.tour(data);const {stops,groups}=data, last=stops.length-1;'); html = html.replace('await window.khArc.site(groups);', '');
    }
    if (/flight/.test(at)) put('const {stops,groups}=data, last=stops.length-1;', 'await window.khWhale.whole(data);const {stops,groups}=data, last=stops.length-1;');
    if (lost.length) {console.warn('whale.js: this page has changed, shown without the new tail. Missing:', lost); return page;}
    put('</head>', '<script src="/whale.js"></' + 'script></head>');
    return html;
  };
  /* /worlds/ad/ draws zones A to D with its own renderer.js: layer 3 of A is the tail, and two of its views name the new order */
  const AD = /^\/worlds\/ad\/(index\.html)?$/;
  function zones() {
    const make = window.makeRenderer, A = typeof places !== 'undefined' && places.A;
    window.makeRenderer = (groups, ...rest) => {
      if (groups.some(g => g.kind === 'fin')) {
        for (let i = groups.length; i--;) if (groups[i].zone === 'A' && groups[i].layer === 3) groups.splice(i, 1);
        groups.push({kind: 'fin', data: ''}); into(groups);
        for (const g of groups) if (g.raw) {g.data = pack(g.raw); delete g.raw; if (g.zone === 'T') {g.zone = 'A'; g.layer = 3;}}
      }
      return make(groups, ...rest);
    };
    if (!A) return;
    const say = (i, title, text) => [A, A.i18n.en, A.i18n.ja, A.i18n.ko].forEach((t, n) => {if (t && t.views && t.views[i]) Object.assign(t.views[i], {title: title[n], text: text[n]});});
    say(6, ['從鯨頭到鯨尾', 'From head to tail', 'クジラの頭から尾まで', '고래 머리에서 꼬리까지'], ['湖是鯨頭，接著是兩座鳥居和神社，再來是餐廳，最後是鯨尾。本頁只畫 A 到 D 區，鳥居和神社請到全園漫遊看。北側為十二佃路。', 'The lake is the head. Then come the two torii and the shrine, the restaurant and the tail. This page draws zones A to D only: see the torii and the shrine in the park walk. Shierdian Road lies to the north.', '湖が頭、次に二つの鳥居と神社、レストラン、最後が尾です。このページは A〜D 区画だけを描きます。鳥居と神社は園内散策で見られます。北は十二佃路です。', '호수가 머리이고, 두 도리이와 신사, 레스토랑, 꼬리 순서입니다. 이 페이지는 A~D 구역만 그립니다. 도리이와 신사는 공원 산책에서 볼 수 있습니다. 북쪽은 십이전로입니다.']);
    say(7, PLACES[6].n, PLACES[6].d); Object.assign(A.views[7], {eye: [90, 20, 13], aim: [140, 82, 17], lens: 27});
    say(8, ['水岸', 'Waterfront', '水辺', '물가'], ['從池岸望向餐廳。兩座鳥居和神社就在這一段，本頁沒有畫，請到全園漫遊看。', 'From the shore towards the restaurant. The two torii and the shrine stand here. This page does not draw them: see the park walk.', '池の岸からレストランを望みます。二つの鳥居と神社はこの間にありますが、このページには描いていません。園内散策で見られます。', '못가에서 레스토랑을 바라봅니다. 두 도리이와 신사가 이 사이에 있지만 이 페이지에는 그리지 않았습니다. 공원 산책에서 볼 수 있습니다.']);
  }

  /* in the page itself: the notes, and /park/?at=tail opens at one of the seven places */
  function ready() {
    const canvas = document.getElementById('scene'); if (!canvas || !MINE.test(location.pathname) || /flight/.test(location.pathname)) return;
    const want = new URLSearchParams(location.search).get('at'); let n = 0;
    const wait = setInterval(() => {if (api() && api().ready) {clearInterval(wait); notes(canvas); if (want) {fly(want); root.querySelector('.key').click(); const i = PLACES.findIndex(p => p.id === want); if (i >= 0) tell(i);} if (api().refresh) api().refresh();} else if (++n > 600) clearInterval(wait);}, 200);
  }

  window.khWhale = {TAIL, PLACES, SITE, tail, into, parts, park, tour, whole, pose, seen, bytes, draws: f => {draw = f;}, li};
  if (AD.test(location.pathname) && typeof window.makeRenderer === 'function') zones(); else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
