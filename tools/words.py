ORDER=['由西往東依序是湖（鯨頭）、第二座鳥居、神社、第一座鳥居、親子餐廳和鯨尾。','From west to east: the lake as the head, the second torii, the shrine, the first torii, the restaurant and the tail.','西から東へ、湖（頭）、第二の鳥居、神社、第一の鳥居、親子レストラン、尾びれの順です。','서쪽에서 동쪽으로 호수(머리), 두 번째 도리이, 신사, 첫 번째 도리이, 가족 레스토랑, 꼬리 순입니다.']
TBC=['尺寸待確認。',' Sizes are to be confirmed.','寸法は要確認です。',' 치수는 확인 중입니다.']
TAIL=['會動的鯨尾','The moving tail','動く尾びれ','움직이는 꼬리']
TAILD=['編織鯨尾立在餐廳後面，踩單車、盪鞦韆的人讓它擺動、發光。概念設計，結構待技師核算。','A woven tail stands beyond the restaurant. People on bicycles and a swing make it sway and glow. Concept design: an engineer still has to check the structure.','レストランの後ろに立つ、編み目の尾びれです。自転車とブランコの人の力で揺れて光ります。構想段階で、構造は技術者の検討が必要です。','식당 뒤에 서는, 엮어 만든 꼬리입니다. 자전거와 그네를 타는 사람이 흔들리고 빛나게 합니다. 개념 설계이며 구조는 기술사 검토가 필요합니다.']
plus=lambda *a:[''.join(x) for x in zip(*a)]
R=[]
def r(new,*olds):
    for o in olds:
        for a,b in zip(o,new):
            if a: R.append((a,b))
r(plus(ORDER,TBC),
 ['滯洪池、預留空地、親子餐廳、獨立翹尾依序排列。地標高度待定。','The basin, open ground, family restaurant and freestanding tail appear in sequence. Landmark height is undecided.','調整池、空地、親子レストラン、独立した尾びれの順です。高さは未定です。','저류지, 빈터, 가족 레스토랑, 독립된 꼬리 조형물 순입니다. 높이는 미정입니다.'],
 ['由左至右是部分滯洪池、預留空地、親子餐廳與獨立翹尾。雕塑造型與間距待核。','From left to right, part of the basin, open ground, the restaurant and a freestanding tail. Sculpture and spacing are provisional.','左から調整池の一部、空地、レストラン、独立した尾びれ。彫刻の形状と離隔は未確定です。','왼쪽부터 저류지 일부, 빈터, 레스토랑, 독립된 꼬리 조형물입니다. 형태와 간격은 미정입니다.'],
 ['由左至右依序看四段空間。留白及獨立裝置的尺寸與位置待核。','','',''])
r(plus(['整座園區是一隻鯨魚｜','The whole park is one whale · ','園全体が一頭のクジラ｜','공원 전체가 한 마리 고래｜'],ORDER),
 ['現行概念鳥瞰｜池 → 空地 → 餐廳 → 獨立翹尾。地標高度待定。','Current concept · Basin → open ground → restaurant → separate tail. Height pending.','現案の鳥瞰図｜池 → 空地 → レストラン → 独立した尾びれ。高さ未定。','현안 조감도｜저류지 → 빈터 → 레스토랑 → 독립된 꼬리 조형물. 높이 미정.'],
 ['現行概念鳥瞰｜池 → 空地 → 餐廳 → 獨立翹尾。地標高度待定。18 站為早期導覽。','Current concept · Basin → open ground → restaurant → separate tail. Height pending. The 18 stops show an earlier design.','現案の鳥瞰図｜池 → 空地 → レストラン → 独立した尾びれ。高さ未定。18地点の案内は初期案です。','현안 조감도｜저류지 → 빈터 → 레스토랑 → 독립된 꼬리 조형물. 높이 미정. 18개 지점은 초기안입니다.'])
