(async()=>{
'use strict'
const $=id=>document.getElementById(id), url=new URL(location.href),q=url.searchParams,langs=['zh-Hant','en','ja','ko'];
const words={
title:['桌上 AR 與空間審閱','Tabletop AR & spatial review','卓上 AR と空間レビュー','탁상 AR 및 공간 검토'],
process:['先看造型、機能和空間體驗。業主確認意向後，再深化圖面並交由專業團隊審查。','Explore form, use and experience. Confirm the design intent with the owner before developing drawings and commissioning technical review.','造形・機能・体験を検討し、施主の意向を確認した後に図面を具体化し、専門家が審査します。','형태와 기능, 공간 경험을 살펴봅니다. 건축주가 방향을 확인한 뒤 도면을 발전시키고 전문가 검토를 받습니다.'],
subject:['神社','Shrine','神社','신사'],
description:['兩張視角，同一座神社。旋轉模型查看金色屋脊、交叉屋谷和後側迴廊。底座寬 32 公分。','One shrine from two views. Rotate the 32 cm tabletop model to inspect the gold ridge, roof valleys and rear gallery.','2 視点から再構成した同じ神社。幅 32 cm の模型を回転し、金色の棟・谷部・背面の回廊を確認できます。','두 시점으로 재구성한 신사 한 채입니다. 폭 32cm 모형을 돌려 금빛 용마루와 지붕 골, 뒤쪽 회랑을 살펴보세요.'],
shrineGo:['開啟神社 3D 與 AR','Explore the shrine in 3D & AR','神社の 3D・AR を開く','신사 3D 및 AR 열기'],
scope:['造型提案 · 業主待確認。實際位置與尺寸未定。已核對檔案格式，V3 實機擺放待測。','Design study awaiting owner review. Location and dimensions are open. Files validated, V3 device placement untested.','施主確認前の造形案。位置・実寸は未確定。ファイル形式は確認済み、V3 の実機配置は未検証です。','건축주 확인 전 디자인 제안입니다. 실제 위치와 치수는 미정이며, 형식 검증을 마쳤으나 V3 실기 배치는 미검증입니다.'],
choose:['分區審閱','Explore by zone','区域別レビュー','구역별 검토'],
approval:['環池步道與收納光電棚供討論。三角屋採螺旋樁的方向已確認，棟別、承載及接合做法待核。','The A-frame study uses the selected helical pile concept. Unit, loads and connections are pending.','スクリュー杭の方針を確認。対象棟、耐力、接合部は要検討です。','스크루 말뚝 방향만 확인되었습니다. 동 선정, 지지력과 접합부는 검토 중입니다.'],
ecoGo:['開啟教育屋 3D 與 AR','Explore D in 3D & AR','D の 3D・AR を開く','D 구역 3D 및 AR 열기'],
ecoNote:['西弧由南起第 5 間為示範選點。比較日夜、剖切與 13 層構件。棟別、標高與無障礙銜接待核。','West arc, fifth from the south for illustration. Study 13 layers, sections and lighting. Unit, elevation and access pending.','西側の南から5棟目は表示例。昼夜、断面と13層を比較。対象棟、高さと動線は未確認です。','서쪽 남단에서 다섯 번째 동은 표시 예시입니다. 주야간, 단면과 13개 층을 비교하세요. 동 선정, 표고 및 접근은 검토 중입니다.'],
ecoParts:['整體模型最長邊約 34 公分。拆解版請見模型頁。實機擺放待測。','Assembled span ≈34 cm. Exploded files on model page. AR placement untested.','最長辺は約34 cm。分解版は模型ページにあります。実機配置は未検証です。','조립 모형 최장변 약 34 cm. 분해 파일은 모형 페이지에서 제공됩니다. 실기기 배치 미검증.'],
cad:['既有 CAD 保留基地與定位基準。建築圖待深化，地界、承載、排水、防洪及通行安全待專業審查。','The existing CAD retains site references. Detailed drawings, boundaries, loads, drainage, flood protection and access safety need professional review.','既存 CAD は敷地と位置の基準です。設計図の詳細化と境界・耐力・排水・治水・通行安全の専門審査が必要です。','기존 CAD는 부지와 위치의 기준입니다. 상세 도면, 경계, 하중, 배수, 홍수 방지 및 통행 안전은 전문가 검토가 필요합니다.'],
lake:['環池步道與光電 ↗','Lake walk & solar ↗','湖畔と太陽光 ↗','호숫길·태양광 ↗'],
desk:['建築師會議 ↗','Architect meeting · 中文 ↗','建築会議 · 中文 ↗','건축 회의 · 中文 ↗'],
library:['原始圖面與下載','Original drawings','図面ダウンロード','원본 도면 다운로드']
}
let lang=langs.includes(q.get('lang'))?q.get('lang'):langs[0],k=/^[A-K]$/.test(q.get('zone'))?q.get('zone'):'A';
const pick=a=>a[langs.indexOf(lang)]
document.documentElement.lang=lang;$('language').value=lang;$('title').textContent=pick(words.title)
try{
 const v=await fetch('/ar/manifest.json?v=310').then(r=>r.json()),a=v.shrine
 if(a.state!=='review-ready'||v.version!=='3.1')throw Error()
 $('iosFile').href=a.ios.url;$('glbFile').href=a.android.url
 function panel(){
 const row=v.zones[k],hold=row.ar==='excluded'
 $('zoneChoice').value=k;
 $('zoneState').textContent=hold?pick(['K 區不納入本期公共遊憩與停車規劃，界線待確認。','K is outside this phase of public recreation and parking planning. Boundary pending.','K は今期の公共レクリエーション・駐車計画の対象外。境界は未確認です。','K는 이번 공공 휴양·주차 계획에서 제외됩니다. 경계는 확인 중입니다.']):k+'   /   '+pick(['桌上 AR 待更新。下方可核對既有圖面、場景與全園定位。','AR update pending. Compare the existing drawings, models and site positions below.','卓上 AR 更新待ち。既存の図面・模型・園内位置を確認できます。','탁상 AR 업데이트 대기 중입니다. 기존 도면과 모형, 단지 내 위치를 비교하세요.'])
 const isD=row.ar==='eco'
 $('dToEco').hidden=!isD
 if(isD){$('dToEco').href=$('ecoGo').href;$('dToEco').textContent=v.eco.title[lang]+' · 3D / AR ↗'
 $('zoneState').textContent=pick(words.ecoNote)}else $('dToEco').removeAttribute('href')
 const off=pick(['未開放','Unavailable','未公開','미개방'])
 const opts=[['to2d','drawing',['圖面基準','Drawings','基準図面','기준 도면']],['to3d','orbit',['旋轉場景','Orbit model','回転模型','모형 회전']],['to6','fly',['全園自由漫遊','Park free flight','園内自由移動','공원 자유 비행']]]
 for(const [id,type,name] of opts){const a=$(id),path=row[type];if(path){a.href=path.replace('{lang}',lang);a.removeAttribute('aria-disabled')}else{a.removeAttribute('href');a.setAttribute('aria-disabled','true')}a.querySelector('span').textContent=path?pick(name):off}
 $('registration').textContent=hold?'':pick(['6DoF 依基地圖上的分區定位點進入全園場景。高程和室內動線待核，現場通行條件未驗證。','6DoF starts at the zone marker on the site plan. Elevations and indoor routes are pending. Site access remains unverified.','6DoF は敷地図の区域マーカーから開始します。高低差・屋内動線・現場の通行条件は未確認です。','6DoF는 배치도 구역 표시에서 시작합니다. 높이와 실내 동선, 실제 통행 여건은 미확인입니다.'])
 $('desk').href='/meeting/?zone='+(hold?'S':k)
 const from=q.get('from'),routes={meeting:[$('desk').getAttribute('href'),['返回會議','Meeting','会議に戻る','회의로']],review:['/review/?lang='+lang+'#'+(hold?'site':k),['返回圖面','Drawings','図面に戻る','도면으로']],downloads:['/downloads/?lang='+lang+'#ar-zones',['返回下載','Downloads','ダウンロード','다운로드']]},back=Object.hasOwn(routes,from)?routes[from]:['/directory/?lang='+lang,['網站目錄','Directory','目次','목차']]
 $('prev').href=back[0];$('prev').textContent='← '+pick(back[1])
 }
 function update(){
 document.documentElement.lang=lang;$('language').value=lang
 for(let key in words)$(key).textContent=pick(words[key])
 $('zoneChoice').replaceChildren(...Object.keys(v.zones).map(key=>new Option(key+'　'+v.zones[key].label[lang],key)))
 $('lake').href='/park/lake/?lang='+lang;$('library').href='/downloads/?lang='+lang+'#ar-zones'
 $('ecoTitle').textContent=v.eco.title[lang];$('ecoGo').href=v.eco.page+'?lang='+lang+'&view=0';$('ecoIos').href=v.eco.variants.whole.ios.url;$('ecoGlb').href=v.eco.variants.whole.android.url
 $('shrineGo').href=a.page+'?lang='+lang+'&from=ar';panel()
 }
 update()
 $('language').onchange=e=>{lang=e.target.value;q.set('lang',lang);history.replaceState(null,'',url);update()}
 $('zoneChoice').onchange=e=>{k=e.target.value;q.set('zone',k);url.hash='zones';history.replaceState(null,'',url);panel()}
 $('language').disabled=false;$('zoneChoice').disabled=false;delete document.body.dataset.loading
 if(url.hash==='#zones')requestAnimationFrame(()=>$('zones').scrollIntoView())
}catch(e){$('error').hidden=false;$('error').querySelector('a').href='/ar/shrine-codex/?lang='+lang}
})()
