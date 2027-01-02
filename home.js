/* KUNHAI home: entrance tabs, whale comparison, zone strip and the auto tour.
   Every sentence is written once in Traditional Chinese; i18n.js swaps it using the rows below. */
(() => {
'use strict';
const T=[
['自動導覽','Auto tour','自動ガイド','자동 안내'],['全園漫遊','Park walk','園内散策','공원 산책'],['3D 步行與飛行','Walk or fly in 3D','3D で歩く・飛ぶ','3D로 걷고 날기'],
['看園區','See the park','園内を見る','공원 보기'],['看圖面','Drawings','図面を見る','도면 보기'],['開會討論','Meetings','会議と協議','회의와 논의'],['網站入口','Entrances','入口','입구'],
["18 站導覽","18-stop tour","18 地点ツアー","18개 지점 투어"],['兩分鐘影片導覽','Two-minute film','2分の映像で一周','2분 영상으로 한 바퀴'],['水岸長鏡頭','Waterfront film','水辺の長回し','수변 롱테이크'],['四分鐘無聲電影','Four silent minutes','4分の無声映像','4분 무성 영상'],
['從地球飛到基地','Fly from Earth to site','地球から敷地へ','지구에서 부지까지'],['A 到 J 分區看圖','Zones A to J','A〜J を区画別に','A~J 구역별 도면'],['全區空間審查','Spatial review','全体空間レビュー','전체 공간 검토'],['6DoF 看模型','6DoF site model','6DoF で模型を見る','6DoF 모델 보기'],
['爆炸圖與 BIM','Exploded view, BIM','分解図と BIM','분해도와 BIM'],['拆開餐廳、神社和鯨尾','Take the park’s buildings apart','レストラン・神社・尾を分解','식당·신사·꼬리 분해'],['拆解 A 棟構件','Take Building A apart','A 棟の部材を分解','A동 부재 분해'],['DWG、PDF 原檔','Original DWG and PDF','DWG・PDF 原本','DWG·PDF 원본'],['建築師會議','Architect meeting','建築設計会議','건축 설계 회의'],['逐區看圖與討論','Review zone by zone','区画ごとに協議','구역별 도면 논의'],
['V2-002 業主偏好','V2-002 client preference','V2-002 施主の希望','V2-002 발주자 선호'],['桌上 AR · V3','Tabletop AR · V3','卓上 AR · V3','탁상 AR · V3'],['神社與分區審閱','Shrine and zone review','神社と区域別レビュー','신사 및 구역 검토'],['曲面結構圖庫','Curved structures','曲面構造ライブラリ','곡면 구조 자료'],['全球 27 個案例','27 cases worldwide','世界の 27 事例','세계 27개 사례'],
['A 親子餐廳 3D','A · Restaurant in 3D','A 親子レストラン 3D','A 가족 식당 3D'],['全球鯨魚意象建築','Whale-inspired buildings','世界のクジラ建築','세계의 고래 건축'],['鯤與鵬','Kun and Peng','鯤と鵬','곤과 붕'],['左右對照','Compare','左右で比較','좌우 비교'],['餐廳平面','Floor plan','平面図','평면도'],['選擇視圖','Choose a view','表示を選ぶ','보기 선택'],
['鯤化為鵬，從海面飛向天空。A 棟親子餐廳以鯨魚為形，選「左右對照」看看。','Kun becomes Peng and takes flight. The family restaurant takes its shape from the whale. Choose Compare to see how.','鯤は鵬となり、海から空へ。A 棟の親子レストランはクジラの形です。「左右で比較」をご覧ください。','곤은 붕이 되어 하늘로 날아오릅니다. A동 가족 식당은 고래를 본떴습니다. ‘좌우 비교’를 눌러 보세요.'],
['左邊是鯤，右邊是全區，拖曳中線來比對。從左到右是湖（鯨頭）、第二座鳥居、神社、第一座鳥居、親子餐廳和鯨尾。意象對照，尺寸待確認。','The whale is on the left, the site on the right. Drag the line to compare. From left to right: the lake as the head, the second torii, the shrine, the first torii, the restaurant and the tail. Sizes are to be confirmed.','左が鯤、右が全体です。線を動かして比べます。左から湖（頭）、第二の鳥居、神社、第一の鳥居、親子レストラン、尾びれの順です。寸法は要確認です。','왼쪽은 곤, 오른쪽은 전체 부지입니다. 선을 끌어 비교하세요. 왼쪽부터 호수(머리), 두 번째 도리이, 신사, 첫 번째 도리이, 가족 식당, 꼬리 순입니다. 치수는 확인 중입니다.'],
['七月軸距 84.60 × 31.20 m，橘色為分離尾鰭。按「+」看待確認的議題。','July grid 84.60 × 31.20 m, separate tail in orange. Press + for open issues.','7月の通り芯は 84.60 × 31.20 m。橙色は独立した尾です。「+」で未確認の論点を表示します。','7월 축간 거리 84.60 × 31.20 m, 주황색은 분리된 꼬리입니다. ‘+’를 누르면 미확인 쟁점이 나옵니다.'],
['檢視 A 棟','See Building A','A 棟を見る','A동 보기'],['分區快覽','Zones at a glance','区画一覧','구역 한눈에 보기'],['概念示意，尺寸與位置待建築師確認。','Concept only. Sizes and positions await the architect.','構想図です。寸法と位置は建築士の確認待ちです。','구상도입니다. 치수와 위치는 건축사 확인 대기 중입니다.'],['往左看','Scroll left','左へ','왼쪽으로'],['往右看','Scroll right','右へ','오른쪽으로'],
['更多內容','More','その他','더 보기'],['環池步道與光電','Lake walk and solar (中文)','湖畔の歩道と太陽光（中文）','호숫길과 태양광 (中文)'],['共融遊具','Inclusive play','インクルーシブ遊具','통합 놀이시설'],['回到開場','Back to top','先頭へ戻る','처음으로'],
['廁所 1','Restroom 1','トイレ 1','화장실 1'],['廁所 2','Restroom 2','トイレ 2','화장실 2'],['園區外文名','Kunhai Ecological Learning Park','鯤海自然体験学習公園','쿤하이 생태 체험 교육 공원'],['牌坊','Torii and bell','鳥居と鐘','도리이와 종'],
['全螢幕','Full screen','全画面','전체 화면'],['關閉導覽','Close tour','ガイドを閉じる','안내 닫기'],['概念示意 · 待建築師確認','Concept · awaiting architect','構想図 · 建築士の確認待ち','구상도 · 건축사 확인 대기'],['《莊子・逍遙遊》意象','After Zhuangzi','『荘子』逍遥遊より','《장자》 소요유에서'],['上一站','Previous stop','前へ','이전 지점'],['下一站','Next stop','次へ','다음 지점'],['暫停','Pause','一時停止','일시 정지'],['繼續','Resume','再開','계속'],['重播','Replay','もう一度','다시 보기'],
['一條大魚的故事','It begins with a whale','大きな魚の物語','큰 물고기 이야기'],['北冥有魚，其名為鯤，化而為鳥，其名為鵬。整座園區從這個故事長出來。','In the northern sea lives Kun, who becomes the bird Peng. The whole park grows from this story.','北の海の魚「鯤」は、鳥「鵬」に変わります。園全体がこの物語から生まれました。','북쪽 바다의 물고기 곤은 새 붕이 됩니다. 공원 전체가 이 이야기에서 시작됩니다.'],
['從空中看全區','The park from above','上空から全体を見る','하늘에서 본 전체'],['湖是鯨頭，接著是鳥居、神社和圓弧餐廳，最後是會動的鯨尾。','The lake is the head. The torii, the shrine and the curved restaurant follow, and the moving tail comes last.','湖がクジラの頭。鳥居、神社、アーチ屋根のレストランと続き、最後に動く尾びれがあります。','호수가 고래의 머리입니다. 도리이, 신사, 아치 지붕 식당이 이어지고 끝에 움직이는 꼬리가 있습니다.'],
['A 親子餐廳','A · Family restaurant','A 親子レストラン','A 가족 식당'],['弧形光電屋頂架在細白的分枝拱上，走上台階就是木作入口。','A curved solar roof rests on slender white arches. Steps lead up to the timber entrance.','細く白い枝分かれのアーチが曲面の太陽光屋根を支えます。階段の先が木の入口です。','곡면 태양광 지붕을 가느다란 흰 아치가 받칩니다. 계단을 오르면 목재 입구입니다.'],
['餐廳裡面','Inside the restaurant','レストランの中','식당 내부'],['主廳中間沒有柱子，陽光穿過屋頂，坐著就看得到樹和水。','No columns stand in the main hall. Daylight comes through the roof, with trees and water in view.','中央に柱のない広間です。屋根から光が入り、席から木々と水辺が見えます。','홀 가운데에 기둥이 없습니다. 지붕으로 햇빛이 들고 앉은 자리에서 나무와 물이 보입니다.'],
['會動的鯨尾','The moving tail','動く尾びれ','움직이는 꼬리'],['在餐廳後方。踩單車、盪鞦韆的人點亮它，踩得越多，擺得越大。概念設計，結構待技師核算。','Behind the restaurant. People on bicycles and a swing light it up: the more they pedal, the wider it sways. Concept design, structure still to be checked.','レストランの後ろです。自転車とブランコの人が明かりをともし、こぐほど大きく揺れます。構想段階で、構造は検討が必要です。','식당 뒤에 있습니다. 자전거와 그네를 타는 사람이 불을 밝히고, 많이 밟을수록 크게 흔들립니다. 개념 설계이며 구조는 검토가 필요합니다.'],
['B 極限冒險場','B · Adventure course','B 冒険広場','B 모험 놀이터'],['大屋頂下的攀爬和繩索設施，晴天雨天都能玩。','Climbing and rope play under one large roof, in sun or rain.','大屋根の下に、登り遊具とロープ遊具。晴れでも雨でも遊べます。','큰 지붕 아래 오르기와 로프 시설이 있어 맑은 날도 비 오는 날도 놀 수 있습니다.'],
['C 探索教育場','C · Discovery play','C 探究学習広場','C 탐구 학습장'],['沿著步道一站一站闖關，邊玩邊認識環境。','Challenges line the path, so children learn about nature as they play.','小道に沿って課題に挑み、遊びながら自然を学びます。','길을 따라 과제를 하나씩 풀며 놀면서 자연을 배웁니다.'],
['D 生態教育屋','D · Ecology center','D 生態学習館','D 생태 교육관'],['池邊的一排斜屋頂教室，推開門就能觀察水岸。','A row of steep-roofed classrooms by the water. Open the door and start observing.','池のほとりに並ぶ三角屋根の教室。扉を開ければ水辺の観察が始まります。','연못가에 늘어선 경사 지붕 교실입니다. 문을 열면 바로 물가를 관찰할 수 있습니다.'],
['G 牌坊','G · Torii and bell','G 鳥居と鐘','G 도리이와 종'],['水上的牌坊和踏石，是全區最安靜的一段路。','A gate and stepping stones over the water, the quietest path in the park.','水上の鳥居と飛び石。園内でいちばん静かな道です。','물 위의 문과 디딤돌, 공원에서 가장 조용한 길입니다.'],
['夕陽下的水岸','The shore at sunset','夕暮れの水辺','해 질 녘 물가'],['看完了，接下來換你走進去。3D 園區會自動帶路，也可以隨時自己走。','Now step inside. The 3D park leads the way, and you can take over at any time.','次は中へ。3D の園内を自動で案内します。いつでも自分で歩けます。','이제 직접 들어가 보세요. 3D 공원이 길을 안내하고 언제든 직접 걸을 수 있습니다.'],
['看互動圖面','Open drawings','図面を開く','도면 열기'],['看鯨魚構圖','See the layout','クジラの構図を見る','고래 구도 보기'],['走進 3D 園區','Enter the 3D park','3D 園内へ','3D 공원 들어가기'],['看 3D','View in 3D','3D で見る','3D로 보기'],['看鯨魚建築','See whale buildings','クジラ建築を見る','고래 건축 보기']];
(window.atlasTerms=window.atlasTerms||[]).push(...T);
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],ad=z=>'/worlds/ad/?zone='+z,ek=z=>'/worlds/ek/?zone='+z,W='/worlds/ad/';
const lang=()=>document.documentElement.lang||'zh-Hant',svg=id=>`<svg><use href="#${id}"/></svg>`;
function links(){for(const a of $$('a[href^="/"]')){const u=new URL(a.href);if(u.searchParams.get('lang')!==lang()){u.searchParams.set('lang',lang());a.setAttribute('href',u.pathname+u.search+u.hash)}}}
document.addEventListener('kunhai-language',links);

/* entrance tabs, used up to 1140 px */
const tabs=$$('.tabs button');
function tab(i,focus){tabs.forEach((b,n)=>{b.setAttribute('aria-selected',n===i);b.tabIndex=n===i?0:-1;$('#g'+n).classList.toggle('on',n===i)});if(focus)tabs[i].focus();try{sessionStorage.khTab=i}catch{}}
tabs.forEach((b,i)=>{b.onclick=()=>tab(i);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d)tab((i+d+tabs.length)%tabs.length,true)}});
try{tab(+sessionStorage.khTab>0?1:0)}catch{}