r(['從鯨頭看到鯨尾','From head to tail','クジラの頭から尾まで','고래 머리에서 꼬리까지'],['翹尾與屋頂','The tail beyond the roof','屋根と独立した尾びれ','지붕과 독립된 꼬리지느러미'])
r(['湖、鳥居、神社、圓拱餐廳和鯨尾的新構圖','The layout: lake, torii, shrine, curved restaurant and tail','湖、鳥居、神社、レストランと尾びれの構図','호수, 도리이, 신사, 식당과 꼬리의 구도'],['水池、入口空地、圓拱餐廳及東側獨立金色鯨尾','Pond, open ground, restaurant and free-standing gold fluke','池、空地、レストラン、独立した金色の尾びれ','연못, 공터, 식당과 독립 금빛 꼬리'])
r(['由西至東　／　湖、第二座鳥居、神社、第一座鳥居、親子餐廳、鯨尾','West to east · Lake, second torii, shrine, first torii, restaurant, tail','西から東へ・湖、第二の鳥居、神社、第一の鳥居、レストラン、尾びれ','서쪽부터 호수, 두 번째 도리이, 신사, 첫 번째 도리이, 식당, 꼬리'],['由西至東　／　滯洪池、空地、親子餐廳、獨立鯨尾','West to east · Detention pond, open ground, family restaurant, separate fluke','西から東へ・調整池、空地、親子レストラン、独立した尾びれ','서쪽부터 저류지, 공터, 가족 식당, 독립 꼬리'])
r(['餐廳採業主指定的連續白色圓拱與半透明光電屋面。鯨尾在餐廳東側，和湖分在兩端，踩單車、盪鞦韆的人讓它擺動、發光。概念設計，結構待技師核算。','White arches support a translucent solar roof. The tail stands east of the restaurant, at the far end from the lake. People on bicycles and a swing make it sway and glow. Concept design: an engineer still has to check the structure.','白い連続アーチと半透明の太陽光屋根を提案。尾びれはレストランの東、湖と反対の端に立ち、自転車とブランコの人の力で揺れて光ります。構想段階で、構造は技術者の検討が必要です。','흰 아치와 반투명 태양광 지붕을 제안합니다. 꼬리는 식당 동쪽, 호수 반대편 끝에 서며 자전거와 그네를 타는 사람이 흔들리고 빛나게 합니다. 개념 설계이며 구조는 기술사 검토가 필요합니다.'],
 ['餐廳採業主指定的連續白色圓拱與半透明光電屋面。獨立金色鯨尾位於餐廳東側，與池分居兩側。尾高、實際距離與接合細節待確認。','White arches support a translucent solar roof in the design. The gold fluke stands east of the restaurant, opposite the pond. Height, distances and connections are open.','白い連続アーチと半透明の太陽光屋根を提案。金色の尾びれはレストランの東、池と反対側に独立。高さ、距離、接合は未確定。','흰 아치와 반투명 태양광 지붕을 제안합니다. 금빛 꼬리는 연못 반대편 식당 동쪽에 따로 섭니다. 높이와 거리, 접합은 미정입니다.'])
r(['從池岸到親子餐廳之間是鳥居和神社，從 A 前庭支線接入主環線。車行入口和北簷下方淨空待核。','The torii and the shrine stand between the pond and the restaurant. Join the loop via the A spur. Check vehicle access and north eave clearance.','池とレストランの間に鳥居と神社があります。A 前庭の支線から周回路へ。車路と北軒下の有効空間は要確認。','연못과 식당 사이에 도리이와 신사가 있습니다. A 앞마당 지선으로 진입합니다. 차량 진입과 북쪽 처마 아래 여유 공간은 확인이 필요합니다.'],
 ['保留池岸與親子餐廳之間的空地，從 A 前庭支線接入主環線。車行入口和北簷下方淨空待核。','Keep open ground between the pond and restaurant. Join the loop via the A spur. Check vehicle access and north eave clearance.','池とレストランの間は空地のまま。A 前庭の支線から周回路へ。車路と北軒下の有効空間は要確認。','연못과 식당 사이 공터를 남기고 A 앞마당 지선으로 진입합니다. 차량 진입과 북쪽 처마 아래 여유 공간은 확인이 필요합니다.'])
