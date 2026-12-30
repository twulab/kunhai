const $=s=>document.querySelector(s),station=$('.station'),map=$('#map'),paper=$('#paperPDF'),cad=$('#cad'),rel=$('#relief'),tape=$('#tape')
const data=[
['site','基地配置','M2 8l8-5 11 4 9-4v21l-9 5-11-4-8 4ZM10 3v22M21 7v22M5 17l9-6 4 4 8-3',[72,10,337,244],{'北側道路':[104,9,304,74],'池岸與牌坊':[116,51,151,168],'南側基地':[52,200,132,179]},['基地界線與出入口如何銜接北側道路？請確認西側計畫道路開闢時程。','請確認池岸退縮、地坪高差及無障礙路徑，並提供同版建築定位。']],
['traffic','停車與交通動線','M4 21l3-9h18l3 9v6H4ZM4 19h24M8 23h4M20 23h4M11 9V2h5a3 3 0 010 6h-5M7 27v3M25 27v3',[104,8,305,81],{'西側停車':[109,11,113,38],'東側停車':[281,33,126,53],'入口與牌坊':[200,65,83,53]},['請確認車行、人行、落客與無障礙路徑。尖峰時段的交會點在哪裡？','請核對消防救援與物流通道、轉彎範圍及車位尺寸。車位數與法規符合性待核。']],
['whale','親子餐廳','M2 12Q9 5 20 14Q24 15 28 8L30 18L25 25L23 18Q9 28 2 17ZM6 14h2M12 21l3 6 4-7',[-15,-14,132,57],{'主餐廳':[-3,-6,64,34],'廚房':[57,-4,32,27],'弧形服務區':[55,12,34,19],'分離尾鰭':[82,0,33,26]},['業主需求｜二樓觀景瞭望層（概念提案，未核准）','樓層、景觀視線、無障礙與逃生、風雨防護、欄杆及結構待建築師與技師確認。',"沿海條件下，優先比較常規主結構與獨立防水圍護。混凝土、鋼構或混合系統如何選擇？","比較完整雙曲主架、標準鋼構加分片外皮、局部觀景平台加非步行屋頂。開放範圍與結構可行性待審。","鯨形可用輕鋼次骨架（LGS／CFS）分片成形。風震、吸拔、固定、防墜、鹽害與防水維護如何檢核？","地主希望導入光電。可評估非步行區建築整合光電（BIPV）、光電車棚與發電教學展示。","步行屋面、護欄及光電不得依賴未驗證的裝飾架。請依臺灣規範核對載重、法定容量及維修條件。",'尾鰭是造型標誌，還是要提供遮陽、親子活動或通行空間？用途與連接方式待確認。','請比較獨立支承與連接主體兩案。跨度、側向穩定及抗風耐候由建築師與結構技師檢核。','排水、防水、伸縮縫、施工吊裝與維修動線如何安排？請確認兒童防墜及夾傷風險。']],
['camp','露營區','M2 27L16 6L30 27ZM14 3l5 8M18 3l-5 8M10 27l6-11 6 11M16 16v11',[217,142,105,61],{'J 團康活動區':[218,145,105,57],'D 生態教育屋':[193,110,54,84]},['七月圖標示 J 團康活動區，舊版回覆不設露營場。請先確認是否變更用途，營位與數量均未定。','若改設露營區，車行與人行如何分流？請核對排水、供電、衛生、無障礙及消防條件。']],
['play','遊樂設施','M2 28h28M5 28V10l7-6 7 6v8H5M12 18v10M19 18c4 0 4 8 11 8M5 22h7M5 25h7M5 10h14',[113,120,211,130],{'B 極限冒險場':[118,167,99,60],'C 探索教育場':[213,204,103,42],'池岸與牌坊':[120,60,144,163]},['請依 B、C 區確認遊具種類、數量、適用年齡與陪同動線。','請核對安全淨距、落地緩衝、池岸防護、救援路徑與維護方式。']]
]
const rows=$('.sta-nav'),refs=[],buttons=(id,names,fn)=>{let div=$(id);div.replaceChildren();return names.map((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>fn(i,b);div.append(b);return b})}
station.hidden=true
let active=-1,whale,mode,source,unit,O,S,L,T,W,H,ticket=0,task,svg,gl,stamp,measuring=false,pts=[],kind,places,modules={},box,focusBox
data.forEach(([id,title,path],i)=>{
 let d=document.createElement('details');d.id=id;refs.push(d)
 d.innerHTML='<summary><i>0'+(i+1)+'</i><svg aria-hidden="true" viewBox="0 0 32 32"><path d="'+path+'"/></svg><span>'+title+'</span><small translate="no">'+(i===2?'A2-01　·　06':'A1-02　·　03')+'</small></summary>'
 const s=d.querySelector('summary')
 const label=document.createElement('em');label.setAttribute('translate','no');label.textContent=['SITE PLAN','PARKING & CIRCULATION','FAMILY RESTAURANT','CAMPING AREA','PLAY FACILITIES'][i];s.querySelector('span').after(label)
 const close=document.createElement('b');close.textContent='收合';s.append(close)
 const sw=document.createElement('select');sw.setAttribute('aria-label','切換討論區');data.forEach(([id,title],j)=>sw.add(new Option('0'+(j+1)+' '+title,j,false,i===j)))
 sw.onchange=()=>{const j=Number(sw.value);sw.value=String(i);d.open=false;refs[j].open=true;refs[j].querySelector('summary').focus({preventScroll:true})}
 const sync=()=>[...sw.options].forEach((o,n)=>o.textContent='0'+(n+1)+' '+(window.KunhaiI18n?.t(data[n][1])||data[n][1]))
 document.addEventListener('kunhai-language',sync);sync()
 sw.onclick=e=>e.stopPropagation();s.append(sw)
 s.addEventListener('click',e=>{if(d.open&&e.target!==sw){requestAnimationFrame(()=>{s.focus({preventScroll:true});d.scrollIntoView({block:'start',behavior:'instant'})})}})
 rows.append(d)
 d.ontoggle=()=>{if(d.open){if(active===i)return;refs.forEach(e=>{if(e!==d)e.open=false});active=i;d.append(station);station.hidden=false;open(i);history.replaceState(null,'','#'+id);requestAnimationFrame(()=>d.scrollIntoView({block:'start',behavior:'instant'}))}
 else if(active===i){stop();active=-1;station.hidden=true;document.body.classList.remove('expand');if(location.hash==='#'+id)history.replaceState(null,'',location.pathname+location.search)}}
})
function route(){let h=location.hash.slice(1);if(h==='cut'){history.replaceState(null,'',location.pathname+location.search);return}let i=data.findIndex(d=>d[0]===h);if(i>=0){refs[i].open=true;refs[i].scrollIntoView({block:'start'})}else if(h==='issues'||h==='v2-002')requestAnimationFrame(()=>document.getElementById(h).scrollIntoView())}
addEventListener('hashchange',route);route()
const para=a=>a.map(t=>'<p>'+t+'</p>').join('')
function open(i){
 let [,title,,area,zones,q]=data[i];whale=i===2;source=whale?'06':'03';unit=72/.0254/(whale?200:600);O=whale?[269.237,302.716]:[0,0]
 box=whale?area:paperZone(area);$('h1').textContent=title;$('#stamp').textContent=whale?'A2-01  /  PDF 06 · 115/07/01 · A1 1:200':'A1-02  /  PDF 03 · 115/07/15 · A1 1:600'
 $('#pdf').href='/review/'+source+'.pdf';$('#questions').innerHTML=whale?para(q.slice(0,2))+'<h3>外皮與承重結構</h3>'+para(q.slice(2,7))+para(["結構型冷成型鋼（Structural Cold-Formed Steel Framing）可否與重鋼或 RC 主架搭配？承重樓板、牆架與屋架由技師計算，裝飾型 LGS 另列。","AISI S220 非結構型、S240 結構型，僅供分類參考。臺灣規範、荷重及接點另核。"])+'<h3>尾鰭與使用安全</h3>'+para(q.slice(7)):para(q)
 const refsHtml=(whale?'<h3>案例與技術資料</h3><a href="/review/whale-architecture/">全球鯨魚意象建築</a> <a href="https://www.buildusingsteel.org/build-using-steel/cold-formed-steel-framing/" rel="noreferrer">AISI S220 / S240 ↗</a> <a href="https://framecad.com/blog/cold-formed-steel-trusses" rel="noreferrer">FRAMECAD ↗</a>'+'<p>挪威安德內斯的 The Whale 預定 2027 年 6 月開放。其步行屋頂採鋼梁與混凝土雙曲複合結構，僅供案例比較。</p><a href="https://thewhale.com/about/content-and-concept" rel="noreferrer">The Whale ↗</a> <a href="https://norconsult.no/prosjekter/the-whale/" rel="noreferrer">Norconsult ↗</a> <a href="/review/structures/">全球曲面結構案例庫</a>':'')
 $('#quality').innerHTML=para(whale?['線位依 A2-01 擷取。圖中軸號與 P1–P5 為校核索引，部分圖塊未展開。','DWG ↔ PDF 06　·　65 點最大偏差 0.061 mm，尾鰭 294 點單向抽查最大 1.041 mm。','P1 = (0, 0) m　·　+Y ↑　·　AR 1:200　·　423 × 156 mm','屋頂與高度待同版立剖面確認。']:['PDF 03 原向量圖，北向依圖示。紙面距離換算公尺，未套疊 KML。','03、04 舊預覽四點配準 RMS 0.309 m，並非實測精度。現僅顯示 03，未核現地座標。','尚待同版三維資料。'])
 $('#quality').innerHTML+=refsHtml
 $('#facts').innerHTML=whale?'<p><span>平面軸距</span><strong>84.60 × 31.20 m</strong></p><p><span>主體與尾鰭包絡</span><strong>115.35669 × 36.41752 m</strong></p><p><span>尾鰭水平間隔</span><strong>ΔX 8.05963 m</strong></p><a href="#issues">重點討論</a>':para([['全區平面圖・左下','北側停車與道路，出入口方向待確認。','','J 團康活動區，露營為討論選項。','B 極限冒險場與 C 探索教育場。'][i]])
 if(data[i][0]==='play') $('#facts').insertAdjacentHTML('beforeend','<a href="/review/play-facilities/" style="display:inline-block;white-space:normal;overflow-wrap:anywhere;max-width:95%">B 極限冒險場／C 探索教育場｜遊樂與共融設施</a>')
 kind=buttons('#modes',whale?['精密平面','七月原圖','疊圖','3D 浮雕']:['局部','全張'],j=>{if(!whale){fit(j?sheet():box);kind.forEach((b,k)=>b.setAttribute('aria-pressed',j===k));return}setMode(j)})
 places=buttons('#places',[...Object.keys(zones),...(whale?['全張']:['北向圖例'])],j=>{
 if(j===Object.keys(zones).length){if(whale){setMode(1);fit(sheet())}else fit(paperZone([129,296,48,45]));return}
 if(!whale)kind.forEach((b,k)=>b.setAttribute('aria-pressed',k===0));if(mode===3)setMode(0);const a=Object.values(zones)[j];fit(whale?a:paperZone(a))
 })
 setMode(whale?0:1,true)
}
function paperZone(a){return a.map(v=>v*2383.93701172/550/unit)}
function sheet(){return [-O[0]/unit,-O[1]/unit,2383.93701172/unit,1683.780029/unit]}
function stop(){ticket++;task?.cancel();task=null;gl?.pause();clearTimeout(timer)}
function setMode(m,start=false){
 stop();if(start){rendered=null;paper.width=1;paper.height=1}const last=mode;mode=m;resetTape();$('#status').hidden=true
 kind.forEach((b,k)=>b.setAttribute('aria-pressed',k===(whale?m:0)))
 paper.hidden=m===0||m===3;rel.hidden=m!==3;cad.hidden=m===1||m===3;cad.style.opacity=m===2?'.51':'1'
 map.classList.toggle('dark',m===0||m===3);$('#measure').hidden=m===3;$('#north').hidden=whale
 $('#places').hidden=m===3;const layers=$('#layers');layers.replaceChildren()
 if(m===3){
 layers.innerHTML='<p>軸距與外廓分列。展示厚度不代表樓高，尚未核定屋頂。</p><b translate="no">KunHai Restaurant AR</b><small>1:200　·　628 × 260 × 20.5 mm</small><a rel="ar" href="/review/A2-01_tabletop_1-200.usdz"><img width="30" height="18" alt="" src="/review/a2-01.svg"><span>Apple AR</span></a><a download href="/review/A2-01_tabletop_1-200.glb">GLB ↓</a><a download href="/review/A2-01_tabletop_1-200.usdz">USDZ ↓</a>'
 $('#read').textContent='拖曳旋轉模型';$('#scale').hidden=true
 }else{
 $('#scale').hidden=false
 if(!cad.hidden)buttons('#layers',['軸線','尺寸','外廓','定位點','模擬範圍'],(i,b)=>{
 const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);updateLayers();$('#read').textContent=i===4&&on?'試排範圍 48.00 × 18.30 m，僅供討論。':'拖曳移動，選區放大。尺寸以公尺表示。'
 }).forEach((b,i)=>b.setAttribute('aria-pressed',i<4))
 }
 if(start||last===3||m===3||!S)fit(box);else draw()
}
function updateLayers(){if(!svg||cad.hidden)return;['axes','dims','outline','notes','study'].forEach((g,i)=>svg.querySelector('#'+g).style.display=$('#layers').children[i].getAttribute('aria-pressed')==='true'?'':'none')}
function fit(a){focusBox=a;W=map.clientWidth;H=map.clientHeight;if(!W||!H)return;let [x,y,w,h]=a;S=Math.min(W/w,H/h)*.97;L=x+w/2-W/S/2;T=y+h/2-H/S/2;if(!whale&&a[1]>=0&&T<0)T=-1;if(mode===3)gl?.reset();draw()}
let timer,rendered
function zoom(f,x=W/2,y=H/2){if(mode===3){gl?.zoom(f);return}let s=Math.min(900,Math.max(.38,S*f));L+=x/S-x/s;T+=y/S-y/s;S=s;draw()}
function draw(delay=0){
 if(active<0||!W||!H)return
 const tag=++ticket;task?.cancel();task=null;clearTimeout(timer)
 if(mode!==3){
 let a=65/S,e=Math.pow(10,Math.floor(Math.log10(a))),m=[1,2,5,10].find(n=>n*e>=a)*e
 $('#scale').textContent=m.toFixed(m<.99?2:0)+' m';$('#scale').style.width=m*S+'px';paintTape()
 if(svg&&!cad.hidden){svg.setAttribute('viewBox',[L,T,W/S,H/S].join(' '));updateLayers()}
 if(!paper.hidden&&rendered){let [x,y,s]=rendered;paper.style.transform='translate('+((x-L)*S)+'px,'+((y-T)*S)+'px) scale('+S/s+')'}
 }
 timer=setTimeout(()=>render(tag),delay)
}
async function render(tag){
 const status=$('#status')
 try{
 if(!cad.hidden&&!svg){const s=await fetch('/review/a2-01.svg').then(r=>r.text());if(tag!==ticket)return;cad.innerHTML=s;svg=$('#drawing');draw();return}
 if(mode===3){
 if(!gl){status.hidden=false;status.textContent='載入中';const {board}=await import('./board.js');if(tag!==ticket)return;gl=await (modules.gl??=board(rel));if(tag!==ticket)return}
 gl.paint();status.hidden=true;return
 }
 if(paper.hidden){status.hidden=true;return}
 if(!rendered){status.textContent='載入中';status.hidden=false}
 const n=source
 const p=await (modules[n]??=(async()=>{const lib=await import('./pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='/review/pdf.worker.min.mjs';let doc=await lib.getDocument({url:'/review/'+n+'.pdf',isEvalSupported:false}).promise;return doc.getPage(1)})())
 if(tag!==ticket)return
 const d=Math.min(2,Math.max(1.5,devicePixelRatio)),raw=document.createElement('canvas');raw.width=Math.round(W*d);raw.height=Math.round(H*d)
 const v=p.getViewport({scale:S*d/unit}),ctx=raw.getContext('2d',{alpha:false})
 task=p.render({canvasContext:ctx,viewport:v,transform:[1,0,0,1,-(L+O[0]/unit)*S*d,-(T+O[1]/unit)*S*d]})
 await task.promise;if(tag!==ticket)return;task=null;paper.width=raw.width;paper.height=raw.height;paper.getContext('2d').drawImage(raw,0,0);paper.style.transform='none';rendered=[L,T,S];paper.dataset.source=n;paper.dataset.s=S;status.hidden=true
 }catch(e){if(tag!==ticket||e.name==='RenderingCancelledException')return;console.error(e);status.hidden=false;status.textContent='請開啟原始 PDF 或下載模型。'}
}
function resetTape(){measuring=false;pts=[];$('#measure').setAttribute('aria-pressed',false);map.classList.remove('measuring');$('#read').textContent='拖曳移動，選區放大。尺寸以公尺表示。';tape.replaceChildren()}
function paintTape(){
 let a=pts.map(([x,y])=>[(x-L)*S,(y-T)*S]);tape.innerHTML='<polyline stroke="#fb4324" stroke-width="2.5" fill="none" points="'+a.join(' ')+'"/>'+a.map(([x,y])=>'<circle r="5" cx="'+x+'" cy="'+y+'" fill="#e63818" stroke="white" stroke-width="2"/>').join('')
 if(pts.length===2){const dx=pts[1][0]-pts[0][0],dy=pts[0][1]-pts[1][1];$('#read').textContent='≈ '+Math.hypot(dx,dy).toFixed(2)+' m　ΔX '+dx.toFixed(2)+'　ΔY '+dy.toFixed(2)+'　·　1 px ≈ '+(1/S).toFixed(3)+' m'}
}
$('#measure').onclick=()=>{if(measuring)return resetTape();measuring=true;map.classList.add('measuring');$('#measure').setAttribute('aria-pressed',true);$('#read').textContent='選取兩點，讀值僅供討論。'}
$('#wide').onclick=()=>{$('#wide').textContent=document.body.classList.toggle('expand')?'縮回圖台':'放大圖台'}
$('#in').onclick=()=>zoom(1.5);$('#out').onclick=()=>zoom(1/1.5);$('#home').onclick=()=>{resetTape();if(mode===3)$('#read').textContent='拖曳旋轉模型';fit(box);if(!whale)kind.forEach((b,i)=>b.setAttribute('aria-pressed',!i))}
map.onwheel=e=>{if(!e.ctrlKey&&!e.metaKey&&document.activeElement!==map&&!document.body.classList.contains('expand'))return;e.preventDefault();zoom(Math.exp(-.002*e.deltaY),e.offsetX,e.offsetY)}
const fingers=new Map();let moved=false
map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.offsetX,e.offsetY]);moved=fingers.size>1}
map.onpointermove=e=>{if(!fingers.has(e.pointerId))return
 let [x,y]=fingers.get(e.pointerId),dx=e.offsetX-x,dy=e.offsetY-y
 if(fingers.size===2){let [a,b]=[...fingers].find(([id])=>id!==e.pointerId)[1];zoom(Math.hypot(x+dx-a,y+dy-b)/Math.max(1,Math.hypot(x-a,y-b)),(x+a)/2,(y+b)/2)}
 else{if(!moved&&Math.hypot(dx,dy)<3)return;moved=true;if(mode===3)gl?.turn(dx,dy);else{L-=dx/S;T-=dy/S;draw(85)}}
 fingers.set(e.pointerId,[x+dx,y+dy])}
map.onpointerup=e=>{fingers.delete(e.pointerId);if(!moved&&measuring&&mode!==3){if(pts.length>=2)pts=[];pts.push([L+e.offsetX/S,T+e.offsetY/S]);$('#read').textContent='1 / 2';paintTape()}}
map.onpointercancel=e=>fingers.delete(e.pointerId)
map.onkeydown=e=>{let k=e.key;if(k==='+'||k==='=')zoom(1.5);if(k==='-')zoom(1/1.5);if(k.startsWith('Arrow')){e.preventDefault();let x=Number(k==='ArrowRight')-Number(k==='ArrowLeft'),y=Number(k==='ArrowDown')-Number(k==='ArrowUp');if(mode===3)gl?.turn(x*20,y*20);else{L+=x*36/S;T+=y*36/S;draw()}}}
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('expand'))$('#wide').click()})
new ResizeObserver(()=>{if(active<0||!map.clientWidth)return;let w=map.clientWidth,h=map.clientHeight;if(w===W&&h===H)return;L+=(W-w)/2/S;T+=(H-h)/2/S;W=w;H=h;draw()}).observe(map)