/* top bar turns to glass once the sea has scrolled past */
new IntersectionObserver(([e])=>document.body.classList.toggle('under',e.intersectionRatio<.9),{threshold:[.9]}).observe($('#opening'));


/* whale comparison */
const range=$('.art input'),art=$('.art'),seg=$$('.seg button'),note=$('#note');let mode=-1;
const words=['鯤化為鵬，從海面飛向天空。A 棟親子餐廳以鯨魚為形，選「左右對照」看看。','左邊是鯤，右邊是全區，拖曳中線來比對。從左到右是湖（鯨頭）、第二座鳥居、神社、第一座鳥居、親子餐廳和鯨尾。意象對照，尺寸待確認。','七月軸距 84.60 × 31.20 m，橘色為分離尾鰭。按「+」看待確認的議題。'];
function show(k,v=+seg[k].dataset.p){range.value=v;art.style.setProperty('--p',v+'%');range.setAttribute('aria-valuetext',v+'%');if(k===mode)return;mode=k;
 const b=$('#basin');b.hidden=k!==1;if(k===1&&!b.src)b.src='/pic/all.webp';art.classList.toggle('pair',k===1);
 $$('.pin').forEach(p=>p.hidden=k!==2);seg.forEach((s,i)=>s.setAttribute('aria-pressed',i===k));note.textContent=words[k];
 if(k===2){const a=document.createElement('a');a.href='/review/#whale';a.textContent='檢視 A 棟';note.append(' ',a);links()}}