r(['新構圖','The layout','新しい構図','새 구도'],['翹尾鳥瞰','','',''])
r(plus(['整座園區的鯨魚構圖。','The park laid out as one whale. ','園全体のクジラの構図。','공원 전체의 고래 구도. '],ORDER),['滯洪池、A 餐廳及右側翹起的金色鯨尾裝置構想。','The basin, restaurant A and the proposed raised golden tail on the right.','調整池、A レストランと右側に立ち上がる金色の鯨の尾の構想。','유수지와 A 레스토랑, 오른쪽에 세운 황금 고래 꼬리 조형물 구상.'])
r(plus(['過去的鉛筆側稿，現在的鯨尾已經不同。','An earlier pencil study. The tail has changed since. ','過去の鉛筆画です。現在の尾びれは異なります。','이전 연필 스케치입니다. 지금 꼬리는 다릅니다. ']),['鉛筆側稿呈現池岸、餐廳與翹尾裝置的相對位置。','Pencil study of the shoreline, restaurant and raised tail.','水際、レストラン、鯨の尾の位置関係を描いた鉛筆画。','물가와 레스토랑, 고래 꼬리 조형물의 상대적 위치를 그린 연필 스케치.'])
r(plus(['鳥瞰圖中，','In the aerial view: ','鳥瞰図では、','조감도: '],[ORDER[0],ORDER[1],ORDER[2],ORDER[3]],['概念示意，尺寸待確認。',' Concept only. Sizes are to be confirmed.','構想図です。寸法は要確認です。',' 개념도이며 치수는 확인 중입니다.']),
 ['鳥瞰圖中，滯洪池勾勒鯨身，金線標出鯨尾意象的親子餐廳。概念示意。A 餐廳位置未核定，鯨尾裝置另案待定。','Aerial view of the whale-shaped detention basin and the tail-inspired family restaurant outlined in gold. Concept only. Restaurant A’s location is unapproved. The whale-tail sculpture is a separate proposal awaiting review.','鳥瞰図では調整池が鯨の胴を描き、金色の線が尾を模した親子レストランを示します。構想図。A レストランの位置は未承認。鯨の尾のオブジェは別案で未定です。','조감도에서 유수지는 고래 몸통을 이루고 금색 선은 꼬리를 형상화한 가족 레스토랑을 표시합니다. 개념도입니다. A 레스토랑 위치는 미승인 상태이며 고래 꼬리 조형물은 별도 제안으로 미정입니다.'])
r(['概念示意，湖是鯨頭，餐廳後方是會動的鯨尾。尺寸待確認。','Concept only. The lake is the head, and the moving tail stands behind the restaurant. Sizes are to be confirmed.','構想図です。湖が頭、レストランの後ろに動く尾びれ。寸法は要確認です。','개념도입니다. 호수가 머리이고 레스토랑 뒤에 움직이는 꼬리가 있습니다. 치수는 확인 중입니다.'],
 ['概念示意。A 餐廳位置未核定，鯨尾裝置另案待定。','Concept only. Restaurant A’s location is unapproved. The whale-tail sculpture is a separate proposal awaiting review.','構想図。A レストランの位置は未承認。鯨の尾のオブジェは別案で未定です。','개념도입니다. A 레스토랑 위치는 미승인 상태이며 고래 꼬리 조형물은 별도 제안으로 미정입니다.'])
r(['湖 · 鯨頭','Lake · head','湖・頭','호수 · 머리'],['滯洪池 · 鯨身','Basin · body','調整池・胴体','저류지 · 몸통'])
r(['餐廳 · 鯨身','Restaurant · body','レストラン・胴体','식당 · 몸통'],['餐廳 · 鯨尾','Restaurant · tail','レストラン・尾','식당 · 꼬리'])
r(['會動的鯨尾在餐廳後方，和湖分在兩端，不接建築。','The moving tail stands beyond the restaurant, at the far end from the lake, apart from the building.','動く尾びれはレストランの後ろ、湖と反対の端に独立して立ちます。','움직이는 꼬리는 식당 뒤, 호수 반대편 끝에 건물과 떨어져 서 있습니다.'],
 ['高聳翹尾位於餐廳遠離水池的一側，與建築分開。','The tall, freestanding tail stands beyond the restaurant, opposite the basin.','独立した高い尾びれはレストランを挟んで池の反対側です。','높이 솟은 독립 꼬리 조형물은 식당을 사이에 두고 저류지 반대편에 있습니다.'])
r(plus(['整座園區是一隻鯨魚。','The whole park is one whale. ','園全体が一頭のクジラです。','공원 전체가 한 마리 고래입니다. '],ORDER),
 ['滯洪池是鯨身。親子餐廳是浮出水面的鯨尾。另設翹起尾巴的裝置藝術，仍待確認。','The detention pond forms the whale’s body. The family restaurant is its tail rising above the water. A separate upturned tail sculpture is still under consideration.','調整池がクジラの体です。親子レストランは水面から現れる尾びれです。尾を跳ね上げた姿のアート作品は別途検討中です。','홍수 조절용 저류지는 고래의 몸통입니다. 가족 식당은 수면 위로 올라온 고래 꼬리입니다. 별도로 꼬리를 치켜든 모습의 조형물은 검토 중입니다.'])
