// Direct image hrefs are usable even if the viewer is unavailable.
(()=>{'use strict'
const data={"01": ["KUNHAI", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/01_%E5%BB%BA%E7%AF%89%E7%B7%9A%E6%8C%87%E7%A4%BA_%E7%8F%BE%E6%B3%81%E5%9C%96%E8%88%87%E5%9C%B0%E7%B1%8D%E5%A5%97%E7%B9%AA%E5%9C%96.pdf"], "02": ["A1-02", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/02_A1-02_%E9%9D%A2%E7%A9%8D%E8%A8%88%E7%AE%97%E8%A1%A8.pdf"], "03": ["A1-02", "/review/03.pdf"], "04": ["A1-02", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/04_A1-02_%E5%85%A8%E5%8D%80%E5%B9%B3%E9%9D%A2%E5%9C%96_%E5%8F%B3%E5%81%B4.pdf"], "05": ["A1-02", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/05_A1-02_%E5%85%A8%E5%8D%80%E5%B9%B3%E9%9D%A2%E5%9C%96_%E5%B7%A6%E4%B8%8A.pdf"], "06": ["A2-01", "/review/06.pdf"], "07": ["A2-02", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/07_A2-02_A%E6%A3%9F%E8%A6%AA%E5%AD%90%E9%A4%90%E5%BB%B3%E8%B2%B3%E5%B1%A4%E5%B9%B3%E9%9D%A2%E5%9C%96.pdf"], "08": ["A2-03", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/08_A2-03_B%E6%A3%9F%E6%A5%B5%E9%99%90%E5%86%92%E9%9A%AA%E5%A0%B4%E5%B9%B3%E9%9D%A2%E5%9C%96.pdf"], "09": ["A2-04", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/09_A2-04_C%E6%A3%9F%E6%8E%A2%E7%B4%A2%E6%95%99%E8%82%B2%E5%A0%B4%E5%B9%B3%E9%9D%A2%E5%9C%96.pdf"], "10": ["A2-05", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/10_A2-05_F%E6%A3%9F%E7%B4%80%E5%BF%B5%E5%93%81%E8%B2%A9%E8%B3%A3%E9%83%A8%E5%A3%B9%E5%B1%A4%E5%B9%B3%E9%9D%A2%E5%9C%96%E5%8F%8AG%E6%A3%9F%E7%89%8C%E5%9D%8A%E5%B9%B3%E9%9D%A2%E5%9C%96.pdf"], "11": ["A2-05", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/11_A2-05_D%E6%A3%9F%E7%94%9F%E6%85%8B%E6%95%99%E8%82%B2%E5%B1%8B%E5%A3%B9%E5%B1%A4%E5%B9%B3%E9%9D%A2%E5%9C%96.pdf"], "12": ["A2-05", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/12_A2-05_E%E6%A3%9F%E5%9C%92%E5%8D%80%E7%AE%A1%E7%90%86%E5%AE%A4%E5%A3%B9%E5%B1%A4%E5%B9%B3%E9%9D%A2%E5%9C%96.pdf"], "13": ["A2-06", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/13_A2-06_J%E6%A3%9F%E5%9C%98%E5%BA%B7%E6%B4%BB%E5%8B%95%E5%8D%80%E5%BB%81%E6%89%80%E5%90%84%E5%B1%A4%E5%B9%B3%E9%9D%A2%E5%9C%96.pdf"], "14": ["A2-06", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/14_A2-06_H%E6%A3%9F%E5%BB%81%E6%89%80%E4%B8%80%E5%8F%8AI%E6%A3%9F%E5%BB%81%E6%89%80%E4%BA%8C%E5%A3%B9%E5%B1%A4%E5%B9%B3%E9%9D%A2%E5%9C%96.pdf"], "15": ["A3-01", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/15_A3-01_A%E6%A3%9F%E8%A6%AA%E5%AD%90%E9%A4%90%E5%BB%B3%E5%90%84%E5%90%91%E7%AB%8B%E9%9D%A2%E5%9C%96.pdf"], "16": ["A3-02", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/16_A3-02_B%E6%A3%9F%E6%A5%B5%E9%99%90%E5%86%92%E9%9A%AA%E5%A0%B4%E6%9D%B1%E8%A5%BF%E5%90%91%E7%AB%8B%E9%9D%A2%E5%9C%96.pdf"], "17": ["A3-02", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/17_A3-02_B%E6%A3%9F%E6%A5%B5%E9%99%90%E5%86%92%E9%9A%AA%E5%A0%B4%E5%8D%97%E5%8C%97%E5%90%91%E7%AB%8B%E9%9D%A2%E5%9C%96.pdf"], "18": ["A3-03", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/18_A3-03_C%E6%A3%9F%E6%8E%A2%E7%B4%A2%E6%95%99%E8%82%B2%E5%A0%B4%E5%90%84%E5%90%91%E7%AB%8B%E9%9D%A2%E5%9C%96.pdf"], "19": ["A3-04", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/19_A3-04_D%E6%A3%9F%E7%94%9F%E6%85%8B%E6%95%99%E8%82%B2%E5%B1%8B%E5%90%84%E5%90%91%E7%AB%8B%E9%9D%A2%E5%9C%96.pdf"], "20": ["A3-04", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/20_A3-04_G%E6%A3%9F%E7%89%8C%E5%9D%8A%E5%90%84%E5%90%91%E7%AB%8B%E9%9D%A2%E5%9C%96.pdf"], "21": ["A2-05", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/21_A2-05_F%E6%A3%9F%E7%B4%80%E5%BF%B5%E5%93%81%E8%B2%A9%E8%B3%A3%E9%83%A8%E5%90%84%E5%90%91%E7%AB%8B%E9%9D%A2%E5%9C%96.pdf"], "22": ["A3-05", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/22_A3-05_E%E6%A3%9F%E5%9C%92%E5%8D%80%E7%AE%A1%E7%90%86%E5%AE%A4%E5%90%84%E5%90%91%E7%AB%8B%E9%9D%A2%E5%9C%96.pdf"], "23": ["A3-06", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/23_A3-06_J%E6%A3%9F%E5%9C%98%E5%BA%B7%E6%B4%BB%E5%8B%95%E5%8D%80%E5%BB%81%E6%89%80%E5%90%84%E5%90%91%E7%AB%8B%E9%9D%A2%E5%9C%96.pdf"], "24": ["A3-06", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/24_A3-06_H%E6%A3%9F%E5%BB%81%E6%89%80%E4%B8%80%E5%8F%8AI%E6%A3%9F%E5%BB%81%E6%89%80%E4%BA%8C%E5%90%84%E5%90%91%E7%AB%8B%E9%9D%A2%E5%9C%96.pdf"], "25": ["A4-01", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/25_A4-01_A%E6%A3%9F%E8%A6%AA%E5%AD%90%E9%A4%90%E5%BB%B3%E5%89%96%E9%9D%A2%E5%9C%96.pdf"], "26": ["A4-02", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/26_A4-02_B%E6%A3%9F%E6%A5%B5%E9%99%90%E5%86%92%E9%9A%AA%E5%A0%B4%E5%89%96%E9%9D%A2%E5%9C%96.pdf"], "27": ["A4-03", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/27_A4-03_C%E6%A3%9F%E6%8E%A2%E7%B4%A2%E6%95%99%E8%82%B2%E5%A0%B4%E5%89%96%E9%9D%A2%E5%9C%96.pdf"], "28": ["A4-03", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/28_A4-03_E%E6%A3%9F%E5%9C%92%E5%8D%80%E7%AE%A1%E7%90%86%E5%AE%A4%E5%89%96%E9%9D%A2%E5%9C%96_%E5%B7%A6.pdf"], "29": ["A4-03", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/29_A4-03_E%E6%A3%9F%E5%9C%92%E5%8D%80%E7%AE%A1%E7%90%86%E5%AE%A4%E5%89%96%E9%9D%A2%E5%9C%96_%E5%8F%B3.pdf"], "30": ["A4-03", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/30_A4-03_F%E6%A3%9F%E7%B4%80%E5%BF%B5%E5%93%81%E8%B2%A9%E8%B3%A3%E9%83%A8%E5%89%96%E9%9D%A2%E5%9C%96.pdf"], "31": ["A4-03", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/31_A4-03_D%E6%A3%9F%E7%94%9F%E6%85%8B%E6%95%99%E8%82%B2%E5%B1%8B%E5%89%96%E9%9D%A2%E5%9C%96.pdf"], "32": ["A4-04", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/32_A4-04_H%E6%A3%9F%E5%BB%81%E6%89%80%E4%B8%80%E5%89%96%E9%9D%A2%E5%9C%96.pdf"], "33": ["A4-04", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/33_A4-04_I%E6%A3%9F%E5%BB%81%E6%89%80%E4%BA%8C%E5%89%96%E9%9D%A2%E5%9C%96.pdf"], "34": ["A4-04", "https://raw.githubusercontent.com/twulab/kunhai/c26eb7ca4025d77e95e5bb590bd26375e69fceb4/refs/sheets/34_A4-04_J%E6%A3%9F%E5%9C%98%E5%BA%B7%E6%B4%BB%E5%8B%95%E5%8D%80%E5%BB%81%E6%89%80%E5%89%96%E9%9D%A2%E5%9C%96.pdf"]}, archive=new Set([])
const locale=()=>Math.max(0,['zh-Hant','en','ja','ko'].indexOf(document.documentElement.lang))
const tr=s=>s.split('|')[locale()]
const label=()=>tr('V1 舊設計|V1 Earlier design|V1 旧デザイン|V1 이전 디자인')
const idOf=a=>a?.getAttribute('href')?.match(/^\/plates\/(\d\d)\.jpg$/)?.[1]
function index(){
 for(const a of document.querySelectorAll('#sheets .group a.item')){
  const id=idOf(a);if(!id)continue
  a.querySelector('small').textContent='JPG ↗'
  if(archive.has(id)){a.dataset.archive=label();a.classList.add('old-sheet')}
 }
}
document.addEventListener('kunhai-language',index)
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',index);else index()
let opener,sequence,dialog,box,image,id,zoom=1,scale=1,baseW,baseH,pointers=new Map(),drag
function prepare(){
 dialog=document.createElement('dialog');dialog.id='khPlate'
 dialog.style.cssText='position:fixed;inset:0;margin:auto;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;padding:0;border:none;border-radius:0;background:#071e29;color:white;overflow:hidden;box-sizing:border-box;'
 dialog.setAttribute('translate','no')
 const portal=document.createElement("div");portal.style.cssText="display:block;width:100%;height:100%;min-height:0;padding:0;margin:0;border:none;box-sizing:border-box";dialog.append(portal)
 const sh=portal.attachShadow({mode:'open'})
 sh.innerHTML=`<style>
 :host{font:500 16px/1.4 system-ui,sans-serif;letter-spacing:0;color:#f4fafb}
 *{box-sizing:border-box}
 section{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
 header,footer,nav{display:flex;align-items:center;gap:8px}
 header,footer{padding:10px clamp(10px,2.5vw,38px);justify-content:space-between}
 header{border-bottom:1px solid #ffffff2b}
 footer{border-top:1px solid #ffffff2b}
 b{font-size:clamp(15px,2vw,19px);letter-spacing:.045em;flex:1}
 header small{color:#9bc5cd;font-size:14px}
 button,a{appearance:none;font:600 15px/1.2 system-ui;color:white;display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:8px 15px;border:1px solid #bbfaff44;background:#c5eefa12;border-radius:13px;text-decoration:none;cursor:pointer;white-space:nowrap}
 button{font-size:23px}
 button:disabled{opacity:.36;cursor:default}
 a:hover,button:enabled:hover{background:#226176;color:#fff}
 button:focus-visible,a:focus-visible{outline:3px solid #88eadb}
 #save{background:#b9f3e6;color:#062630}
 #fit{font-size:14px;min-width:67px}
 #canvas{position:relative;overflow:hidden;touch-action:none;cursor:grab;user-select:none;background:#17333f}
 #canvas:active{cursor:grabbing}
 img{position:absolute;left:0;top:0;display:block;transform-origin:0 0;pointer-events:none}
 #flag{position:absolute;top:12px;left:12px;font-size:14px;line-height:1.4;font-weight:700;color:#a01b2c;background:linear-gradient(135deg,#fff9f5e0,#ffdcdcc4);border:1px solid #b336468c;backdrop-filter:blur(10px);box-shadow:inset 0 1px 1px #ffffffdc,0 2px 8px #33090c22;border-radius:9px;padding:6px 11px;pointer-events:none}
 #wait{position:absolute;inset:45% 6% auto;text-align:center;color:white}
 [hidden]{display:none!important}
 @media(max-width:760px){header small{display:none}header,footer{padding:7px 9px;gap:5px}nav{gap:5px}a,button{padding:6px 9px;font-size:14px}button{font-size:21px}#fit{min-width:55px}b{font-size:14px}#flag{font-size:12px;left:6px;top:6px}}
 @media(max-width:480px){footer{flex-wrap:wrap;justify-content:center}footer nav:last-child{width:100%}footer a{flex:1}footer nav:first-child{flex:1;justify-content:center}#fit{min-width:92px}footer button{flex:1}}
 @media(max-height:500px){header,footer{padding-block:3px}}
 </style>
 <section>
 <header><b id="caption" aria-live="polite"></b><small id="hint"></small><nav><button id="prev">‹</button><button id="next">›</button></nav><button id="close" autofocus>×</button></header>
 <div id="canvas"><img id="sheet" draggable="false" hidden><span id="flag" hidden></span><span id="wait" role="status"></span></div>
 <footer><nav><button id="minus">−</button><button id="fit">100%</button><button id="plus">+</button></nav><nav><a id="save" download></a><a id="pdf" target="_blank" rel="noopener noreferrer"></a></nav></footer>
 </section>`
 document.body.append(dialog)
 box=k=>sh.getElementById(k)
 const pane=box('canvas')
 function stay(t){t.stopPropagation()}
 dialog.addEventListener('keydown',e=>{
  stay(e)
  if(e.altKey||e.metaKey||e.ctrlKey)return
  switch(e.key){case 'ArrowRight':move(1);break;case 'ArrowLeft':move(-1);break;case '+':case '=':magnify(zoom*1.6);break;case '-':magnify(zoom/1.6);break;case '0':magnify(1);break;default:return}e.preventDefault()
 })
 dialog.addEventListener('keyup',stay)
 dialog.onclose=()=>{pointers.clear();drag=null;image?.removeAttribute('src');image=null;opener?.focus({preventScroll:true})}
 box('close').onclick=()=>dialog.close()
 box('prev').onclick=()=>move(-1);box('next').onclick=()=>move(1)
 box('fit').onclick=()=>magnify(1);box('plus').onclick=()=>magnify(zoom*1.6);box('minus').onclick=()=>magnify(zoom/1.6)
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
 let dx=0,dy=0
 function draw(){
  if(!image||!baseW)return
  let x=Math.max(0,(baseW*zoom-pane.clientWidth)/2),y=Math.max(0,(baseH*zoom-pane.clientHeight)/2)
  dx=clamp(dx,-x,x);dy=clamp(dy,-y,y)
  image.style.transform='translate('+(pane.clientWidth/2+dx-baseW*zoom/2)+'px,'+(pane.clientHeight/2+dy-baseH*zoom/2)+'px) scale('+zoom+')'
  box('fit').textContent=zoom===1?tr('全圖|Fit|全体|전체'):Math.round(zoom*100)+'%'
  box('minus').disabled=zoom<=1;box('plus').disabled=zoom>=18
 }
 function fit(){
  if(!image?.naturalWidth||!dialog.open)return
  scale=Math.min(pane.clientWidth/image.naturalWidth,pane.clientHeight/image.naturalHeight)
  baseW=image.naturalWidth*scale;baseH=image.naturalHeight*scale
  image.style.width=baseW+'px';image.style.height=baseH+'px'
  dx=dy=0;zoom=1;draw()
 }
 const pos=e=>{let r=pane.getBoundingClientRect();return [e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2]}
 function magnify(z,x=0,y=0){
  const n=clamp(z,1,18)
  dx=x-(x-dx)*n/zoom;dy=y-(y-dy)*n/zoom;zoom=n;draw()
 }
 function gesture(){
  const [[x,y],[u,v]=[x,y]]=[...pointers.values()]
  return [(x+u)*.5,(y+v)*.5,Math.max(1,Math.hypot(u-x,v-y))]
 }
 pane.onpointerdown=e=>{if(e.button!==0)return;pane.setPointerCapture(e.pointerId);pointers.set(e.pointerId,pos(e));drag=gesture()}
 pane.onpointermove=e=>{if(!pointers.has(e.pointerId)||!drag)return;pointers.set(e.pointerId,pos(e));const g=gesture()
  dx+=g[0]-drag[0];dy+=g[1]-drag[1];magnify(zoom*g[2]/drag[2],g[0],g[1]);drag=g}
 pane.onlostpointercapture=pane.onpointercancel=pane.onpointerup=e=>{pointers.delete(e.pointerId);drag=pointers.size?gesture():null}
 pane.ondblclick=e=>magnify(zoom>1?1:3,...pos(e))
 pane.addEventListener('wheel',e=>{e.preventDefault();magnify(zoom*Math.exp(clamp(-e.deltaY*.0025,-.45,.45)),...pos(e))},{passive:false})
 new ResizeObserver(fit).observe(pane)
 function move(n){const a=sequence[sequence.indexOf(id)+n];if(a)show(a)}
 dialog.ready=fit
}
function show(n){
 id=n; const r=data[n], isOld=archive.has(n)||!r&&!('plate' in opener.dataset), url=r?'/plates/'+n+'.jpg':opener.href
 const cap=r?n+'　/　'+r[0]:tr(isOld?'早期餐廳方案|Early restaurant|飲食棟の初期案|초기 식당안':'親子餐廳・圓弧屋頂|Family restaurant · Curved roof|親子レストラン・アーチ屋根|가족 레스토랑 · 아치 지붕')
 box('caption').textContent=cap;dialog.setAttribute('aria-label',cap)
 box('hint').textContent=tr('拖移查看細節・滾輪或雙指縮放|Drag to pan · Scroll or pinch to zoom|ドラッグで移動・ピンチで拡大|드래그로 이동 · 두 손가락 확대')
 box('flag').hidden=!isOld;box('flag').textContent=label()
 for(const [name,t] of Object.entries({prev:'上一張|Previous|前へ|이전',next:'下一張|Next|次へ|다음',close:'關閉|Close|閉じる|닫기',plus:'放大|Zoom in|拡大|확대',minus:'縮小|Zoom out|縮小|축소',fit:'符合視窗|Fit to screen|全体表示|전체 보기'})){
  const el=box(name);el.setAttribute('aria-label',tr(t));el.title=tr(t)
 }
 box('prev').parentElement.hidden=sequence.length<2
 box('prev').disabled=sequence.indexOf(n)<=0;box('next').disabled=sequence.indexOf(n)>=sequence.length-1
 box('save').textContent=tr('下載|Download|保存|다운로드')+' '+url.split('.').pop().toUpperCase()+' ↓'
 box('save').href=url;box('save').download='KUNHAI-'+(isOld?'Archive-':'')+(r?n:'Restaurant')+'.'+url.split('.').pop()
 box('pdf').hidden=!r;box('pdf').textContent=tr('原始 PDF|Source PDF|原図 PDF|원본 PDF')+' ↗'
 if(r)box('pdf').href=r[1]
 box('wait').hidden=false;box('wait').textContent=tr('載入中…|Loading…|読み込み中…|불러오는 중…')
 pointers.clear();drag=null;baseW=baseH=0;zoom=1
 const im=new Image();im.alt=cap;im.id='sheet';im.draggable=false;im.hidden=true;box('sheet').replaceWith(im);image=im
 im.onload=()=>{if(image===im){box('wait').hidden=true;im.hidden=false;dialog.ready()}}
 im.onerror=()=>{if(image===im)box('wait').textContent=tr('圖片載入失敗，請重新開啟。|Image unavailable. Reopen to retry.|画像を再度開いてください。|이미지를 다시 열어 주세요.')}
 im.src=url
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]')
 if(!a||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.button||!window.HTMLDialogElement)return
 const n=idOf(a)
 if(!data[n]&&!a.matches('a[href$="/issues/v2-002/owner.jpg"],a#render[href$="A2-owner.png"],a#render[href$="restaurant_A.png"],a[data-plate]'))return
 if(!dialog)prepare()
 if(dialog.open)return
 opener=a;sequence=a.closest('#sheets')?[...document.querySelectorAll('#sheets .group a.item:not([hidden])')].map(idOf).filter(Boolean):[n]
 dialog.showModal();show(n);e.preventDefault();e.stopPropagation()
},true)
})()