range.oninput=()=>show(1,+range.value);seg.forEach((b,i)=>b.onclick=()=>show(i));$$('.pin').forEach(p=>p.onclick=()=>$('#talkbox').showModal());show(0);
$('#talkbox').onclick=e=>{if(e.target===e.currentTarget)e.currentTarget.close()};

/* zone strip */
const strip=$('.strip');
for(const [z,n,img] of [['A','親子餐廳','/park/entrance.webp'],['B','極限冒險場',W+'B.webp'],['C','探索教育場',W+'C.webp'],['D','生態教育屋',W+'D.webp'],...'E園區管理室,F紀念品販賣部,G牌坊,H廁所 1,I廁所 2,J團康活動區'.split(',').map(s=>[s[0],s.slice(1),'/worlds/ek/'+s[0]+'.jpg'])]){
 const a=document.createElement('a');a.href=z<'E'?ad(z):ek(z);a.innerHTML=`<img loading="lazy" decoding="async" alt="" src="${img}"><span><b translate="no">${z}</b><em style="font-style:normal">${n}</em></span>`;strip.append(a)}
const ends=()=>{$('#zl').disabled=strip.scrollLeft<8;$('#zr').disabled=strip.scrollLeft>strip.scrollWidth-strip.clientWidth-8};
for(const [b,d] of [['#zl',-1],['#zr',1]])$(b).onclick=()=>strip.scrollBy({left:d*strip.clientWidth*.7,behavior:'smooth'});
strip.addEventListener('scroll',ends,{passive:true});addEventListener('resize',ends);ends();