Z=lambda n,*o: r([n,'','',''],*[[x,'','',''] for x in o])
Z('整座園區是一隻鯨魚','鯨身、空地、餐廳與翹尾'); Z('湖  /  鯨頭','滯洪池  /  鯨身'); Z('池岸與前庭  /  鳥居和神社','池岸與前庭  /  保留空地'); Z('鯨尾  /  餐廳後方','獨立翹尾  /  餐廳後方'); Z('鯨尾  /  夜間主景','翹尾  /  夜間主景')
Z(TAILD[0],'原尾板獨立高翹，不接屋頂。位置、角度與高度待核。')
# /meeting/ and /worlds/ad/ keep their texts in other files: changed in the page itself
Z('是否依湖（鯨頭）、第二座鳥居、神社、第一座鳥居、餐廳、鯨尾的順序？','是否依滯洪池鯨身、保留空地、餐廳、獨立翹尾的順序？'); Z('確認湖（鯨頭）→ 第二座鳥居 → 神社 → 第一座鳥居 → 餐廳 → 鯨尾。','確認滯洪池鯨身 → 保留空地 → 餐廳 → 獨立高翹鯨尾。')
Z('新構圖・湖到鯨尾','鳥瞰・留空、餐廳與獨立翹尾'); Z('先看池岸與鳥居，再看餐廳及會動的鯨尾。','先看池岸與留空，再看餐廳及獨立鯨尾。'); Z('池岸與鳥居','池岸與留空'); Z('鯨尾為主景','獨立鯨尾為主景'); Z('會動的鯨尾，概念設計，結構待技師核算。','翹尾裝置的顏色與造型待定。')
Z('滯洪池與餐廳之間是鳥居和神社。','滯洪池與餐廳間須保留開放空地。'); r([TAIL[0],TAIL[1],TAIL[2],TAIL[3]],['獨立高翹鯨尾','Freestanding whale tail','',''],['獨立鯨尾','Freestanding fluke','独立した尾びれ','독립형 고래 꼬리'])
seen={}; out=[]
for a,b in R:
    if a in seen: assert seen[a]==b,(a,b,seen[a]); continue
    seen[a]=b; out.append((a,b))
    assert not set(b)&set('"\'|`\\\n'),b
out.sort(key=lambda x:-len(x[0]))
# share the new texts
news=list(dict.fromkeys(b for _,b in out)); N=[]
for b in news: N.append([b]+[a for a,x in out if x==b])
import json
body=',\n'.join(json.dumps(x,ensure_ascii=False) for x in N)
js='''/* KUNHAI: the old words about the whale (basin = body, open ground, raised tail) become the confirmed layout in every page, in four languages.
   Each row: the new words first, then every old wording they replace. stage.js changes a page's text before it is shown; pages that keep their
   texts in other files (PAGES) are changed while they are open. Write new pages with the new words: this list is only for old ones. See WHALE.md. */
(() => {
'use strict';
const R = [
'''+body+'''
];
const all = R.flatMap(([n, ...o]) => o.map(x => [x, n])).sort((a, b) => b[0].length - a[0].length);
const swap = t => {for (const [o, n] of all) if (t.includes(o)) t = t.split(o).join(n); return t;};
window.khWords = swap;
const PAGES = /^\\/(meeting|worlds\\/ad|park\\/lake)\\/(index\\.html)?$/;
if (!PAGES.test(location.pathname)) return;
const d = document, skip = /^(SCRIPT|STYLE|TEXTAREA)$/;
const one = n => {if (n.nodeType === 3) {if (n.data.trim() && !skip.test(n.parentNode?.nodeName)) {const t = swap(n.data); if (t !== n.data) n.data = t;}} else if (n.nodeType === 1) {for (const k of ['alt', 'title', 'aria-label']) if (n.hasAttribute(k)) {const v = n.getAttribute(k), t = swap(v); if (t !== v) n.setAttribute(k, t);} if (!skip.test(n.nodeName)) n.childNodes.forEach(one);}};
const go = () => {one(d.body); new MutationObserver(l => {for (const m of l) m.type === 'childList' ? m.addedNodes.forEach(one) : one(m.target);}).observe(d.body, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['alt', 'title', 'aria-label']});};
d.readyState === 'loading' ? d.addEventListener('DOMContentLoaded', go) : go();
})();
'''
open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','words.js'),'w',encoding='utf-8').write(js); print(len(js.encode()),len(out),len(N))
