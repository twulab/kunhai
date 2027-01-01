/* KUNHAI · lakeside concepts, v3. Existing projected review lines and component models are unchanged. */
(()=>{
'use strict'
const source=window.khEdit
window.khEdit=(html,path)=>{
 if(source)html=source(html,path)
 if(!/\/park\/lake\/(?:index\.html)?$/.test(path)||!html.includes('id="trace"'))return html
 const i=Math.max(0,['zh-Hant','en','ja','ko'].indexOf(new URLSearchParams(location.search).get('lang')))
 const t=v=>v.split('|')[i]
 const copy=words().trim().split('\n').map(row=>row.split('|'))
 
 const lang=['zh-Hant','en','ja','ko'][i]
 const before=html.indexOf('<header>'), end=html.indexOf('<script id="geo"'), after=html.indexOf('</script>',end)
 if(before<0||end<0||after<0)return html
 function translate(s){
  if(!i)return s
  const m=new Map(copy.map(r=>[r[0],r[i]]))
  const pattern=[...m.keys()].sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^$(){}\[\]\\|]/g,"\\$&")).join('|')
  return s.replace(new RegExp(pattern,'g'),k=>m.get(k)||k)
 }
 const core=translate(html.slice(before,end)), tail=translate(html.slice(after))
 const styles='<style>'+style()+'</style>'
 let head=html.slice(0,before).replace('<html lang="zh-Hant">','<html lang="'+lang+'">').replace('</head>',styles+'</head>').replace('鯤海｜環池步道與光電遮蔭',t('鯤海｜環池步道與光電遮蔭|KUNHAI|KUNHAI|KUNHAI'))
 if(i)head=head.replace('<title>KUNHAI</title>','<title>KUNHAI · '+t('環池步道|Lakeside walk|池畔の遊歩道|수변 산책로')+'</title>')
 const run='<script>('+shore.toString()+')('+i+')</'+'script>'
 return head+core.replace('環池步道研究　V2.0','環池步道研究　V3.0')+html.slice(end,after)+tail.replace('</body>',run+'</body>')
}
function shore(i){
 'use strict'
 const t=v=>v.split('|')[i],$=id=>document.getElementById(id)
 const map=$('trace'),frame=map.parentNode, panel=frame.parentNode, marker=map.querySelector('polygon[stroke="#104c43"]')
 if(!marker || !window.lake)return
 const ns='http://www.w3.org/2000/svg'
 const sv=(node,tag,attrs={})=>{const e=document.createElementNS(ns,tag); for (const key in attrs)e.setAttribute(key,attrs[key]); node.append(e); return e}
 const stations=[
  [4,t('前庭|Court|前庭|앞마당'),t('餐廳前庭留白|Keep the forecourt clear|前庭の余白を残す|식당 앞마당 비우기'),t('保留池岸與親子餐廳之間的空地，從 A 前庭支線接入主環線。車行入口和北簷下方淨空待核。|Keep open ground between the pond and restaurant. Join the loop via the A spur. Check vehicle access and north eave clearance.|池とレストランの間は空地のまま。A 前庭の支線から周回路へ。車路と北軒下の有効空間は要確認。|연못과 식당 사이 공터를 남기고 A 앞마당 지선으로 진입합니다. 차량 진입과 북쪽 처마 아래 여유 공간은 확인이 필요합니다.')],
  [11,t('北岸|North|北岸|북안'),t('北岸遮蔭 01|North shade 01|北岸の日よけ 01|북안 그늘막 01'),t('沿岸前往西側。遮棚下預留短暫休息位置，嬰兒車和輪椅的通路保持暢通。淨寬與轉彎空間待核。|Follow the west bank. Keep short breaks under cover clear of the stroller and wheelchair route. Verify turning room and width.|西岸へ。日陰での小休憩はベビーカーと車椅子の動線外に。幅員と転回空間は要確認。|서안으로 이어집니다. 휴식 자리는 유모차와 휠체어 동선에서 분리합니다. 유효 폭과 회전 공간은 미확정입니다.')],
  [26,t('示範棚|Canopy|実演棚|차양'),t('南岸示範棚 02|South canopy 02|南岸の実演棚 02|남안 시범 차양 02'),t('比較五片光電板展開與收納時的遮蔭。新棚柱尚未納入碰撞檢查，柱邊與濱水動線須現場核對。|Compare five panels deployed and stacked. New columns are outside the collision model. Verify clearances at columns and along the bank.|パネル 5 枚の展開と収納を比較。新設柱は衝突判定の対象外。柱まわりと岸辺は現地照合が必要です。|패널 5장의 전개와 수납을 비교합니다. 새 기둥은 충돌 검사에 미포함입니다. 기둥과 물가 동선은 현장 확인이 필요합니다.')],
  [31,t('親子|Family|親子|가족'),t('放射廣場・親子停留|Family pause at the plaza|広場で親子の休憩|광장 가족 쉼터'),t('提議座位朝向孩子，嬰兒車停在通路外。此處仍有池岸交疊與 B 上方構件，休息區位置和護欄待審。|Face seats toward children and park strollers off the route. Shore conflicts and overhead B elements remain. Review siting and edge protection.|子どもを見守る席と通路外のベビーカー置き場を提案。岸の重なりと B の上部構造があり、場所と転落防止は要検討。|아이를 바라보는 좌석과 통로 밖 유모차 자리를 제안합니다. 수변 중첩과 B 상부 부재가 있어 위치와 난간 검토가 필요합니다.')],
  [36,t('回程|Return|復路|복귀'),t('遮棚 03・教育屋回程|Return via canopy 03|日よけ 03 から戻る|차양 03 경유 복귀'),t('沿第三座棚轉往教育屋，再接回 A 支線。地坪接縫、濕滑、排水和夜間轉角辨識列入檢討。|Continue past the learning houses to the A spur. Review joints, wet grip, drainage and turn visibility at night.|学習棟を経て A 支線に戻ります。目地、濡れた路面、排水、夜間の曲がり角の視認性を検討。|교육동을 지나 A 지선으로 돌아갑니다. 이음매, 젖은 노면, 배수와 야간 모퉁이 시인성을 검토합니다.')]
 ]
 const box=document.createElement('div'); box.id='khLake'
 const night=t('夜間導引|Night guide|夜間案内|야간 유도'),day=t('日間|Day|昼間|주간')
 const run=t('沿線預覽|Trace loop|経路再生|경로 재생'),pause=t('暫停|Pause|一時停止|일시 정지')
 const pathName=t('沿線停留與照明概念|Stop and lighting concepts|休憩と照明の提案|쉼터와 조명 구상')
 box.innerHTML='<div class="khControls"><div class="khDay"><button id="khDay" aria-pressed="true">'+day+'</button><button id="khNight" aria-pressed="false">'+night+'</button></div><button id="khRun" aria-pressed="false">'+run+'</button></div><div class="khStations" role="group" aria-label="'+pathName+'">'+stations.map((s,i)=>'<button data-stop="'+i+'">'+s[1]+'</button>').join('')+'</div><div class="khMeta" aria-live="polite"><strong id="khHeading"></strong><p id="khDetail"></p></div><p class="khLamp" id="khLamp" hidden>'+t('夜間照明構想　低位遮光導引轉角，親子停留區採暖光，水面側減光避擾。光點僅示意分區，燈位、照度與生態影響待核。|Night concept · Shielded low lights at turns, a warm rest area and less light toward water. Indicative only. Fixtures, lux and ecology need review.|夜間案 · 曲がり角は遮光した低い灯り、休憩は暖色、水面側は減光。光点は区分の目安で、灯具位置、照度と生態への影響は要確認。|야간 구상 · 모퉁이는 낮은 차광등, 쉼터는 따뜻한 빛, 수면 쪽은 감광합니다. 광점은 개념 표시로 위치와 조도, 생태 영향은 미확정입니다.')+'</p>'
 panel.append(box)
 const nodes=[...box.querySelectorAll('[data-stop]')]
 const points=Array.from({length:marker.points.numberOfItems},(_,i)=>{let p=marker.points.getItem(i);return [p.x,p.y]})
 if(points.length!==66){box.remove();return}
 const seq=points.slice(4).concat(points.slice(0,4),[points[4]])
 const curve=sv(map,'polyline',{points:seq.map(x=>x.join(',')).join(' '),fill:'none',stroke:'none','pointer-events':'none'})
 const lamps=sv(map,'g',{'pointer-events':'none','aria-hidden':'true',class:'khLights'})
 const defs=sv(lamps,'defs'), grad=sv(defs,'radialGradient',{id:'khAmber'})
 sv(grad,'stop',{offset:0,'stop-color':'#fff4c4','stop-opacity':'.82'})
 sv(grad,'stop',{offset:1,'stop-color':'#ffb65b','stop-opacity':0})
 const len=curve.getTotalLength()
 const along=[0]
 for(let k=1;k<seq.length;k++)along.push(along[k-1]+Math.hypot(seq[k][0]-seq[k-1][0],seq[k][1]-seq[k-1][1]))
 const offsets=stations.map(s=>along[s[0]-4]/along.at(-1))
 for(const [x,y] of [...map.querySelectorAll('circle[r="20"]')].slice(0,4).map(c=>[c.getAttribute('cx'),c.getAttribute('cy')]))sv(lamps,'circle',{cx:x,cy:y,r:111,fill:'url(#khAmber)'})
 const track=sv(map,'g',{'aria-hidden':'true','pointer-events':'none'})
 sv(track,'circle',{r:51,fill:'#fff',opacity:'.33'})
 sv(track,'circle',{r:31,fill:'#083e39',stroke:'#fff', 'stroke-width':7})
 sv(track,'circle',{r:14,fill:'#ffc685'})
 let ix=-1,frac=0,running=false,stamp=0,raf,visible=true
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function showLines(){if(map.hasAttribute('hidden'))$('overlayBtn').click()}
 function progress(v){
  frac=v
  const p=curve.getPointAtLength(v*len)
  track.setAttribute('transform','translate('+p.x+' '+p.y+')')
  let next=0
  offsets.forEach((start,j)=>{if(v>=start)next=j})
  if(next===ix)return
  ix=next
  nodes.forEach((node,j)=>node.setAttribute('aria-pressed',''+(j===ix)))
  $('khHeading').textContent=stations[ix][2];$('khDetail').textContent=stations[ix][3]
  if(ix===stations.length-1){
   const link=document.createElement('a');link.id='khEco';link.href='/worlds/eco/?lang='+['zh-Hant','en','ja','ko'][i]+'&view=0'
   link.style.cssText='display:flex;min-height:44px;align-items:center;text-decoration:underline;color:inherit;font-weight:650'
   link.textContent=t('三角屋與螺旋樁 · 3D / AR ↗|A-frame & piles · 3D / AR ↗|三角屋と杭 · 3D / AR ↗|삼각형 주택과 말뚝 · 3D / AR ↗')
   $('khDetail').append(link)
  }
 }
 function stop(){running=false;cancelAnimationFrame(raf);$('khRun').setAttribute('aria-pressed','false');$('khRun').textContent=reduced.matches?t('下一站|Next stop|次の地点|다음 지점'):run}
 function tick(now){
  if(!running)return
  if(!visible||document.hidden||$('site').hidden){stop();return}
  if(stamp)frac+=Math.min(100,now-stamp)/23000
  stamp=now
  if(frac>=1){progress(0);stop();return}
  progress(frac);raf=requestAnimationFrame(tick)
 }
 nodes.forEach((node,j)=>node.onclick=()=>{stop();showLines();progress(offsets[j])})
 $('khRun').onclick=()=>{
  if(running){stop();return}
  showLines()
  if(frame.getBoundingClientRect().top<0)frame.scrollIntoView({block:'start',behavior:'instant'})
  if(reduced.matches){progress(offsets[(ix+1)%5]);return}
  stamp=0;running=true;$('khRun').setAttribute('aria-pressed','true');$('khRun').textContent=pause
  raf=requestAnimationFrame(tick)
 }
 if(reduced.matches)$('khRun').textContent=t('下一站|Next stop|次の地点|다음 지점')
 $('overlayBtn').addEventListener('click',stop)
 for(const id of ['khDay','khNight'])$(id).onclick=()=>{
  const active=id==='khNight';showLines()
  frame.classList.toggle('khDark',active)
  $('khLamp').hidden=!active
  $('khDay').setAttribute('aria-pressed',''+!active);$('khNight').setAttribute('aria-pressed',''+active)
 }
 if(window.IntersectionObserver)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible&&running)stop()}).observe(panel)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)stop()})
 progress(0)
 const act=document.createElement('button');act.className='outline';act.id='khMechanism'
 act.textContent=t('操作五片棚板 ↗|Operate canopy ↗|パネルを操作 ↗|패널 조작 ↗')
 $('dayOpen').parentNode.after(act)
 act.onclick=()=>{$('goShade').click();if(!$('foldShot').hidden)$('one').click();else $('zero').click()}
 const wet=t('霧面止滑鋪面・提案|Matte, slip-resistant paving study|マットな防滑舗装案|무광 미끄럼 방지 포장안')
 $('goPattern').textContent=t('25 款止滑鋪面概念|25 paving studies|防滑舗装案 25 種|미끄럼 방지 포장 25종')
 const extra=document.createElement('p');extra.id='khWet';extra.innerHTML='<b>'+wet+'</b>　'+t('主線以深色收邊區分通路，放射紋提示停留區。需以濕態試鋪核查止滑、接縫高差、輪椅通行與排水。|Dark edging defines the walking strip. Radial patterns cue a pause. Test wet grip, joints, wheelchair access and drainage on a mock-up.|濃い縁で通路を示し、放射模様で休憩を促す案。濡れた試験舗装で滑り、段差、車椅子の通行、排水を確認。|짙은 테두리는 통로, 방사형 무늬는 쉼터를 표시합니다. 젖은 시공 샘플에서 미끄럼, 이음 단차, 휠체어 통행과 배수를 확인해야 합니다.')
 $('overviewLake').parentNode.before(extra)
 const limit=document.createElement('span');limit.id='khLimit';limit.textContent=t('所示尺寸與坡度均為模型提案，防洪、安全及結構尚未核定。|Dimensions and slopes are model proposals. Flood control, safety and structure await review.|寸法と勾配は模型の提案値。治水、安全、構造は未承認。|치수와 경사는 모델 제안값입니다. 홍수 방지와 안전, 구조는 미승인 상태입니다.')
 document.querySelector('.limits span').append(limit)
}
function style(){return `
#khLake{border-block:1px solid var(--line);padding:12px 0 13px;margin-top:9px}
.khControls,.khDay,.khStations{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.khControls{justify-content:space-between;gap:4px}.khDay{border:1px solid #bac7bd;border-radius:9px;padding:2px;background:#e8ebe3;gap:2px}
#khLake button{min-width:44px;font-size:14px;line-height:1.3;padding:7px 12px;border-radius:6px}
#khLake button:hover{background:#dee7df}#khLake button[aria-pressed=true]{background:var(--ink);color:white}
#khRun{border:1px solid #819e93}#khRun:before{content:'▷';display:inline-block;margin-right:6px}#khRun[aria-pressed=true]:before{content:'Ⅱ'}
.khStations{flex-wrap:nowrap;justify-content:space-between;position:relative;isolation:isolate;margin-top:11px}
.khStations:before{content:'';position:absolute;height:1px;left:8%;right:8%;top:50%;background:#aebfb4;z-index:-1}
#khLake .khStations button{background:#f6f4ed;border:1px solid #bdc9be;padding:7px 10px}
#khLake .khStations button[aria-pressed=true]{background:#94502b;color:#fff;border-color:#94502b}
.khMeta{margin:11px 1px 0}.khMeta strong{font-size:17px;color:#17483e;font-weight:650}
.khMeta p,.khLamp{font-size:15px;line-height:1.58}.khLamp{padding:12px 14px;background:#18343c;color:#ffe8bc;margin-top:9px;border-radius:7px}
#khWet{margin:15px 0;font-size:15px}#khWet b{color:#285546}#khMechanism{margin:10px auto 4px}
#khLimit{display:block;font-weight:650;color:#704221}
#trace .khLights{display:none}.khDark img{filter:brightness(.57) saturate(.64) hue-rotate(14deg)}.fig.khDark{background:#123143}.fig.khDark:before{content:'';position:absolute;inset:0;background:#13457250;z-index:1;pointer-events:none}
.khDark #trace{z-index:2}.khDark #trace .khLights{display:block}
.khDark #trace polygon[stroke="#fff6dc"],.khDark #trace polyline[stroke="#fff6dc"]{stroke:#ffe7a9}
.khDark #trace polygon[stroke="#104c43"],.khDark #trace polyline[stroke="#104c43"]{stroke:#af7e40}
.khDark #trace polyline[stroke="#d96e33"]{stroke:#ff6224}
html:not([lang=zh-Hant]) h1{letter-spacing:0;font-size:clamp(30px,3.8vw,65px)}
html:not([lang=zh-Hant]) h1 span{letter-spacing:0}
.facts{gap:12px;justify-content:space-between}.facts span{white-space:normal;line-height:1.32;min-width:0}.facts b{white-space:nowrap}
.plate>div,.modes button,.heroInfo div,.siteGrid figure{min-width:0}
header a.logo{min-width:44px}.siteGrid .outline,.siteGrid .cta{max-width:100%}
@media(max-width:1050px){
 .facts b{font-size:21px}.facts{gap:9px}.plate{flex-wrap:wrap}
 #khLake .khStations button{padding-inline:6px}
}
@media(max-width:820px){#khLake button{padding:7px 8px}.khStations{gap:3px}.facts{justify-content:space-between}
 #khLake .khStations button{font-size:13px;flex:auto;padding-inline:3px}
 .plate>div{max-width:100%}.modes button{flex:auto}
}
@media(max-width:520px){
 .siteGrid figure{order:2}.siteGrid{gap:13px}#khLake button{font-size:13px;padding-inline:7px}
 .legend{gap:4px 8px;width:auto;flex:auto}.legend span:before{width:11px}
 .siteGrid figcaption{gap:5px;flex-wrap:wrap}.siteGrid .fig{border-radius:12px}
 #khLake{margin-top:6px}.khStations:before{display:none}
 .khMeta p,.khLamp{font-size:14px}.khDay{gap:0}#khRun:before{margin-right:4px}
 .facts b{font-size:22px}.facts{margin:0;gap:10px}
 .heroInfo>.flex{display:grid;grid-template-columns:1fr 1fr;gap:7px}
 .heroInfo .flex .cta{grid-column:1/-1;justify-content:center}
 html:not([lang=zh-Hant]) nav button{letter-spacing:0;padding-inline:5px}
 html:not([lang=zh-Hant]) .logo{letter-spacing:0!important}#returnPark{min-width:44px}
 nav{min-width:0}nav button{min-width:44px}#garden button{min-height:44px}
 #khWet{margin:8px 0}#khMechanism{width:100%}
}
@media(max-height:520px) and (min-width:680px){
 .siteGrid{display:flex;flex-direction:column;align-items:stretch;gap:12px}
 .heroInfo{display:contents}.heroInfo>div:first-child{order:0}
 .heroInfo>.facts{order:2;margin:0;justify-content:space-around}
 .heroInfo>.flex{order:3}.heroInfo>.note{order:4;margin:0}
 .heroInfo p{max-width:none}.heroInfo h1 span{display:inline;margin-left:10px;font-size:.7em}
 .siteGrid figure{order:1;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:start;column-gap:14px}
 .siteGrid .fig{grid-column:1;grid-row:1}
 .siteGrid figcaption{grid-column:1;grid-row:2;margin:0;align-self:start;gap:4px}
 .siteGrid figcaption .legend{width:auto;gap:3px 8px;font-size:12px}
 #khLake{grid-column:2;grid-row:1/3;margin:0;padding:6px 0}
 #khLake button{padding:6px 8px;font-size:13px}#khLake .khStations button{padding-inline:3px;font-size:12px}
 .khStations{gap:3px}.khMeta p,.khLamp{font-size:14px;line-height:1.43}
}
@media(max-width:374px){
 #khLake .khStations button{font-size:12px;padding-inline:1px;letter-spacing:0}
 html:not([lang=zh-Hant]) #returnPark small{display:none}nav button{font-size:12px}
}
`}
function words(){return `
返回全園漫遊|Back to park|全園に戻る|공원으로 복귀
全園|Park|全園|공원
展示區|Views|表示|보기
全區配置|Map|全体図|배치도
構件 3D|Parts 3D|部材 3D|부재 3D
圖紋鋪法|Paving|舗装|포장
環池步道|Lakeside walk|池畔の遊歩道|수변 산책로
與光電遮蔭|and solar shade|と太陽光発電の庇|와 태양광 그늘막
從餐廳前庭出發，先看北岸光電棚，再沿西岸前往南岸示範棚與放射廣場，穿過生態教育屋之間回到起點。|Start at the restaurant forecourt. Follow the north and west shores to the southern canopy and plaza, then return past the learning houses.|レストラン前庭から北岸と西岸を巡り、南岸の日よけと広場へ。学習棟の間を抜けて出発点に戻ります。|식당 앞마당에서 북안과 서안을 따라 남쪽 시범 차양과 광장을 지나 교육동 사이로 돌아옵니다.
模型平面環長|Plan length|模型周長|모형 둘레
提案鋪面寬|Proposed width|提案幅員|제안 보도 폭
收納棚|canopies|基の日よけ|수납식 차양
3 <i>座</i>|3|3|3
操作光電棚|Move canopy|日よけ操作|차양 조작
全區 3D ↗|Park 3D ↗|全園 3D ↗|전체 3D ↗
拆解地磚|Inspect tile|舗装を分解|타일 분해
模型提案 · 非測量值|Concept model · unsurveyed|模型提案・未測量|개념 모형 · 미측량
環池線獨立於兩條全園巡遊線。|This loop is separate from both park tours.|園内の巡回 2 ルートとは別です。|두 공원 투어와 다른 독립 순환로입니다.
鯤海全區鳥瞰，同一園區內的池岸、步道、餐廳、道路與三座遮蔭棚|Park aerial with pond, walkway, restaurant, roads and three canopies|池、遊歩道、レストラン、道路と日よけ 3 基の鳥瞰図|연못, 산책로, 식당, 도로, 차양 3동 조감도
實際模型相機投影的環線、兩條支線及三處遮蔭|Projected loop, two spurs and three canopies|周回路、支線 2 本、日よけ 3 基の投影|순환로, 지선 두 곳, 차양 세 곳의 투영
示範棚|Demo|実演棚|시범
放射廣場|Plaza|広場|광장
圓拱餐廳|Dining|食堂|식당
獨立鯨尾|Fluke|尾びれ|꼬리
屋間|Path|小道|길
南入口|South|南口|남문
環池主線|Loop|周回路|순환로
池岸待核段|Bank review|要確認|검토 구간
光電遮蔭|Solar shade|日よけ|차양
隱藏標線|Hide lines|線を隠す|선 숨기기
顯示標線|Show lines|線を表示|선 표시
設計待核|Review|要確認|검토 사항
模型有 16 段鋪面與池岸線交疊。B 支線局部坡度 8.03%，廣場約 29% 取樣點位於 B 構件下方。新棚柱未納入步行碰撞。通行、排水及結構待專業核對，發電量未計算。|Paving overlaps the bank on 16 modeled segments. The B spur reaches 8.03% grade. About 29% of plaza samples fall beneath B components. New columns are outside the collision model. Access, drainage and structure await review. Power output has not been calculated.|模型の 16 区間で舗装が岸線と交差。B 支線の局部勾配は 8.03％、広場の標本の約 29％ は B 部材の下にあります。新設柱は衝突判定外。通行、排水、構造は要確認。発電量は未計算。|모형 16개 구간에서 포장과 수변선이 겹칩니다. B 지선 일부 경사 8.03%, 광장 표본 약 29%가 B 부재 아래에 있습니다. 새 기둥은 충돌 검사에 미포함입니다. 통행, 배수, 구조는 검토 전이며 발전량은 미산정입니다.
南岸第二座分層光電棚展開，遮蔭覆蓋步道|Canopy 02 deployed over the south path|南岸 02 の展開状態|남안 차양 02 전개
同一棚架收納，光線穿過上方開口|Canopy 02 retracted for light|南岸 02 の収納状態|남안 차양 02 수납
同一鏡位與光源・Blender 渲染|Same camera and light · Blender|同じ視点と光源・Blender|동일 시점과 광원 · Blender
看陰影如何移動|Follow the shade|影の移り変わり|그늘의 변화
五片光電板展開時覆蓋步道。收起時，四片沿不同高度的軌道移到固定片下方，露出上方天空。|Five panels cover the path when open. Four slide on staggered tracks under a fixed panel to reveal the sky.|展開時は 5 枚で道を覆い、収納時は 4 枚が段違いのレールを通り固定板の下へ移動します。|전개하면 패널 5장이 길을 덮습니다. 4장은 높이가 다른 레일을 따라 고정판 아래로 수납됩니다.
展開遮陰|Deploy|展開|전개
收納採光|Retract|収納|수납
此為同一光源下的日照示意。遮蔭面積與實際發電量尚未計算。|Concept light only. Shade area and power output have not been calculated.|同じ光源での参考表現。日陰面積と発電量は未計算です。|같은 광원의 개념 표현입니다. 그늘 면적과 발전량은 미산정입니다.
水池、入口空地、圓拱餐廳及東側獨立金色鯨尾|Pond, open ground, restaurant and free-standing gold fluke|池、空地、レストラン、独立した金色の尾びれ|연못, 공터, 식당과 독립 금빛 꼬리
由西至東　／　滯洪池、空地、親子餐廳、獨立鯨尾|West to east · Detention pond, open ground, family restaurant, separate fluke|西から東へ・調整池、空地、親子レストラン、独立した尾びれ|서쪽부터 저류지, 공터, 가족 식당, 독립 꼬리
兩個入口，一條環線|Two entries, one loop|2 つの入口と周回路|두 입구와 하나의 순환로
北側用 8.73 m 支線接 A 前庭人行鋪面，保留車行出入口與餐廳前的空地。南側從放射廣場伸出 6.73 m 支線接 B。支線長度另計。|The 8.73 m north spur joins A, keeping vehicle access and open space clear. The south spur runs 6.73 m from the plaza to B. Both are outside the loop length.|北の 8.73 m 支線は A 前庭へ。車の出入口と前庭の空地を確保する案です。南の広場から B までは 6.73 m。支線は周長外。|북쪽 8.73 m 지선은 차량 입구와 공터를 남겨 A로 연결하고 남쪽 6.73 m 지선은 광장과 B를 잇습니다. 지선은 별도 길이입니다.
餐廳採業主指定的連續白色圓拱與半透明光電屋面。獨立金色鯨尾位於餐廳東側，與池分居兩側。尾高、實際距離與接合細節待確認。|White arches support a translucent solar roof in the design. The gold fluke stands east of the restaurant, opposite the pond. Height, distances and connections are open.|白い連続アーチと半透明の太陽光屋根を提案。金色の尾びれはレストランの東、池と反対側に独立。高さ、距離、接合は未確定。|흰 아치와 반투명 태양광 지붕을 제안합니다. 금빛 꼬리는 연못 반대편 식당 동쪽에 따로 섭니다. 높이와 거리, 접합은 미정입니다.
鳥瞰環池步道 ↗|Loop aerial ↗|周回路の鳥瞰 ↗|순환로 조감도 ↗
挑選 25 款圖紋|Choose motifs|模様を選ぶ|무늬 선택
檢視池岸、道路與無障礙待核項目|Bank, roads and accessibility review|岸、道路、バリアフリーの確認事項|수변·도로·무장애 검토
池岸|Bank|岸辺|수변
主線共 66 段，16 段的鋪面帶與最外層池岸線交疊，圖中以橘線標示。主線鋪面帶距模型水面最小約 1.68 m，第三座棚外廓約 1.35 m。需另查洪水位、維護退縮、坡岸穩定與排水。|Orange marks 16 of 66 segments overlapping the outer bank. Model offsets to the water reach about 1.68 m for paving and 1.35 m for canopy 03. Verify flood levels, maintenance setback, slope stability and drainage.|66 区間中 16 区間で外岸線と重複し、橙色で表示。模型水面から舗装まで最短約 1.68 m、03 の外周まで約 1.35 m。洪水位、維持管理の離隔、斜面安定、排水を確認。|66개 구간 중 16개가 바깥 수변선과 겹쳐 주황색으로 표시됩니다. 모형 수면에서 포장까지 최소 약 1.68 m, 차양 03까지 약 1.35 m입니다. 홍수위, 관리 이격, 사면과 배수 검토가 필요합니다.
高差|Grades|高低差|단차
全區圖以模型地坪銜接，北支線末段約 3.53%，南支線由水平廣場外緣降至 B 地坪，局部達 8.03%。約 29% 的廣場抽樣點上方有 B 區構件。轉角、橫坡、平台、邊緣防護、無障礙通行與輪椅迴轉均未核定。|North link about 3.53% at the end. South link up to 8.03% toward B. About 29% of plaza samples are beneath B. Turns, crossfall, landings, guards and accessibility await review.|北支線終端は約 3.53％、南の B 側は最大 8.03％。広場の約 29％ の標本上に B 部材あり。曲がり角、横断勾配、踊り場、転落防止、車椅子の転回は未承認。|북쪽 끝 약 3.53%, 남쪽 B 방향 최대 8.03%입니다. 광장 표본 약 29% 위에 B 부재가 있습니다. 회전, 횡단 경사, 참, 난간, 휠체어 접근은 미승인입니다.
動線與棚架|Circulation and canopy|動線と日よけ|동선과 차양
環池線未加入自動巡遊。北簷與停車帶投影重疊，入口淨空待核。收納機構、配線、制動與斷電保護、夾傷風險及基礎需專業審查。|This loop is separate from the park tour. Review north eave overlap with parking, entry clearance, tracks, wiring, brakes, outage protection, pinch points and footings.|周回路は自動ツアーと別です。北軒と駐車帯の重なり、入口、収納、配線、制動、停電保護、挟み込み、基礎は要審査。|순환로는 자동 투어와 별개입니다. 북쪽 처마와 주차 구간 중첩, 입구, 수납, 배선, 제동, 정전 보호, 끼임, 기초는 검토 대상입니다.
場域|Site|敷地|부지
A–J 沿用整合母版，J 圈號仍有歧義，K 位置未定。東、西計畫道路未作通車依據。提案層暫隱 3 棵樹和 25 株莎草，植栽移設及根系影響待查。|A–J use the integrated model. J labels and K limits need checking. Planned roads are unconfirmed. Three trees and 25 sedges are hidden for review. Check relocation and roots.|A–J は統合模型を使用。J の番号と K の境界は要確認。計画道路の開通は未確認。樹木 3 本とスゲ 25 株は非表示で移植と根を要検討。|A–J 통합 모형을 사용합니다. J 번호와 K 경계, 계획도로 개통은 미확정입니다. 나무 3그루와 사초 25포기는 임시로 숨겼으며 이식과 뿌리는 검토 대상입니다.
資料基準|Sources|資料|자료
115 年 7 月 15 日。池線 194 個平面頂點對應既有水面網格。局部 XY 用於圖模比對，Z 為示意高程。地界、海拔及法定面積仍須由測量資料確認。|15 July 2026. 194 bank vertices correspond to the water mesh. XY is local, Z conceptual. Verify limits, elevations and legal area by survey.|2026 年 7 月 15 日。岸線の 194 頂点は水面メッシュに対応。XY はローカル、Z は概念高。境界、標高、面積は要測量。|2026년 7월 15일. 수변선 정점 194개가 수면 메시와 대응합니다. XY는 로컬, Z는 개념 고도이며 경계와 표고, 면적은 측량이 필요합니다.
構件細看|Component studies|部材の検討|부재 검토
瓷磚分層|Tile|タイル|타일
塑膠格構|Grid|格子|격자
光電棚|Canopy|日よけ|차양
拖動旋轉、雙指或滾輪縮放模型|Drag to orbit, pinch or scroll to zoom|ドラッグで回転、ピンチで拡大縮小|드래그 회전, 핀치 확대
無法使用 WebGL，以下為 Blender 端點圖|WebGL unavailable. Blender stills shown.|WebGL が無効。Blender の静止画を表示。|WebGL 사용 불가. Blender 정지 화면입니다.
單指拖轉　雙指或滾輪縮放|Drag to orbit. Pinch or scroll to zoom.|ドラッグで回転・ピンチで拡大縮小|드래그 회전 · 핀치 확대
重設視角|Reset|リセット|초기화
機構行程|Travel|可動域|이동 거리
模型光影預覽|model preview|模型プレビュー|모형 미리 보기
實算光影|render|レンダー|렌더
點圖檢視材質與接點|Inspect materials and joints|材料と接合部を確認|재료와 접점 보기
查看圖紋鋪法|Paving studies|舗装を表示|포장 보기
構件 Blender 實際渲染|Blender component render|部材のレンダー|부재 렌더
關閉大圖|Close|閉じる|닫기
二十五種花葉|25 botanical motifs|25 種の花葉|꽃과 잎 무늬 25종
一枚主紋，二十四枚衍生紋。選擇色調與花紋，查看同一模組在直線與轉角的節奏。|One motif and 24 variations. Compare tones and patterns along the path and at corners.|基本の 1 種と派生 24 種。色と模様を変え、直線と曲がり角の並びを比較します。|기본 무늬와 변형 24종입니다. 색과 무늬를 골라 직선과 모서리 배열을 비교하세요.
款原創幾何花紋|original motifs|種の模様|가지 무늬
圖紋、寓意與家徽／部將對應均待業主逐款確認。|Motif meanings and historical associations await owner review.|意匠と由来は施主確認待ち。|문양과 유래는 발주자 확인 전입니다.
霧面止滑瓷磚概念指定值。止滑、耐磨、承壓與排水性能待驗證。|Proposed matte tile size. Wet grip, wear, loading and drainage remain untested.|マットタイルの提案寸法。防滑、耐摩耗、耐荷重、排水は未検証。|무광 타일 제안 치수입니다. 미끄럼, 내마모, 하중과 배수는 미검증입니다.
連續鋪設|Strip|連続|연속
主題區塊|Patch|区画|구역
模組配置預覽|Pattern preview|配置プレビュー|배치 미리 보기
鯤海水岸　／　環池步道研究　V2.0|KUNHAI · Lakeside study V3.0|KUNHAI · 池畔の遊歩道 V3.0|KUNHAI · 수변 산책로 V3.0
設計檢討用　·　結構、水利與通行皆待核定|Review only · Structure, flood control and access unapproved|検討用 · 構造、治水、通行は未承認|검토용 · 구조, 치수 및 통행 미승인
四種霧面瓷磚|Four matte tiles|マットタイル 4 種|무광 타일 4종
每片 300 × 300 × 20 mm。向上提起瓷磚，可對照下方的獨立塑膠框架。|300 × 300 × 20 mm per tile. Lift to compare the separate grid beneath.|各 300 × 300 × 20 mm。持ち上げて下の独立した樹脂格子と比較。|각 300 × 300 × 20 mm입니다. 들어서 별도 하부 격자와 비교하세요.
上下層為比例對照，是否組合及施工界面仍待確認。|Scale comparison only. Assembly and construction interfaces await review.|縮尺の比較用。組み合わせと施工面は未確定。|비례 비교용이며 조립과 시공 접점은 미정입니다.
合併對照|Together|重ねる|결합
分解|Separate|分解|분리
圓環與八向肋|Ring with eight ribs|リングと 8 本のリブ|원형과 8개 보강대
移開方框，從側面查看兩枚赭色榫舌，再轉到上方比對圓環和斜撐。|Separate the frame for the side tabs. Orbit above to inspect the ring and braces.|枠を外し、側面のほぞと上からリング、斜材を比較。|틀을 분리해 측면 돌기와 위쪽 링, 지지대를 확인하세요.
暫按 300 × 300 mm 建模。肋厚、接頭、承載與材料等級待核。|Provisional 300 × 300 mm. Rib size, joints, capacity and material grade await review.|仮寸法 300 × 300 mm。リブ厚、接合、耐荷重、材質は未確定。|임시 300 × 300 mm입니다. 두께, 접합, 하중과 재료 등급은 미정입니다.
扣合|Connect|接合|결합
拆開|Separate|外す|분리
中段示範棚　02|Canopy 02|日よけ 02|차양 02
五片板分層滑動，一端留有固定片。拖曳滑桿，可比較展開遮陰和收納後的天光。|One fixed panel, four sliding panels. Drag the slider to compare shade and sky.|1 枚を固定し 4 枚がスライド。動かして日陰と採光を比較。|고정판 1장과 슬라이딩 패널 4장입니다. 슬라이더를 움직여 비교하세요.
發電用途為概念。驅動、夾傷防護、錨定、颱風、鹽害、電氣與防水待專業設計。|Power is conceptual. Drives, pinch guards, anchorage, typhoons, salt, electrical and waterproofing await design.|発電は構想段階。駆動、挟み込み防止、固定、台風、塩害、電気、防水は要設計。|발전은 구상 단계입니다. 구동, 끼임 방지, 고정, 태풍, 염해, 전기와 방수는 설계 전입니다.
收納|Retract|収納|수납
分離|Separate|分離|분리
3D 未啟用，顯示 Blender 靜態圖|3D unavailable. Blender stills.|3D 無効。Blender 静止画。|3D 사용 불가. Blender 정지 화면입니다.
載入離線 3D…|Loading 3D…|3D 読込中…|3D 로드 중…
3D 未啟用，僅顯示此構件的靜態圖|3D unavailable. Still view.|3D 無効。静止画を表示。|3D 사용 불가. 정지 화면입니다.
已展開　／　遮陰與光電採集示意|Deployed · conceptual shade and PV|展開・日よけと発電の概念|전개 · 음영과 발전 구상
已收納　／　板片集中於左端|Retracted · stacked left|収納・左端に集約|수납 · 왼쪽으로 모임
移動中　／　觀察遮陰範圍變化|Moving · compare shade|移動中・日陰の変化|이동 중 · 그늘 변화
六列連續排列，深灰收邊，中間兩列重複主紋。|Six rows with dark edging and a central pair of motifs.|6 列の両端は濃灰色で中央 2 列に主模様を反復。|6열의 짙은 테두리와 중앙 두 줄의 주 무늬입니다.
南岸廣場採同模數放射排版。圖示留縫方便辨識，實際需補板及裁切。|Radial plaza study. Gaps aid reading. Infill and cuts need detailing.|広場の放射配置案。隙間は表示用で補完と切断は要検討。|방사형 광장 구상입니다. 틈은 표시용이며 채움과 재단이 필요합니다.
以三乘三方格編組，主紋帶出相鄰圖樣，供節點配色討論。|Groups of three by three for color studies.|3 × 3 のブロックで配色を検討。|3 × 3 묶음으로 색 배합을 검토합니다.
晨蕾|Dawn Bud|朝蕾|아침 꽃봉오리
雙穗|Twin Spikes|双穂|두 이삭
櫻雨|Cherry Rain|桜雨|벚꽃비
星蓮|Star Lotus|星蓮|별연꽃
芙蓉|Hibiscus|芙蓉|부용
霜柿|Frost Persimmon|霜柿|서리 감
花信|Bloom|花便り|꽃 소식
相望|Glance|相望|마주 보기
菱風|Diamond Wind|菱風|마름 바람
葵影|Sun Shadow|葵影|해 그림자
新月|Crescent|新月|초승달
澄荷|Still Lotus|澄蓮|맑은 연꽃
浪心|Wave|波心|물결
沙洲|Sandbar|砂州|모래톱
蓮燈|Lotus Lamp|蓮灯|연등
抱春|Spring|春抱|봄맞이
漣漪|Ripples|波紋|잔물결
香雲|Cloud|香雲|향운
晨星|Dawn Star|明け星|샛별
長夏|Summer|長夏|긴 여름
島嶼|Island|島|섬
潮信|Tide|潮音|조수
映水|Reflection|水鏡|물그림자
月桂|Laurel|月桂|월계
歸帆|Sail|帰帆|귀항
石灰灰|Lime|石灰|석회
米白|Cream|生成|미색
深灰|Slate|濃灰|진회색
沙金|Sand|砂金|모래
`}
})()