/* auto tour. The progress bar's CSS animation is the only clock, so pausing it pauses everything. */
const S=[
['/kun.webp','一條大魚的故事','北冥有魚，其名為鯤，化而為鳥，其名為鵬。整座園區從這個故事長出來。','看鯨魚建築','/review/whale-architecture/','《莊子・逍遙遊》意象','70% 55%'],
['/pic/all.webp','從空中看全區','湖是鯨頭，接著是鳥居、神社和圓弧餐廳，最後是會動的鯨尾。','看鯨魚構圖','/whale/','','50% 50%'],
['/park/entrance.webp','A 親子餐廳','弧形光電屋頂架在細白的分枝拱上，走上台階就是木作入口。','看 3D',ad('A'),'','52% 70%'],
[W+'A-inside.webp','餐廳裡面','主廳中間沒有柱子，陽光穿過屋頂，坐著就看得到樹和水。','看 3D',ad('A'),'','70% 60%'],
['/pic/tail.webp','會動的鯨尾','在餐廳後方。踩單車、盪鞦韆的人點亮它，踩得越多，擺得越大。概念設計，結構待技師核算。','看 3D','/park/?at=tail','','60% 40%'],
[W+'B.webp','B 極限冒險場','大屋頂下的攀爬和繩索設施，晴天雨天都能玩。','看 3D',ad('B'),'','50% 50%'],
[W+'C.webp','C 探索教育場','沿著步道一站一站闖關，邊玩邊認識環境。','看 3D',ad('C'),'','60% 50%'],
[W+'D.webp','D 生態教育屋','池邊的一排斜屋頂教室，推開門就能觀察水岸。','看 3D',ad('D'),'','40% 60%'],
['/worlds/ek/G.jpg','G 牌坊','水上的牌坊和踏石，是全區最安靜的一段路。','看 3D',ek('G'),'','50% 60%'],
['/pic/sunset.webp','夕陽下的水岸','看完了，接下來換你走進去。3D 園區會自動帶路，也可以隨時自己走。','走進 3D 園區','/park/?from=home&tour=1','','62% 40%']];
const G=$('#guide'),reel=$('.reel'),ticks=$('.ticks');let at=-1,ended=false;
ticks.innerHTML='<i></i>'.repeat(S.length);const bars=[...ticks.children];
const load=i=>{if(!S[i])return null;let m=S[i].img;if(!m){m=S[i].img=new Image;m.alt='';m.decoding='async';m.src=S[i][0];const f=parseFloat(S[i][6])/100;m.style.setProperty('--o',S[i][6]);m.style.setProperty('--a',Math.max(0,f-.3).toFixed(2));m.style.setProperty('--b',Math.min(1,f+.3).toFixed(2));m.className=i%2?'back':'';reel.append(m)}return m};
const label=()=>{$('#gs span').textContent=ended?'重播':G.classList.contains('hold')?'繼續':'暫停';$('#gs').setAttribute('aria-label',$('#gs span').textContent)};
const hold=on=>{G.classList.toggle('hold',on);label()};
function step(i,paused){
 i=Math.max(0,Math.min(S.length-1,i));at=i;ended=false;const s=S[i],m=load(i);
 S.forEach((x,n)=>{if(!x.img||n===i)return;x.img.classList.remove('on');if(Math.abs(n-i)>1){x.img.remove();x.img=null}});
 m.classList.remove('cam');bars.forEach((b,n)=>b.className=n<i?'done':'');void m.offsetWidth;m.classList.add('on','cam');
 const run=()=>{if(at===i)bars[i].className='now'};if(m.complete)run();else{m.onload=run;m.onerror=run}
 $('#gn').textContent=String(i+1).padStart(2,'0')+' / '+S.length;$('#gtag').textContent=s[5]||'概念示意 · 待建築師確認';$('#gt').textContent=s[1];$('#gd').textContent=s[2];
 const a=$('#go2');a.href=s[4];a.firstElementChild.textContent=s[3];links();$('#gp').disabled=!i;$('#gq').disabled=i===S.length-1;
 hold(!!paused);load(i+1);if(G.open)history.replaceState({khTour:i},'');
}
ticks.addEventListener('animationend',()=>{if(at<S.length-1)step(at+1);else{bars[at].className='done';ended=true;hold(true)}});
function start(i=0,paused){if(!G.open){if(!history.state||history.state.khTour==null)history.pushState({khTour:i},'');G.showModal();document.documentElement.style.overflow='hidden'}step(i,paused);$('#gs').focus({preventScroll:true})}
function shut(){if(document.fullscreenElement)document.exitFullscreen();G.close();hold(true);document.documentElement.style.overflow=''}
const quit=()=>{if(history.state&&history.state.khTour!=null)history.back();else shut()};
addEventListener('popstate',e=>{const n=e.state&&e.state.khTour;if(n==null){if(G.open)shut()}else if(!G.open)start(n,true)});
$('#guideEntry').onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();start()};
$('#play').onclick=()=>start();$('#gx').onclick=quit;$('#gp').onclick=()=>step(at-1,G.classList.contains('hold')&&!ended);$('#gq').onclick=()=>step(at+1,G.classList.contains('hold'));
$('#gs').onclick=()=>ended?step(0):hold(!G.classList.contains('hold'));
G.addEventListener('cancel',e=>{e.preventDefault();quit()});
G.addEventListener('keydown',e=>{const k=e.key;if(k==='ArrowRight'&&at<S.length-1)step(at+1,G.classList.contains('hold'));else if(k==='ArrowLeft'&&at)step(at-1,G.classList.contains('hold')&&!ended);else if(k===' '&&!/^(BUTTON|A)$/.test(e.target.tagName)){e.preventDefault();$('#gs').click()}});
let sx=null;reel.parentNode.addEventListener('touchstart',e=>{sx=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
G.addEventListener('touchend',e=>{if(!sx)return;const t=e.changedTouches[0],dx=t.clientX-sx[0],dy=t.clientY-sx[1];sx=null;if(Math.abs(dx)>48&&Math.abs(dx)>1.5*Math.abs(dy)){const n=at+(dx<0?1:-1);if(S[n])step(n,G.classList.contains('hold')&&!ended)}},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.open&&!ended)hold(true)});
if(document.fullscreenEnabled){const f=$('#gfull');f.hidden=false;f.onclick=()=>document.fullscreenElement?document.exitFullscreen():G.requestFullscreen().catch(()=>{})}
const q=new URLSearchParams(location.search);if(history.state&&history.state.khTour!=null)start(history.state.khTour,true);else if(q.get('tour')==='1'){q.delete('tour');history.replaceState(null,'',location.pathname+(q.size?'?'+q:'')+location.hash);start();}

/* same address, always the newest version */
const V=$('meta[name=kh-version]').content;let left=0;
document.addEventListener('visibilitychange',async()=>{if(document.hidden){left=Date.now();return}if(G.open||!left||Date.now()-left<30000)return;
 try{const t=await(await fetch('/',{cache:'no-store'})).text(),v=/kh-version" content="([\d.]+)/.exec(t);if(v&&v[1]!==V)location.reload()}catch{}});
})();
