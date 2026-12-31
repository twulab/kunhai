const $=s=>document.querySelector(s),station=$('.station'),map=$('#map'),paper=$('#paperPDF'),cad=$('#cad'),rel=$('#relief'),tape=$('#tape')
const data=[
["site","全區總覽","M2 8l8-5 11 4 9-4v21l-9 5-11-4-8 4ZM10 3v22M21 7v22M5 17l9-6 4 4 8-3",[72,8,338,245],{"基地全貌":[54,6,360,380],"北側道路":[104,9,304,74],"池岸與牌坊":[116,51,151,168],"南側基地":[52,200,132,179],"總覽 A 圈":[248,42,118,72]},["基地界線與出入口如何銜接北側道路？請確認西側計畫道路開闢時程。","請確認池岸退縮、地坪高差及無障礙路徑，並提供同版建築定位。","請依等高線確認滯洪容量、設計水位、溢流路徑、池岸防護及救援動線。","請確認裝置基礎是否影響滯洪及檢修，並檢核抗風與公共安全。"],"◎","SITE OVERVIEW",""],
["whale","親子餐廳","M2 12Q9 5 20 14Q24 15 28 8L30 18L25 25L23 18Q9 28 2 17ZM6 14h2M12 21l3 6 4-7",[-15,-14,132,57],{"主餐廳":[-3,-6,64,34],"廚房":[57,-4,32,27],"弧形服務區":[55,12,34,19],"分離尾鰭":[82,0,33,26]},["業主需求｜二樓觀景瞭望層（概念提案，未核准）","樓層、景觀視線、無障礙與逃生、風雨防護、欄杆及結構待建築師與技師確認。","沿海條件下，優先比較常規主結構與獨立防水圍護。混凝土、鋼構或混合系統如何選擇？","比較完整雙曲主架、標準鋼構加分片外皮、局部觀景平台加非步行屋頂。開放範圍與結構可行性待審。","鯨形可用輕鋼次骨架（LGS／CFS）分片成形。風震、吸拔、固定、防墜、鹽害與防水維護如何檢核？","地主希望導入光電。可評估非步行區建築整合光電（BIPV）、光電車棚與發電教學展示。","步行屋面、護欄及光電不得依賴未驗證的裝飾架。請依臺灣規範核對載重、法定容量及維修條件。","尾鰭是造型標誌，還是要提供遮陽、親子活動或通行空間？用途與連接方式待確認。","請比較獨立支承與連接主體兩案。跨度、側向穩定及抗風耐候由建築師與結構技師檢核。","排水、防水、伸縮縫、施工吊裝與維修動線如何安排？請確認兒童防墜及夾傷風險。"],"A","FAMILY RESTAURANT","B3"],
["play","極限冒險場","M2 28h28M5 28V10l7-6 7 6v8H5M12 18v10M19 18c4 0 4 8 11 8M5 22h7M5 25h7M5 10h14",[118,164,102,65],{"周邊配置":[113,120,211,130],"B 極限冒險場":[118,167,99,60],"C 探索教育場":[213,204,103,42],"池岸與牌坊":[120,60,144,163]},["冒險場與池岸相鄰，等候區及救援出入口應如何避開器材活動範圍？","請依 B、C 區確認遊具種類、數量、適用年齡與陪同動線。","請核對安全淨距、落地緩衝、池岸防護、救援路徑與維護方式。"],"B","ADVENTURE COURSE","D1"],
["discovery","探索教育場","M3 26h26M6 26V7h20v19M6 11h20M8 21l6-6 5 5 6-6M10 7V4M22 7V4",[211,202,109,46],{"周邊配置":[113,120,211,130],"B 極限冒險場":[118,167,99,60],"C 探索教育場":[213,204,103,42],"池岸與牌坊":[120,60,144,163]},["請確認各關卡順序、分齡路線及中途退出點，並核對高處救援方式。","請依 B、C 區確認遊具種類、數量、適用年齡與陪同動線。","請核對安全淨距、落地緩衝、池岸防護、救援路徑與維護方式。"],"C","DISCOVERY LEARNING AREA","D1"],
["ecology","生態教育屋","M3 14L16 4l13 10M6 13v15h20V13M12 23c-2-6 4-8 10-8-1 7-5 10-10 8ZM10 26l8-8",[184,96,77,95],{"周邊配置":[113,120,211,130]},["各教育屋之間如何安排無障礙通行及團體集合？請核對池岸退縮與雨天排水。"],"D","ECOLOGY EDUCATION HOUSES",""],
["office","園區管理室","M4 27h24M7 27V8h18v19M11 8V4h10v4M11 13h3M18 13h3M11 18h3M18 18h3M14 27v-5h4v5",[210,34,79,42],{"周邊配置":[107,7,202,132]},["管理室能否看見主要出入口？請確認訪客報到、值勤與緊急聯絡動線。"],"E","PARK OFFICE",""],
["shop","紀念品販賣部","M4 12l3-7h18l3 7M4 12q3 7 8 0 4 7 8 0 5 7 8 0M6 16v11h20V16M11 27v-7h6v7",[224,76,68,47],{"周邊配置":[107,7,202,132]},["請比較排隊、補貨與通往牌坊的人流，確認營業時段的通道淨寬。"],"F","GIFT SHOP",""],
["gate","牌坊","M3 7q13 4 26 0M5 12h22M9 8v20M23 8v20M6 28h6M20 28h6M12 15h8v4h-8z",[197,71,55,44],{"周邊配置":[107,7,202,132]},["請確認牌坊淨高、基礎與地下管線位置，以及人行與救援通道的交會點。"],"G","ENTRANCE ARCH",""],
["wc1","廁所1","M16 4v24M11 8a3 3 0 1 0-6 0 3 3 0 0 0 6 0ZM4 23l3-9h2l3 9H4M8 23v5M27 8a3 3 0 1 0-6 0 3 3 0 0 0 6 0ZM20 21v-7h8v7M22 18v10M26 18v10",[151,50,57,38],{"周邊配置":[107,7,202,132]},["請核對北側入口至廁所的無障礙路徑、親子使用需求與給排水接點。"],"H","RESTROOM 1",""],
["wc2","廁所2","M16 4v24M11 8a3 3 0 1 0-6 0 3 3 0 0 0 6 0ZM4 23l3-9h2l3 9H4M8 23v5M27 8a3 3 0 1 0-6 0 3 3 0 0 0 6 0ZM20 21v-7h8v7M22 18v10M26 18v10",[117,140,44,53],{"周邊配置":[113,120,211,130]},["請核對冒險場至廁所的步行安全、地坪高差、通風及污水接管。"],"I","RESTROOM 2",""],
["camp","團康活動區","M19 7a3 3 0 1 0-6 0 3 3 0 0 0 6 0ZM11 18v-4h10v4M9 15a3 3 0 1 0-6 0 3 3 0 0 0 6 0ZM29 15a3 3 0 1 0-6 0 3 3 0 0 0 6 0ZM2 27v-5h8v5M22 27v-5h8v5M13 27v-7h6v7",[217,142,107,64],{"周邊配置":[113,120,211,130],"J 團康活動區":[218,145,105,57],"D 生態教育屋":[193,110,54,84]},["團康活動區與男生盥洗室各有一處 J 圈。請建築師確認編號與服務範圍。","七月圖標示 J 團康活動區，舊版回覆不設露營場。請先確認是否變更用途，營位與數量均未定。","若改設露營區，車行與人行如何分流？請核對排水、供電、衛生、無障礙及消防條件。"],"J","GROUP ACTIVITY AREA",""],
["circulation","交通動線","M4 21l3-9h18l3 9v6H4ZM4 19h24M8 23h4M20 23h4M11 9V2h5a3 3 0 010 6h-5M7 27v3M25 27v3",[104,8,305,81],{"原圖機車停車場":[109,11,113,38],"原圖汽車停車場":[281,33,126,53],"入口與牌坊":[200,65,83,53]},["請確認車行、人行、落客與無障礙路徑。尖峰時段的交會點在哪裡？","請核對消防救援與物流通道、轉彎範圍及車位尺寸。車位數與法規符合性待核。"],"↔","CIRCULATION",""]
]
// PDF 03, A1-02, 115/07/15. Label centres only, pt from upper left. J2 is unconfirmed.
const circlePt={"A":[1268,339],"B":[704.7,879.1],"C":[1178,1006.3],"D":[967.4,720],"E":[1034.2,249.5],"F":[1055.3,442.2],"G":[951.8,409.7],"H":[728.7,297.7],"I":[570.4,696.6],"J":[1217.3,735.5],"J2":[1335.8,688.2]}
const cNotes=["巨人梯","賞鯨船","高牆","獨木橋","隔島跳躍"]
const rows=$('.sta-nav'),refs=[],buttons=(id,names,fn)=>{let div=$(id);div.replaceChildren();return names.map((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>fn(i,b);div.append(b);return b})}
station.hidden=true
let active=-1,whale,mode,source,unit,O,S,L,T,W,H,ticket=0,task,svg,gl,stamp,measuring=false,pts=[],kind,places,modules={},box,focusBox
// The summary letter is the link between this index and the PDF. The circulation view has no sheet point.
let currentCircle=null,pendingA=false
const indexLinks=data.map(([id,title,,,,,code],i)=>{
 const a=document.createElement('a')
 a.href='#'+id
 a.textContent=i?code:title
 const syncName=()=>{a.title=(i?code+' · ':'')+(window.KunhaiI18n?.t(title)||title);a.setAttribute('aria-label',a.title)}
 document.addEventListener('kunhai-language',syncName);syncName()
 $('#zone-index').append(a)
 return a
})
function markIndex(i){
 indexLinks.forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
function zoneInfo(code){
 if(code==='◎')return para(["A–J 為原圖圈號。","K 區｜不納入本期公共遊憩與停車規劃，界線待確認。"])
 if(code==='↔')return para(["原圖註記汽車 39 輛、機車 177 輛。兩項數字僅供對照。"])
 const pos=k=>'<span class="coordinate" translate="no">'+(k==='J2'?'J ②':k)+'　('+circlePt[k].join(', ')+') pt</span>'
 return '<strong>圈號位置</strong>'+pos(code)+(code==='J'?pos('J2')+para(['第二處 J · 男生盥洗室，待核。']):'')+para(['座標指向原圖圈心，從紙面左上向右、向下計算。分區界線另核。'])+
 (code==='C'?para(['原圖部分文字以編碼顯示。以下為可轉讀的原文例子，設備規格待核。'])+'<div class="decoded" translate="no">'+cNotes.join(' · ')+'</div>':'')
}
function focusLabel(key){
 const [x,y]=circlePt[key]
 const v=[x-104,y-78,245,156].map(n=>n/unit)
 kind.forEach((b,k)=>b.setAttribute('aria-pressed',k===0))
 fit(v,key)
}
function addFocus(code){
 const b=document.createElement('button')
 b.textContent=code==='J2'?'第二處 J':'放大圈號'
 b.onclick=()=>focusLabel(code)
 $('#places').append(b)
}
function paintCircle(){
 const mark=$('#zoneMarker'),point=circlePt[currentCircle]
 mark.hidden=whale||mode===3||!point
 if(mark.hidden)return
 const [x,y]=point
 const size=Math.max(18,2*21*S/unit)
 mark.style.width=mark.style.height=size+'px'
 mark.style.left=((x/unit-L)*S)+'px'
 mark.style.top=((y/unit-T)*S)+'px'
}

data.forEach(([id,title,path,area,zones,q,code,english,adj],i)=>{
 let d=document.createElement('details');d.id=id;refs.push(d)
 d.innerHTML='<summary><i translate="no">'+code+'</i><svg aria-hidden="true" viewBox="0 0 32 32"><path d="'+path+'"/></svg><span>'+title+'</span><small translate="no">'+((adj?adj+'　/　':'')+(code==='A'?'A2-01　·　06':'A1-02　·　03'))+'</small></summary>'
 const s=d.querySelector('summary')
 const label=document.createElement('em');label.setAttribute('translate','no');label.textContent=english;s.querySelector('span').after(label)
 if(adj)s.querySelector('small').dataset.adj=adj
 const close=document.createElement('b');close.textContent='收合';s.append(close)
 const sw=document.createElement('select');sw.setAttribute('aria-label','切換討論區');data.forEach(([id,title],j)=>sw.add(new Option(data[j][6]+' '+title,j,false,i===j)))
 sw.onchange=()=>{const j=Number(sw.value);sw.value=String(i);d.open=false;refs[j].open=true;refs[j].querySelector('summary').focus({preventScroll:true})}
 const sync=()=>[...sw.options].forEach((o,n)=>o.textContent=data[n][6]+' '+(window.KunhaiI18n?.t(data[n][1])||data[n][1]))
 document.addEventListener('kunhai-language',sync);sync()
 sw.onclick=e=>e.stopPropagation();s.append(sw)
 s.addEventListener('click',e=>{if(d.open&&e.target!==sw){requestAnimationFrame(()=>{s.focus({preventScroll:true});d.scrollIntoView({block:'start',behavior:'instant'})})}})
 rows.append(d)
 d.ontoggle=()=>{if(d.open){if(active===i)return;refs.forEach(e=>{if(e!==d)e.open=false});active=i;d.append(station);station.hidden=false;open(i);history.replaceState(null,'','#'+id);requestAnimationFrame(()=>d.scrollIntoView({block:'start',behavior:'instant'}))}
 else if(active===i){stop();markIndex(-1);active=-1;station.hidden=true;document.body.classList.remove('expand');if(location.hash==='#'+id)history.replaceState(null,'',location.pathname+location.search)}}
})
function route(){let h=location.hash.slice(1);const u=new URL(location.href);if(/^(?:k|traffic|zone=k)$/i.test(h)||/^k$/i.test(u.searchParams.get('zone')||'')){h='site';u.searchParams.delete('zone');u.hash=h;history.replaceState(null,'',u)}if(h==='cut'){history.replaceState(null,'',location.pathname+location.search);return}let i=data.findIndex(d=>d[0]===h||d[6]===h.toUpperCase());if(i>=0){refs[i].open=true;refs[i].scrollIntoView({block:'start'})}else if(h==='issues'||h==='v2-002')requestAnimationFrame(()=>document.getElementById(h).scrollIntoView())}
// The shared B/C page still returns to #play. Restore C only on a return from that page.
try{
 const origin=sessionStorage.getItem('kh.playOrigin')
 sessionStorage.removeItem('kh.playOrigin')
 if(origin==='C'&&location.hash==='#play'&&new URLSearchParams(location.search).has('lang')){
  history.replaceState(null,'',location.pathname+location.search+'#discovery')
 }
}catch{}
addEventListener('hashchange',route);route()
const para=a=>a.map(t=>'<p>'+t+'</p>').join('')
function open(i){
 let [,title,,area,zones,q,code]=data[i];whale=code==='A';markIndex(i);$('#zone-story').hidden=i!==0;source=whale?'06':'03';unit=72/.0254/(whale?200:600);O=whale?[269.237,302.716]:[0,0]
 box=whale?area:paperZone(area);$('h1').textContent=title;$('#stamp').textContent=whale?'A2-01  /  PDF 06 · 115/07/01 · A1 1:200':'A1-02  /  PDF 03 · 115/07/15 · A1 1:600'
 if(data[i][8])$('#stamp').textContent=code+' / '+data[i][8]+'　·　'+$('#stamp').textContent;
 $('#pdf').href='/plates/'+source+'.jpg';$('#questions').innerHTML=whale?para(q.slice(0,2))+'<h3>外皮與承重結構</h3>'+para(q.slice(2,7))+para(["結構型冷成型鋼（Structural Cold-Formed Steel Framing）可否與重鋼或 RC 主架搭配？承重樓板、牆架與屋架由技師計算，裝飾型 LGS 另列。","AISI S220 非結構型、S240 結構型，僅供分類參考。臺灣規範、荷重及接點另核。"])+'<h3>尾鰭與使用安全</h3>'+para(q.slice(7)):para(q)
 const refsHtml=(whale?'<h3>案例與技術資料</h3><a href="/review/whale-architecture/">全球鯨魚意象建築</a> <a href="https://www.buildusingsteel.org/build-using-steel/cold-formed-steel-framing/" rel="noreferrer">AISI S220 / S240 ↗</a> <a href="https://framecad.com/blog/cold-formed-steel-trusses" rel="noreferrer">FRAMECAD ↗</a>'+'<p>挪威安德內斯的 The Whale 預定 2027 年 6 月開放。其步行屋頂採鋼梁與混凝土雙曲複合結構，僅供案例比較。</p><a href="https://thewhale.com/about/content-and-concept" rel="noreferrer">The Whale ↗</a> <a href="https://norconsult.no/prosjekter/the-whale/" rel="noreferrer">Norconsult ↗</a> <a href="/review/structures/">全球曲面結構案例庫</a>':'')
 $('#quality').innerHTML=para(whale?['線位依 A2-01 擷取。圖中軸號與 P1–P5 為校核索引，部分圖塊未展開。','DWG ↔ PDF 06　·　65 點最大偏差 0.061 mm，尾鰭 294 點單向抽查最大 1.041 mm。','P1 = (0, 0) m　·　+Y ↑　·　AR 1:200　·　423 × 156 mm','屋頂與高度待同版立剖面確認。']:['PDF 03 原向量圖，北向依圖示。紙面距離換算公尺，未套疊 KML。','03、04 舊預覽四點配準 RMS 0.309 m，並非實測精度。現僅顯示 03，未核現地座標。','尚待同版三維資料。'])
 $('#quality').innerHTML+=refsHtml
 if(whale){
  const go=document.createElement('button')
  go.textContent='總覽 A 圈'
  go.onclick=()=>{pendingA=true;refs[0].open=true}
  $('#quality').append(go)
 }
 $('#facts').innerHTML=whale?'<p><span>平面軸距</span><strong>84.60 × 31.20 m</strong></p><p><span>主體與尾鰭包絡</span><strong>115.35669 × 36.41752 m</strong></p><p><span>尾鰭水平間隔</span><strong>ΔX 8.05963 m</strong></p><a href="#issues">重點討論</a>':zoneInfo(code)
 if(code==='B'||code==='C'){
  const link=document.createElement('a')
  link.href='/review/play-facilities/'
  link.addEventListener('click',()=>{try{sessionStorage.setItem('kh.playOrigin',code)}catch{}})
  link.textContent='遊樂設施 · 六層拆解'
  $('#facts').prepend(link)
 }
 kind=buttons('#modes',whale?['精密平面','七月原圖','疊圖','3D 浮雕']:['局部','全張'],j=>{if(!whale){fit(j?sheet():box);kind.forEach((b,k)=>b.setAttribute('aria-pressed',j===k));return}setMode(j)})
 places=buttons('#places',[...Object.keys(zones),...(whale?['全張']:[])],j=>{
 if(whale&&j===Object.keys(zones).length){setMode(1);fit(sheet());return}
 if(!whale)kind.forEach((b,k)=>b.setAttribute('aria-pressed',k===0));if(mode===3)setMode(0);const a=Object.values(zones)[j];fit(whale?a:paperZone(a),Object.keys(zones)[j]==='總覽 A 圈'?'A':code)
 })
 setMode(whale?0:1,true)
 if(!whale&&circlePt[code])addFocus(code)
 if(code==='J')addFocus('J2')
 if(!i&&pendingA){pendingA=false;focusLabel('A')}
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
 layers.innerHTML='<p>軸距與外廓分列。展示厚度不代表樓高，尚未核定屋頂。</p><b translate="no">KunHai Restaurant AR</b><small>1:200　·　628 × 260 × 20.5 mm</small><a rel="ar" href="/review/A2-01_tabletop_1-200.usdz"><img width="30" height="18" alt="" src="/review/a2-01.svg"><span>Apple AR</span></a><a download href="/review/A2-01_tabletop_1-200.glb">Android · GLB ↓</a><a download href="/review/A2-01_tabletop_1-200.usdz">iOS · USDZ ↓</a>'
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
function fit(a,label=data[active]?.[6]){currentCircle=label;focusBox=a;W=map.clientWidth;H=map.clientHeight;if(!W||!H)return;let [x,y,w,h]=a;S=Math.min(W/w,H/h)*.97;L=x+w/2-W/S/2;T=y+h/2-H/S/2;if(!whale&&a[1]>=0&&T<0)T=-1;if(mode===3)gl?.reset();draw()}
let timer,rendered
function zoom(f,x=W/2,y=H/2){if(mode===3){gl?.zoom(f);return}let s=Math.min(900,Math.max(.38,S*f));L+=x/S-x/s;T+=y/S-y/s;S=s;draw()}
function draw(delay=0){
 if(active<0||!W||!H)return
 const tag=++ticket;task?.cancel();task=null;clearTimeout(timer)
 paintCircle()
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
 const page=()=>modules[n]??=(async()=>{const lib=await import('./pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='/review/pdf.worker.min.mjs';let doc=await lib.getDocument({url:'/review/'+n+'.pdf',isEvalSupported:false}).promise;return doc.getPage(1)})()
 const photo=()=>modules['jpg'+n]??=(async()=>{const img=new Image();img.src='/plates/'+n+'.jpg';await img.decode();return img})()
 const p=await page().catch(()=>null)
 if(tag!==ticket)return
 const d=Math.min(2,Math.max(1.5,devicePixelRatio)),raw=document.createElement('canvas');raw.width=Math.round(W*d);raw.height=Math.round(H*d)
 const ctx=raw.getContext('2d',{alpha:false}),factor=S*d/unit
 try{
 if(!p)throw Error('Use JPG')
 const v=p.getViewport({scale:factor})
 task=p.render({canvasContext:ctx,viewport:v,transform:[1,0,0,1,-(L+O[0]/unit)*S*d,-(T+O[1]/unit)*S*d]})
 await task.promise;paper.dataset.format='PDF'
 }catch(e){
  if(tag!==ticket||e.name==='RenderingCancelledException')return
  const img=await photo();if(tag!==ticket)return
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#fff';ctx.fillRect(0,0,raw.width,raw.height)
  ctx.drawImage(img,-(L+O[0]/unit)*S*d,-(T+O[1]/unit)*S*d,2383.937*factor,1683.78*factor)
  paper.dataset.format='JPG'
 }
 if(tag!==ticket)return;task=null;paper.width=raw.width;paper.height=raw.height;paper.getContext('2d').drawImage(raw,0,0);paper.style.transform='none';rendered=[L,T,S];paper.dataset.source=n;paper.dataset.s=S;paper.dataset.origin=[L,T].join(',');status.hidden=true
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

