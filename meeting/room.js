import {catalogue as book,boundary,keys,icons,parts,lights,defaults,initialA,clamp,readState,bookmark} from './atlas.js?k=230'
import {SITE,sheets,meshes,solids,span,center,siteColors,pts} from './site.js'
import {siteEngine} from './relief.js'
const $=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q)),put=(id,t)=>$(id).textContent=t,
 show=(id,on)=>$(id).hidden=!on,pressed=(id,v)=>$(id).setAttribute('aria-pressed',String(!!v)),on=(id,f)=>$(id).onclick=f
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?3.3:1.7)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
for(const el of all('[data-i]'))el.innerHTML=svg(el.dataset.i)
const room=$('room'),dialog=$('panel'),panel=$('body')
let s=readState(),host=false,task=0,timer,pending=0,selected=false,registered,model,twin,relief,rendering=false,failed='',statusMsg=''
if(s.zone==='A'&&!location.hash.startsWith('#view1='))s.pic=5
let draft={},stored=[]
const NS='kunhai.meeting.v1'
try{draft=JSON.parse(sessionStorage.getItem(NS)||'{}')||{};stored=JSON.parse(localStorage.getItem(NS+'.views')||'[]').filter(v=>v&&typeof v.url==='string'&&v.url.startsWith(location.origin+'/meeting/?zone=')).slice(0,20)}catch{}
const agenda=keys
const nd=()=>book[s.zone],sheet=()=>sheets[nd()[1]],isA=()=>s.zone==='A',isModel=()=>isA()&&s.model&&!s.low&&s.mode!=='picture',reg=()=>s.mode==='registered',cmp=()=>s.mode==='compare',dual=()=>cmp()&&isA()&&!s.low,photo=()=>s.mode==='picture'||(isA()&&s.low),dotPoint=k=>SITE.zones[k]?.[1]||null
const f06='<a data-f06 class="action" hreflang="zh-Hant" href="/meeting/v3/?variant=pair&amp;view=close">V3 · 第六榀材質對照（繁中） ↗</a>'
const f06Detail='<div class="actions">'+f06+'</div><p class="hint">KH-A-STR-003/F06 為本次審閱子件。白色為原案，銅色僅供試樣討論。</p>'
const views=['連續圓拱與半透明光電玻璃','入口前庭','餐廳室內','池岸與留空','獨立鯨尾','入口平視・分枝拱架與採光屋面','水岸日景・步道與入口','同視角夕照・水岸與餐廳','鳥瞰・留空、餐廳與獨立翹尾']
const sequence=[5,1,2,0,3,6,7,8,4]
const studies=['entrance','water','sunset','aerial']
const study=()=>isA()&&s.pic>=5?'/park/'+studies[s.pic-5]:''
const shiftPhoto=d=>{s.pic=sequence[(sequence.indexOf(s.pic)+sequence.length+d)%sequence.length];sync()}
const pathFor=k=>'/worlds/'+(k<'E'?'ad':'ek')+'/'
const pictureURL=()=>study()?study()+'.webp':pathFor(s.zone)+s.zone+(['','-court','-inside','-shore','-tail'][s.pic]||'')+(s.zone<'E'?'.webp':'.jpg')
const labels={A:'先看池岸與留空，再看餐廳及獨立鯨尾。北簷與停車帶局部重疊，東側道路未開闢。道路銜接、餐廳落點與間距為提案，待測量與核圖。白色 LGS 拱架、透光弧面 BIPV 與觀景層仍待審查。',B:'極限冒險場的器材、地面與緩衝範圍供討論。',C:'原圖為探索教育場，團康活動配置待核。',D:'原圖為生態教育屋，養殖與水岸配置待核。',E:'園區管理室的外觀、入口及周邊綠化為概念。',F:'神社意象的紀念品販賣部為提案，排隊、補貨與臨街空間待核。',G:'原圖為牌坊，柱距有差異。鳥居、汀步與軸線仍待確認。',H:'H 原圖是廁所一，新住宿提案的位置與尺寸尚待核對。',I:'廁所二出入口、高差和無障礙路線待核。',J:'圖示團康活動區廁所與草地。第二處 J 男生盥洗室的位置與編號待核。'}
const resumeKey=NS+'.return'
if(new URL(location.href).searchParams.get('resume')==='1'){
 try{
  const cache=JSON.parse(sessionStorage.getItem(resumeKey))
  if(cache.zone===s.zone&&cache.hash.startsWith('#view1=')){
   history.replaceState(null,'','?zone='+s.zone+cache.hash)
   s=readState();host=cache.host===true;task=agenda.indexOf(s.zone)
  }
 }catch{}
}
function remember(){
 try{sessionStorage.setItem(resumeKey,JSON.stringify({zone:s.zone,hash:new URL(bookmark(s)).hash,host}))}catch{}
}
// A previously cached meeting shell can still request the current module.
if($('field'))on('field',remember);
on('longTake',remember);on('road',remember);on('sceneDoor',remember);on('priority',remember)
$('priority').onclick=()=>{remember();modal('A 區・優先參考','<p>連續圓弧、白色分枝拱架、兩側落地玻璃與無中柱空間為首要意向。中央接合構件截面待技師確認。</p><h3>York University Station</h3><p>雙曲次架、分片編碼與安裝公差</p><h3>Gosford Gate</h3><p>冷成型鋼分片與弧面接縫</p><h3>Angelo Caputo’s Fresh Markets</h3><p>鋼主梁、雙曲次架與接頭</p><h3>The Whale</h3><p>觀景動線與可步行屋頂的構造差異</p><div class="actions"><a class="action" id="sourceCases" href="/review/structures/?lang=zh-Hant#priority">開啟案例與原圖來源</a></div>');return false}
on('visual',()=>{if(photo()&&s.low&&isA()){toggleLow();changeMode('paired')}else {if(photo()&&isA())s.model=true;changeMode(photo()?'paired':'picture')}})
on('photo',()=>{s.focus=s.focus?'':'right';sync()})
on('nextPic',()=>shiftPhoto(1));on('prevPic',()=>shiftPhoto(-1))
on('describe',()=>modal('概念渲染　·　'+s.zone+' '+nd()[0],'<h3>'+(isA()?views[s.pic]:nd()[0])+'</h3><p>'+ (study()?'此圖取自全園漫遊的同一設計模型。水岸日景與夕照共用視角，鳥瞰僅含局部池面，翹尾裝置的顏色與造型待定。完整範圍請核對原始圖面。</p><p>':'') +labels[s.zone]+'</p><p class="hint">3D 場景可切換日夜。餐廳暖光與鯨尾主景、鳥居及步道導引、濕地低光、停車與後勤工作照明均為構想，未做照度或日照計算。</p><p class="hint">圖面參照　'+sheet().doc+'　'+sheet().date+'　PDF '+nd()[1]+'。效果圖用於討論空間與材料，請勿據以量測或施工。</p><div class="actions"><a href="'+(study()?study()+'-full.webp':pictureURL())+'" target="_blank" rel="noopener">開啟大圖</a><a href="'+sheet().href+'" target="_blank" rel="noopener">原始 PDF</a></div>'))
const storageLabel='紀錄只留在目前分頁。離開前請匯出檔案。'
function message(t){clearTimeout(timer);put('toast',t);show('toast',true);timer=setTimeout(()=>show('toast',false),3300)}
function modal(title,html){
 put('panelTitle',title);panel.innerHTML=html;if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;dialog.querySelector('.cancel').focus({preventScroll:true})
}
function close(){dialog.close()}
dialog.querySelector('.cancel').onclick=close
dialog.addEventListener('click',e=>{const b=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))close()})
for(const k of keys){
 const b=document.createElement('button')
 b.dataset.code=k;b.title=b.ariaLabel=(k==='S'?'':k+' ')+book[k][0];b.innerHTML='<span>'+(k==='S'?svg('site'):k)+'</span><b>'+book[k][0]+'</b>'
 b.onclick=()=>select(k);$('zones').append(b)
}
function mark(){
 for(const el of all('#zones button')){
  const k=el.dataset.code;el.classList.toggle('has',!!draft[k]?.text?.trim())
  el.setAttribute('aria-current',k===s.zone?'true':'false')
 }
}
function scrollIndex(){
 const wrap=$('zones'),b=wrap.querySelector('[aria-current=true]'),r=b.getBoundingClientRect(),p=wrap.getBoundingClientRect()
 if(r.left<p.left||r.right>p.right)wrap.scrollLeft+=r.left+r.width/2-p.left-p.width/2
 if(r.top<p.top||r.bottom>p.bottom)wrap.scrollTop+=r.top+r.height/2-p.top-p.height/2
}
function sync(){
 const [title,id,state,scope,q,old,idea,other,sub]=nd(),r=sheet(),k=s.zone,a=isA()
 room.dataset.focus=s.focus;room.classList.toggle('hosting',host);room.classList.toggle('registered',reg())
 $('flat').dataset.light=dual()?s.a.light:1; $('space').dataset.light=isModel()&&!reg()?s.a.light:1
 document.title=(k==='S'?'全區':k+' '+title)+'｜鯤海建築師會議'
 if($('field'))$('field').href='/park/?from=meeting&entry='+k+(k==='S'?'#overview=1':'#zone='+k);
 $('longTake').href='/voyage/?zone='+k;put('key',k==='S'?'◎':k);put('place',title)
 put('stamp',r.doc+'　'+r.date+'　PDF '+id)
 put('state',state);put('scope',scope)
 $('pdf').href='/plates/'+id+'.jpg';$('pdf').title='看圖 JPG · '+r.doc;$('pdf').setAttribute('aria-label','開啟 JPG '+id+' '+r.doc)
 show('extra',!!other);show('priority',a);show('road',k==='S');show('modelAR',k!=='S')
 if(other){put('extra',sub+' ↗');$('extra').href='/plates/'+other+'.jpg';$('extra').title=sheets[other].doc+' · JPG'}
 $('review').href='/review/?lang=zh-Hant#'+['site','whale','play','discovery','ecology','office','shop','gate','wc1','wc2','camp' ][keys.indexOf(k)]
 put('question',cmp()&&!dual()?old+' '+idea:q);put('phase',host?'主持議程':'本區討論')
 put('count',host?(task+1)+' / '+agenda.length:'')
 $('host').querySelector('b').textContent=host?'結束':'主持'
 $('host').title=host?'結束主持，自由檢視':'從全區開始主持議程'
 $('host').setAttribute('aria-label',$('host').title)
 pressed('host',host);show('advance',host);put('advance',task===agenda.length-1?'總結':'下一題')
 pressed('eco',s.low);pressed('compare',cmp());pressed('align',reg())
 show('sceneDoor',k!=='S');$('sceneDoor').href=pathFor(k)+'?zone='+k+'&lang=zh-Hant&from=meeting'+(a&&photo()?'&view='+[1,2,3,7,8,2,7,7,1][s.pic]:'')
 show('visual',k!=='S');put('visual',photo()?(a?'構件模型':'回圖台'):'效果圖')
 show('describe',photo());show('prevPic',a&&photo());show('nextPic',a&&photo())
 if(photo()){
 $('photo').src=study()&&s.focus&&innerWidth*devicePixelRatio>1600?study()+'-full.webp':pictureURL();$('photo').alt=k+' '+title+' 概念渲染 '+(a?views[s.pic]:labels[k])}
 show('align',a&&!s.low&&!cmp());show('basis',a&&!s.low&&!reg()&&!cmp()&&!photo())
 put('align',reg()?'回立體':'疊圖');put('basis',isModel()?'回基地':'A 模型')
 show('layers',a&&!s.low&&!photo())
 show('planMode',!dual());put('planMode',s.paper?'向量圖':'原始圖')
 $('planMode').title=reg()?'切換 A2-01 CAD 與原始 PDF':'切換 A1-02 向量與原始 PDF'
 $('layers').title='圖層、剖切、概念光照'
 put('caption1',dual()?'中央管・有':reg()?(s.paper?'原圖 06':'A2-01 線稿'):(cmp()?'原圖用途':'全區平面'))
 put('caption2',dual()?'中央管・無':reg()?'底層 XY 疊圖':photo()?'概念渲染'+(a?' '+(sequence.indexOf(s.pic)+1)+'/'+views.length:''):isModel()?'圓拱方案':s.low?'平面參照':cmp()?'待核議題':'基地 3D')
 put('foot1',dual()?'同步旋轉，隱藏外皮以看清中央接合。':reg()?'P1 為局部原點，向右、向下為正，單位 m。':cmp()?old:'A1-02　115/07/15　·　圈心定位，非分區界線')
 put('foot2',dual()?'僅比較中央圓管配置，非結構計算。':reg()?'僅核對 A2 底層平面，未推定基地轉角或高度。':cmp()?idea:photo()?(a?views[s.pic]+'　·　點圖放大，配置與間距待核。':labels[k]):isModel()?lights[s.a.light]+'概念光照　·　'+(s.a.cut?'概念剖視，切面未封口':'選取構件看來源與待核事項'):s.low?'低運算模式，只顯示平面。':'總圖浮雕示意，高程與立體資料待核。')
 if($('compareF06'))show('compareF06',a&&photo()&&s.pic===5&&!s.focus);show('photo',photo());show('still',s.low&&!a&&!photo());show('volume',!s.low&&!isModel()&&!photo());show('owner',isModel()&&!reg());show('registered',reg());show('twin',dual());show('plan',!dual())
 show('modelTools',!photo());show('meter',!dual());show('overlay',reg());show('layerName',isModel()&&!reg()&&selected)
 put('layerName','A.'+[1,2,3,4,5,7,6,8][s.a.part]+'　'+parts[s.a.part]+'　↗')
 show('cross',reg()&&!!s.xy.point)
 for(const [focus,el] of [['left','.fitLeft'],['right','.fitRight']]){
  const button=document.querySelector(el)
  button.ariaLabel=s.focus?'還原雙窗':'放大檢視'+(focus==='left'?'左圖':'右圖')
  button.innerHTML=svg(s.focus?'x':'expand')
 }
 mark();scrollIndex()
 queue()
}
function select(k){
 if(!keys.includes(k))return
 const low=s.low,paper=s.paper
 s=defaults(k);if(k==='A')s.pic=5;s.low=low;s.paper=paper;selected=false;failed=''
 if(host)task=agenda.indexOf(k)
 show('toast',false);history.replaceState(null,'','?zone='+k)
 sync()
}
function reset(){
 const fresh=defaults(s.zone)
 s.site=fresh.site;s.map=fresh.map;s.xy=fresh.xy
 Object.assign(s.a,{yaw:-.65,pitch:cmp()?.59:.38,zoom:1,u:0,v:0})
 selected=false;sync()
}
function changeMode(mode){
 show('toast',false);s.mode=mode;s.focus='';selected=false
 if(reg()||dual()){s.model=true;s.low=false}
 if(reg())s.paper=false
 sync()
}
function toggleCompare(){
 if(cmp()){changeMode('paired');return}
 if(s.low&&isA()){s.mode='picture';s.focus='';sync();message('要比較圓管，請先關閉低運算模式。');return}
 changeMode('compare')
 if(dual()){s.a.pitch=.59;queue()}
}
function toggleLow(){
 s.low=!s.low;s.mode=isA()?'picture':'paired';s.model=isA();s.focus='';s.paper=false;selected=false;sync()
 show('toast',false)
}
function hostToggle(){
 host=!host
 if(host){task=0;select('S')}
 else{sync();message('已結束主持，分頁內的紀錄仍保留。')}
}
function walk(delta){
 const i=keys.indexOf(s.zone)
 if(host&&delta>0&&task===agenda.length-1){showNotes(true);return}
 select(keys[(i+delta+keys.length)%keys.length])
}
on('prev',()=>walk(-1));on('next',()=>walk(1));on('advance',()=>walk(1));on('overview',()=>select('S'))
on('reset',reset);on('planMode',()=>{s.paper=!s.paper;sync()})
on('align',()=>changeMode(reg()?'paired':'registered'))
on('basis',()=>{s.model=!isModel();changeMode('paired')})
on('compare',toggleCompare);on('eco',toggleLow);on('host',hostToggle)
for(const which of ['Left','Right'])document.querySelector('.fit'+which).onclick=()=>{s.focus=s.focus?'':which.toLowerCase();sync()}
function queue(){
 if(pending)return
 pending=requestAnimationFrame(()=>{pending=0;paint()})
}
const gt=()=>s.mode==='registered',ratio=()=>s.low?1:Math.min(2,Math.max(1.35,devicePixelRatio))
function size(el){
 const w=el.clientWidth,h=el.clientHeight,d=ratio()
 if(w<=0||h<=0)return null
 const W=Math.round(w*d),H=Math.round(h*d)
 if(el.width!==W||el.height!==H){el.width=W;el.height=H}
 return {w,h,d}
}
function plane(el){
 const r=size(el);if(!r)return
 const {w,h,d}=r,c=el.getContext('2d')
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 return {...r,c}
}
let pdfs={},svgImg,outline=[]
function loadReference(key){
 if(pdfs[key])return
 pdfs[key]={loading:true}
 ;(async()=>{
 const lib=await import('/review/pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='/review/pdf.worker.min.mjs'
 const doc=await lib.getDocument({url:sheets[key].href,isEvalSupported:false}).promise
 const page=await doc.getPage(1),v=page.getViewport({scale:1.38}),image=document.createElement('canvas')
 image.width=Math.ceil(v.width);image.height=Math.ceil(v.height)
 await page.render({canvasContext:image.getContext('2d'),viewport:v}).promise
 pdfs[key]={image,scale:v.scale};queue()
 })().catch(async()=>{
  const image=new Image();image.src='/plates/'+key+'.jpg'
  try{await image.decode();pdfs[key]={image,scale:image.naturalWidth/2383.937,jpg:true};message('已切換至同版 JPG 底圖。')}
  catch{pdfs[key]={failed:true};message('底圖暫時無法載入，請使用「看圖 JPG」。')}queue()
 })
}
async function openCAD(){
 const res=await fetch('/review/a2-01.svg')
 const svg=await res.text()
 const root=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement
 outline=Array.from(root.querySelectorAll('#outline path'),p=>new Path2D(p.getAttribute('d')))
 root.setAttribute('width',3072);root.setAttribute('height',3072*57/132)
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(root)],{type:'image/svg+xml'}))
 const image=new Image();image.src=url;await image.decode();svgImg=image;URL.revokeObjectURL(url);queue()
}
let started=false
function xyProjection(){
 const left=$('flat'),right=$('space'),w=Math.min(...[left.clientWidth,right.clientWidth].filter(Boolean)),h=Math.min(...[left.clientHeight,right.clientHeight].filter(Boolean))
 return {x:s.xy.x,y:s.xy.y,scale:Math.max(.1,Math.min((w-15)/132,(h-16)/57))*s.xy.k}
}
function renderRegistered(el,front){
 const side=plane(el);if(!side)return
 const {w,h,c}=side,o=xyProjection(),u=o.scale,X=w/2-o.x*u,Y=h/2-o.y*u
 if(!started){started=true;openCAD().catch(()=>message('向量檔載入失敗，請開啟 PDF。'))}
 if(!front){
  if(s.paper)loadReference('06')
  if(s.paper&&pdfs['06']?.image){
   const im=pdfs['06'],unit=72/.0254/200,f=u/unit
   c.drawImage(im.image,X-269.237*f,Y-302.716*f,im.image.width*f/im.scale,im.image.height*f/im.scale)
  }else if(svgImg){c.fillStyle='#082237';c.fillRect(0,0,w,h);c.drawImage(svgImg,X-15*u,Y-14*u,132*u,57*u)}
  scaleBar(u)
 }else if(s.xy.over){
  c.save();c.translate(X,Y);c.scale(u,u);c.strokeStyle='#dc3824';c.lineWidth=1.8/u
  for(const p of outline.slice(0,2))c.stroke(p)
  c.restore()
 }
 if(s.xy.point){
  const [a,b]=s.xy.point,x=X+u*a,y=Y+u*b
  c.strokeStyle=front?'#112635':'#dc473a';c.lineWidth=1.7;c.beginPath()
  c.moveTo(x,0);c.lineTo(x,h);c.moveTo(0,y);c.lineTo(w,y);c.stroke()
  c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fillStyle='#de3429';c.fill();c.strokeStyle='white';c.stroke()
  put('cross','U '+a.toFixed(2)+'   V '+b.toFixed(2)+' m')
 }
}
function scaleBar(scale){
 const n=[.1,.2,.5,1,2,5,10,20,25,50,100].filter(i=>scale*i<78).pop()||.1
 $('meter').innerHTML=n+' m<i style="width:'+n*scale+'px"></i>'
}
function transform(w,h,local=false){
 const p=dotPoint(s.zone),k=s.map
 const f=Math.max(.18,Math.min((w-26)/span[0],(h-20)/span[1]))*k.k*(local&&p?2.5:1)
 const centre=local&&p?p:center
 const x=w/2-(centre[0]+k.x)*f,y=h/2+(centre[1]+k.y)*f
 return {x,y,f,at:a=>[x+a[0]*f,y-a[1]*f]}
}
function renderPlan(el,local=false){
 const layer=plane(el);if(!layer)return
 const {w,h,c}=layer,t=transform(w,h,local),{f,x,y}=t
 if(s.paper&&!local)loadReference('03')
 const raw=pdfs['03']
 if(s.paper&&!local&&raw?.image){
  const unit=72/.0254/600,[cx,cy]=t.at(dotPoint('A')),ratio=f/unit
  c.drawImage(raw.image,cx-pts.A[0]*ratio,cy-pts.A[1]*ratio,raw.image.width*ratio/raw.scale,raw.image.height*ratio/raw.scale)
 }else{
  c.save();c.translate(x,y);c.scale(f,-f);c.lineJoin='round'
  for(const j of [1,2,3,4,5,7,9,6,8,10,11,12,13,14,15,16]){
   const {trace}=meshes[j]
   if(solids.includes(j)){
    if(j===1){c.shadowColor='#25344127';c.shadowBlur=14;c.shadowOffsetY=4}
    c.fillStyle=siteColors[j];c.fill(trace);c.shadowColor='transparent'
   }else{c.strokeStyle=siteColors[j];c.lineWidth=Math.max(j===16?.55:.2,(j===16?1.1:j===15?.9:.6)/f);c.stroke(trace)}
  }
  c.restore()
 }
 if(!local)scaleBar(f)
 pins(local?'volumePins':'planPins',t.at,w,h,local)
}
function pins(id,fn,w,h,right=false){
 const container=$(id),order=[s.zone,...keys.filter(k=>k!==s.zone)],list=[],lines=[]
 const taken=[[w-32,h-32],[w-32,h-82]]
 if(!right)taken.push([43,h-26])
 for(const k of order){
  const coord=dotPoint(k)
  if(!coord)continue
  const [x,y]=fn(coord)
  if(!isFinite(x+y)||x<0||x>w||y<0||y>h)continue
  let best
  for(let r=0;r<165&&!best;r+=7)for(let i=0;i<18;i++){
   let angle=i*Math.PI/9,px=x+r*Math.cos(angle),py=y+r*Math.sin(angle)
   if(px<22||px>w-22||py<22||py>h-22||taken.some(([a,b])=>Math.abs(a-px)<45&&Math.abs(b-py)<45))continue
   best=[px,py];break
  }
  if(!best)continue
  taken.push(best)
  const [a,b]=best,color=s.zone===k?'#b92b21':'#365661'
  if(Math.hypot(a-x,b-y)>4)lines.push('<path d="M'+a+','+b+' L'+x+','+y+'" stroke="'+color+'" stroke-width="1.4"/><circle cx="'+x+'" cy="'+y+'" r="3" fill="'+color+'"/>')
  list.push([k,a,b])
 }
 const active=document.activeElement?.parentNode===container?document.activeElement.dataset.pin:''
 container.innerHTML='<svg aria-hidden="true" class="leaders">'+lines.join('')+'</svg>'+list.map(([k,x,y])=>'<button class="pin" style="left:'+x+'px;top:'+y+'px" data-pin="'+k+'" aria-current="'+(s.zone===k)+'" aria-label="定位 '+k+' '+book[k][0]+'"><span>'+k+'</span></button>').join('')
 if(active)container.querySelector('[data-pin="'+active+'"]')?.focus({preventScroll:true})
}
for(const id of ['planPins','volumePins'])$(id).onclick=e=>{const p=e.target.closest('button[data-pin]');if(p)select(p.dataset.pin)}
on('layerName',async()=>{
 const idx=[0,1,2,3,4,6,5,7][s.a.part]
 try{
  const record=await (await fetch('/worlds/ad/A.json')).json(),parts=record.components
  const rec=parts.find(c=>c.index===idx)
  modal(rec.id+'　'+rec.title['zh-Hant'],'<p id="provenance"></p><h3>構件群</h3><p id="groupNames"></p><div id="ids"></div><div class="actions"><a id="inspect" class="action" href="/worlds/ad/?zone=A&amp;lang=zh-Hant&amp;from=meeting&amp;inspect=1">查閱構件索引 ↗</a></div><p class="hint">A2-01／PDF 06 核對底層輪廓。分區落點、上部截面、接頭及受力待技師審查。此為概念模型，未交付施工 BIM 或 IFC。</p>')
  on('inspect',remember)
  for(const v of record.bim.systems.filter(g=>g.layer===idx)){
   const title=document.createElement('h3'),scope=document.createElement('p'),ids=document.createElement('p')
   title.textContent=v.name['zh-Hant']+' ・ '+v.code;scope.textContent=v.status['zh-Hant']
   ids.className='hint';ids.textContent=v.items[0].id+(v.items.length>1?' 至 '+v.items.at(-1).id:'')+'　'+v.source
   $('ids').append(title,scope,ids)
   if(v.items.some(part=>part.id==='KH-A-STR-003'))ids.insertAdjacentHTML('afterend',f06Detail)
  }
  put('provenance',rec.scope);put('groupNames',rec.objects.map(o=>o.split('∙').pop().trim()).join('、'))
 }catch{message('無法開啟構件資料，請檢查網路。')}
})
function prepare(){
 if(rendering||(reg()?registered:model&&(!dual()||twin)))return
 rendering=true
 const planOnly=reg()
 import(planOnly?'./assembly.js':'./arches.js').then(async lib=>{
  if(planOnly){registered=await lib.assembly($('registered'));return}
  if(!model)model=await lib.assembly($('owner'),fallback)
  if(dual()&&!twin)twin=await lib.assembly($('twin'),fallback)
 }).catch(err=>{console.error(err);fallback()}).finally(()=>{rendering=false;queue()})
}
function fallback(){
 s.low=true;s.mode='paired';failed='此裝置無法顯示 3D，已切至低運算模式。';message(failed);sync()
}
function paint(){
 show('loader',false)
 if(s.focus!=='right'){
  if(reg()||dual())$('planPins').replaceChildren()
  if(reg())renderRegistered($('plan'),false)
  else if(!dual())renderPlan($('plan'))
 }
 if(s.low||isModel()||photo())$('volumePins').replaceChildren()
 if(s.low&&!photo()&&!isA()&&s.focus!=='left')renderPlan($('still'),true)
 if(s.low||photo())return
 if(isModel()){
  if(reg()){
   if(!registered){show('loader',true);prepare();return}
   if(s.focus!=='left'&&size($('registered'))){registered.apply(s.a,null,xyProjection());registered.render();renderRegistered($('overlay'),true)}
   return
  }
  if(!model||dual()&&!twin){show('loader',true);prepare();return}
  const view=dual()?{...s.a,mask:[1,0,0,0,0,0],time:0}:s.a
  if(s.focus!=='left'&&size($('owner'))){
   model.apply(view,dual()?false:null);model.render()
  }
  if(dual()&&s.focus!=='right'&&size($('twin'))){twin.apply(view,true,null);twin.render()}
 }else if(s.focus!=='left'){
  const r=size($('volume'));if(!r)return
  try{
   if(!relief)relief=siteEngine($('volume'))
   const pos=dotPoint(s.zone),a=s.site,xy=pos?pos.slice(0,2):SITE.center.slice()
   const project=relief({xy,yaw:a.yaw,pitch:a.pitch,zoom:a.zoom,r:pos?Math.max(170,225*r.h/r.w)/a.zoom:0})
   pins('volumePins',project,r.w,r.h,true)
  }catch(err){console.error(err);fallback()}
 }
}

const agendaNote='請建築師與技師核對分流、高差、風雨與颱風設計。所有議題均待審查，不代表工程安全結論。'
const items=()=>agenda.map((k,i)=>{
 const [title,id,state,scope,q,base,idea,other]=book[k],r=sheets[id]
 return [(i+1)+'  '+(k==='S'?'':k+'　')+title,r.doc+'  '+r.date+'  PDF '+id+(other?'　另參 PDF '+other:'')+'　'+state+'　'+scope,q,'紀錄　'+(draft[k]?.text||'＿＿＿＿＿＿＿＿＿＿＿＿＿＿')]
 }).concat(draft.K?.text?[[boundary,'既有紀錄',draft.K.text]]:[])
const lists=[
 ['地主 Q&A','請勾選已討論的項目，再標記待誰確認。勾選只代表本次討論進度，工程事項仍由專業人員審查。',[
 'A–K 範圍、進出口和餐廳周邊道路如何銜接？K 區界線如何確認？KML 與新版 CAD、測量地界差異由誰協調？',
 '夜間是否以餐廳暖光、鯨尾主景、鳥居和步道導引、濕地低光及停車後勤工作照明分區？是否以學校團體與親子為主，也開放一般訪客？餐飲與研習共用、規模及開放順序如何安排？',
 '是否依滯洪池鯨身、保留空地、餐廳、獨立翹尾的順序？確認連續圓拱透光屋面、兩側落地玻璃及無中柱意向，二樓是否開放觀景？',
 'B 冒險、C 探索或團康、D 生態教育或養殖，分別需要哪些設施？人工濕地與水循環如何配合？滯洪範圍、有效容量與出流請技師統一核對。',
 'E 管理、F 販售與 G 鳥居如何銜接？日式景觀、在地蚵殼材料、神社意象、汀步及軸線如何取捨？',
 'H、I 的廁所與兩處 J 如何釐清？有無住宿需求，應在哪區？',
 '是否沿用單向環道？小客車、遊覽車與停車需求如何分配？親子、長者及無障礙路線如何避開送貨與緊急車輛？',
 'BIPV 雙玻採光與遮陽如何權衡？是否自發自用、搭配儲冰或能源教育？維護如何安排？請專業團隊再確認施工可行性。']],
 ['建築師服務範圍・待確認','這是工作範圍問題清單，並非契約。委任、責任分工與正式核准均須另行確認。',[
 '誰提供最新 CAD／PDF、地籍、測量和高程？請以 A1-02 可辨識的道路交點複核 KML 與測量地界差異，確認版次與權責。',
 'A–K 的全區、各建物、景觀與外部銜接，服務邊界在哪裡？',
 '概念設計、基本設計、細部設計及施工圖各階段包含哪些成果？',
 '結構、機電、消防、滯洪與排水、光電、景觀及無障礙如何分工和整合？',
 '誰負責建管、法規檢討、申請與各專業簽證？',
 'DWG、PDF、IFC、BIM、3D 及修訂資料須交哪些格式和精度？',
 '材料規格、施工協調、現場查驗與監造是否納入？',
 'AI 顧問限概念、空間資訊與協作平台。正式工程由哪些實際受委任專業人員負責？',
 '里程碑、審閱人、核准者與變更流程如何安排？']]
]
const statusFor=i=>i?['待建築師確認','待專業審查','已確認']:['待地主確認','待專業審查','已確認']
const listRec=(i,j)=>draft['q'+i+'-'+j]||{seen:false,status:0,text:''}
function saveDraft(){
 try{sessionStorage.setItem(NS,JSON.stringify(draft));return true}catch{return false}
}
function showList(i){
 const [title,help,questions]=lists[i],options=statusFor(i)
 modal(title,'<div class="actions"><button class="action" id="toLog">回議程與匯出</button><button id="toOther">'+(i?'地主 Q&A':'建築師服務範圍')+'</button></div><p class="hint">'+help+' '+storageLabel+'</p><p id="qaProgress" role="status"></p>'+
 questions.map((q,j)=>'<div class="qrow"><label><input type="checkbox" id="seen'+j+'"><span>'+(j+1)+'　'+q+'</span></label><select aria-label="第 '+(j+1)+' 題確認狀態" id="qs'+j+'">'+options.map((o,n)=>'<option value="'+n+'">'+o+'</option>').join('')+'</select><textarea id="qa'+j+'" maxlength="2500" rows="1" aria-label="第 '+(j+1)+' 題本機備註" placeholder="本機備註"></textarea></div>').join(''))
 const progress=()=>put('qaProgress','本次已討論 '+questions.filter((q,j)=>listRec(i,j).seen).length+' / '+questions.length+' 題')
 questions.forEach((q,j)=>{
  const o=listRec(i,j),box=$('seen'+j),select=$('qs'+j),memo=$('qa'+j)
  box.checked=!!o.seen;select.value=o.status;memo.value=o.text||''
  box.onchange=select.onchange=memo.oninput=()=>{
   draft['q'+i+'-'+j]={seen:box.checked,status:+select.value,text:memo.value}
   progress();if(!saveDraft())put('qaProgress','此分頁無法暫存，請儘速匯出。')
  }
 })
 on('toOther',()=>showList(1-i));on('toLog',()=>showNotes());progress()
}
function report(){
 const title='鯤海遊憩生態教育園區　建築師會議',root=$('print'),el=(parent,tag,t)=>{let n=document.createElement(tag);if(t)n.textContent=t;parent.append(n);return n}
 root.replaceChildren();el(root,'h1',title);el(root,'p',agendaNote)
 const rows=items()
 lists.forEach(([name,guide,questions],i)=>{
  rows.push([name,guide])
  questions.forEach((q,j)=>{const v=listRec(i,j);rows.push([(v.seen?'☑ ':'☐ ')+(j+1)+'　'+q,statusFor(i)[v.status]+'　'+v.text])})
 })
 for(const [subject,...lines] of rows){
  const row=el(root,'article');el(row,'h2',subject);for(const t of lines)el(row,'p',t)
 }
 return [title,agendaNote,...rows.map(v=>v.join('\n'))].join('\n\n')
}
window.addEventListener('beforeprint',report)
function showNotes(summary=false){
 const k=s.zone
 modal(summary?'主持總結':'議程與紀錄','<div class="actions"><button id="owners">地主 Q&A</button><button id="sow">建築師服務範圍</button></div><p class="hint">'+storageLabel+'</p>'+
 (summary?'':'<strong>'+k+'　'+nd()[0]+'</strong><p>'+nd()[4]+'</p><label>問題、決議與跟進人員<textarea id="draft" rows="4" maxlength="6000"></textarea></label><div id="saved" class="hint"></div>')+
 '<div class="actions"><button class="action" id="saveFile">匯出文字檔</button><button id="printPage">列印全部</button><button id="resume">'+(summary?'結束主持':'回圖面')+'</button></div><h3>主持順序</h3><p class="hint">'+agendaNote+'</p>'+
 agenda.map((c,i)=>'<button class="line" data-task="'+c+'"><span><strong>'+(i+1)+'　'+(c==='S'?'':c+' ')+book[c][0]+'</strong><br>'+book[c][4]+'</span><span>'+(draft[c]?.text?'已記錄':'開啟')+'</span></button>').join(''))
 on('owners',()=>showList(0));on('sow',()=>showList(1))
 if(!summary){
  $('draft').value=draft[k]?.text||''
  $('draft').oninput=()=>{
   draft[k]={text:$('draft').value};mark()
   try{sessionStorage.setItem(NS,JSON.stringify(draft));put('saved','已暫存在此分頁，未上傳。')}
   catch{put('saved','瀏覽器禁止暫存。請先匯出，重新整理後紀錄會消失。')}
  }
 }
 on('resume',()=>{close();if(summary&&host)hostToggle()})
 on('printPage',()=>{close();report();window.print()})
 on('saveFile',()=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+report()],{type:'text/plain;charset=utf-8'}));a.download='鯤海－建築師會議紀錄.txt';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 })
 for(const b of all('[data-task]'))b.onclick=()=>{close();select(b.dataset.task)}
}
on('notes',()=>showNotes());on('record',()=>showNotes())
function share(){
 const url=bookmark(s)
 modal('空間書籤','<p><strong>'+s.zone+'　'+nd()[0]+'</strong></p><p class="hint">連結可還原分區、鏡頭、圖層與對照模式。畫框隨螢幕調整，不包含筆記或主持進度。</p><input readonly aria-label="此視角的連結" id="url"><div class="actions"><button class="action" id="copy">複製連結</button><button id="keep">存到此裝置</button></div><p id="result" role="status"></p><div id="local"></div>')
 $('url').value=url
 on('copy',async()=>{
  try{await navigator.clipboard.writeText(url);put('result','已複製空間連結。')}
  catch{$('url').select();put('result','請從已選取的欄位複製連結。')}
 })
 function list(){
  $('local').replaceChildren()
  for(const item of stored){
   const b=document.createElement('button');b.className='line';b.textContent=/^(?:K\s)|[?&]zone=k(?:[&#]|$)/i.test(item.label+' '+item.url)?'K · '+boundary:item.label
   b.onclick=()=>{history.replaceState(null,'',item.url);restore();close()};$('local').append(b)
  }
 }
 on('keep',()=>{
  const date=new Date().toLocaleString('zh-TW',{hour12:false})
  stored=[{url,label:s.zone+' '+nd()[0]+'　'+$('caption2').textContent+'　'+date},...stored.filter(o=>o.url!==url)].slice(0,12)
  try{localStorage.setItem(NS+'.views',JSON.stringify(stored));list();put('result','已存於這個瀏覽器，保留最近十二筆。')}
  catch{put('result','無法儲存，請複製連結。')}
 })
 list()
}
on('share',share)
function restore(){s=readState();host=false;selected=false;sync()}
window.addEventListener('hashchange',restore)
window.addEventListener('popstate',restore)
function layers(){
 if(reg()){
  modal('A2-01　底層平面對照','<div class="actions"><button id="edges" class="action">'+(s.xy.over?'隱藏':'顯示')+'原圖輪廓</button><button id="clearPt">清除交叉線</button></div><p>同尺度正投影。點選任一側放置共同的 XY 交叉線，拖曳移動兩圖。左側可在向量圖與 PDF 06 間切換。</p><p>右圖取模型底層，紅線為原圖輪廓。以 P1 為局部原點，僅核對平面輪廓及軸線。讀數供參照，請以原圖尺寸為準。</p>')
  on('edges',()=>{s.xy.over=!s.xy.over;close();sync()});on('clearPt',()=>{s.xy.point=null;close();sync()});return
 }
 if(!isModel()){s.model=true;changeMode('paired')}
 const a=s.a
 dialog.classList.add('palette')
 modal('A 區構件與概念光照','<div class="tools">'+lights.map((v,i)=>'<button data-lighting="'+i+'">'+v+'</button>').join('')+'</div><p class="hint">同視角概念光照，未做照度或日照計算。餐廳採暖光，獨立鯨尾為主景，濕地維持低光。</p><div class="tools">'+parts.map((v,i)=>'<button data-part="'+i+'" '+(dual()?'disabled':'')+'>'+v+'</button>').join('')+'</div>'+
 (dual()?'<p class="hint">並排時僅顯示拱架，對照中央圓管。</p>':'<label>六層分解　<output id="explodeValue"></output><input id="explode" type="range" min="0" max="100" value="'+Math.round(a.time*25)+'"></label>')+
 '<button id="slice">沿長軸剖切</button><label id="depthLine">剖切位置　<output id="depthValue"></output><input id="depth" type="range" min="-293" max="293" value="'+Math.round(a.cutX*1000)+'"></label><p class="hint">A.1 白色分枝拱含邊柱、拱肋及承托，A.2 為弧形光電外皮。中央管僅為比較選項。主次結構分工、接頭、高度及荷載待技師確認。剖視未封口。</p><div class="actions">'+f06+'<button class="action" id="done">回模型</button><button id="allOn">重設圖層</button></div>')
 const update=()=>{
  for(const b of all('[data-lighting]'))b.setAttribute('aria-pressed',+b.dataset.lighting===a.light)
  for(const b of all('[data-part]'))b.setAttribute('aria-pressed',!b.disabled&&!!(b.dataset.part==='6'?a.tube:b.dataset.part==='7'?a.road:a.mask[b.dataset.part]))
  if(!dual())put('explodeValue',Math.round(a.time*25)+'%')
  pressed('slice',a.cut);show('depthLine',a.cut);put('depthValue',Math.round((a.cutX+.293)/.586*100)+'%')
  selected=false;sync()
 }
 for(const b of all('[data-lighting]'))b.onclick=()=>{a.light=+b.dataset.lighting;update()}
 for(const b of all('[data-part]'))b.onclick=()=>{
  const i=+b.dataset.part
  if(i===7)a.road=!a.road
  else if(i===6){a.tube=+!a.tube;if(a.tube)a.mask[0]=1}
  else if(a.mask[i]&&a.mask.slice(0,dual()?5:6).filter(Boolean).length<2)return
  else {a.mask[i]=+!a.mask[i];if(i===0&&!a.mask[i])a.tube=0}
  update()
 }
 on('done',close);on('slice',()=>{a.cut=!a.cut;update()})
 on('allOn',()=>{Object.assign(a,{mask:[1,1,1,1,1,1],light:1,cut:false,cutX:0,time:0,tube:0,road:true});if(!dual())$('explode').value=0;$('depth').value=0;update()})
 if(!dual())$('explode').oninput=e=>{a.time=+e.target.value/25;update()}
 $('depth').oninput=e=>{a.cutX=+e.target.value/1000;update()};update()
}
dialog.addEventListener('close',()=>dialog.classList.remove('palette'))
on('layers',layers)
function more(){
 const aux=nd()[7],links=aux?'<a id="also" target="_blank" rel="noopener" href="/plates/'+aux+'.jpg">'+s.zone+'　'+nd()[8]+' JPG '+aux+' ↗</a>':''
 modal('圖面、模型與操作','<div class="actions">'+(isA()?f06:'')+links+'<button id="qa" class="action">地主與建築師 Q&A</button><button id="table">A2-01 平面模型</button><a href="/review/structures/?lang=zh-Hant#priority">優先參考</a><a href="/control/?lang=zh-Hant">Z0–Z4 控制中心</a><a href="/review/?lang=zh-Hant">互動圖面</a><a href="/voyage/?zone='+s.zone+'">4 分鐘長鏡頭</a><a href="/tour/?lang=zh-Hant">18 站導覽</a><a href="/directory/?lang=zh-Hant">全站目錄</a><button id="picture">A 區圓拱示意</button><button id="lite">切換低運算</button></div>'+
 '<h3>從分區開始</h3><p>選擇圈號，兩邊會切到相同分區。A 區的「3D 場景」是新屋頂方案，按「疊圖」核對 A2 底層。構件模型使用與 3D 場景相同的餐廳幾何。B–J 的基地浮雕依原圖繪製，場景中的道路、建物和植栽為提案。'+boundary+'</p><p>拖曳旋轉，雙指或滾輪縮放。Shift 加拖曳可平移餐廳。並排模式在 A 區比較圓管，在其餘區對照原用途與待核議題。</p><p>鍵盤 A–J 選區，← → 換區，Home 回全區，R 重設，V 並排，S 書籤，N 紀錄，L 低運算，Enter 投影，Esc 關閉。</p><p class="hint">A 區構件模型限研究使用。新版白色分枝拱架、無中柱、連續半透明屋面請看 3D 場景。桌上 AR 使用同源圓拱模組，請在相容裝置確認擺放尺寸。現場網路不穩時可事先從控制中心下載獨立版。會議連結及圖面需連網。</p>')
 on('table',drawingTable);on('qa',()=>showList(0));on('picture',()=>{close();select('A');changeMode('picture')});on('lite',()=>{close();toggleLow()})
}
on('more',more)
function openAR(){
 remember()
 if(!isA()){
  const k=s.zone
  if(!/^[B-J]$/.test(k))return
  const u='/ar/'+k+'/'
  modal(k+'　'+nd()[0]+' · 1:200','<div class="actions"><a class="action" id="arSite" href="'+u+'?lang=zh-Hant&from=meeting">3D 與桌上 AR</a><a download href="'+u+k+'.glb">Android · GLB ↓</a><a download href="'+u+k+'.usdz">iOS · USDZ ↓</a></div><p>'+labels[k]+'</p><img id="qr" src="'+u+'qr.png" alt="手機掃描開啟 '+k+' 區桌上概念模型"><p>按開啟 3D 才載入模型。實機擺放尚待驗證，請在相容裝置核對毫米尺寸。此為桌上討論模型，未做現地 1:1 校準。</p>')
  return
 }
 modal('圓拱餐廳　·　桌上 AR 1:200','<div class="actions"><a id="arSite" class="action" href="/ar/?lang=zh-Hant&from=meeting">3D 與桌上 AR</a><a id="arZip" download href="/ar/KunHai-Restaurant-AR-offline.zip">離線包</a></div><p>手機請掃描正式站網址，選擇整體或六層拆解。白色分枝拱、圓弧光電屋面與 3D 場景採用同一來源模組。上部結構和接頭待核。</p><img id="qr" src="./tabletop-qr.png" alt="手機開啟圓拱餐廳 AR 的網址 QR 碼"><p>相容的 iPhone、iPad 或 Android 裝置可嘗試 AR。實機擺放和透明度尚待驗證。請先核對模型上 10 m 的標尺是否為 5 cm。</p><div class="actions"><a href="/ar/7309-owner-200.glb" download>Android · GLB ↓</a><a href="/ar/7309-owner-200.usdz" download>iOS · USDZ ↓</a><button id="flatAr">原 A2-01 平面</button></div><p class="hint">離線包解壓後可開啟 index.html 觀看 3D。原生 AR 及外部圖面需連網。</p>')
 on('flatAr',drawingTable)
}
on('modelAR',openAR)
function drawingTable(){
 modal('A2-01 平面桌模　1:200','<p>依餐廳壹層圖製作的平面桌模。供核對輪廓與軸線，沒有新屋頂或立體拱架。實機 AR 擺放與比例尚待確認。</p><div class="actions"><a class="action" id="quickLook" rel="ar" href="/review/A2-01_tabletop_1-200.usdz#allowsContentScaling=0"><img width="24" height="24" src="/apple-touch-icon.png" alt="">iOS 快速查看</a><a id="glbLink" download href="/review/A2-01_tabletop_1-200.glb">Android · GLB ↓</a><a id="usdLink" download href="/review/A2-01_tabletop_1-200.usdz">iOS · USDZ ↓</a><a href="/plates/06.jpg" target="_blank" rel="noopener">JPG 06</a></div><p class="hint">請在相容的 iPhone 或 iPad 開啟快速查看。無法使用 AR 時，可回到 A 區進入 3D 場景或檢視原圖。</p><div class="actions"><button id="toA">A 區會議</button></div>')
 on('toA',()=>{close();select('A')})
}

async function fullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
 }catch{message('此瀏覽器無法全螢幕。可用圖框右上角放大單圖。')}
}
on('full',fullscreen);document.addEventListener('fullscreenchange',()=>{pressed('full',!!document.fullscreenElement);queue()})
document.addEventListener('keydown',e=>{
 if(document.querySelector("#khPlate[open]")||dialog.open||e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return
 const k=e.key.toUpperCase()
 if(k==='ENTER'&&e.target.closest('button,a'))return
 const commands={ARROWLEFT:()=>walk(-1),ARROWRIGHT:()=>walk(1),HOME:()=>select('S'),R:reset,V:toggleCompare,S:share,N:()=>showNotes(),L:toggleLow,ENTER:fullscreen,ESCAPE:()=>{s.focus='';sync()}}
 if(/^[A-J]$/.test(k))select(k)
 else if(Object.hasOwn(commands,k))commands[k]()
 else return
 e.preventDefault()
})
function pane(id){
 const el=$(id),points=new Map(),left=id==='flat'
 const modelSide=()=>dual()||!left&&isModel(),flatSide=()=>left||s.low
 function zoom(f){
  if(reg())s.xy.k=clamp(s.xy.k*f,.65,14)
  else if(modelSide())s.a.zoom=clamp(s.a.zoom*f,.48,5)
  else if(flatSide())s.map.k=clamp(s.map.k*f,.65,12)
  else s.site.zoom=clamp(s.site.zoom*f,.6,12)
  queue()
 }
 for(const b of el.querySelectorAll('[data-zoom]'))b.onclick=()=>zoom(+b.dataset.zoom)
 el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-190,190)*.0025))},{passive:false})
 let far=false,start,distance=()=>{const [u,v]=points.values();return Math.hypot(u.x-v.x,u.y-v.y)}
 el.onpointerdown=e=>{
  if(e.target.closest('button')||!left&&photo()||e.button!==0)return
  const p={x:e.clientX,y:e.clientY}
  points.set(e.pointerId,p);el.setPointerCapture(e.pointerId)
  far=points.size>1;start=p
 }
 el.onpointermove=e=>{
  const p=points.get(e.pointerId);if(!p)return
  const old=points.size>1?distance():0
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(points.size>1){if(old>1)zoom(distance()/old);return}
  if(!far&&Math.hypot(start.x-e.clientX,start.y-e.clientY)<3)return
  far=true
  if(reg()||!modelSide()&&flatSide()){
   const obj=reg()?s.xy:s.map,scale=reg()?xyProjection().scale:transform(el.clientWidth,el.clientHeight,!left).f
   obj.x=clamp(obj.x-dx/scale,-1000,1000);obj.y=clamp(obj.y+(reg()?-dy:dy)/scale,-1000,1000)
  }else if(modelSide()){
   const a=s.a
   if(e.shiftKey){a.u=clamp(a.u+dx/el.clientWidth,-1,1);a.v=clamp(a.v-dy/el.clientHeight,-1,1)}
   else {a.yaw-=dx*.008;a.pitch=clamp(a.pitch+dy*.008,.035,Math.PI/2)}
  }else{s.site.yaw-=dx*.32;s.site.pitch=clamp(s.site.pitch+dy*.28,-89,-9)}
  queue()
 }
 el.onpointercancel=el.onlostpointercapture=e=>points.delete(e.pointerId)
 el.onpointerup=e=>{
  if(!points.delete(e.pointerId)||far)return
  if(reg()){
   const b=el.getBoundingClientRect(),o=xyProjection()
   s.xy.point=[o.x+(e.clientX-b.x-b.width/2)/o.scale,o.y+(e.clientY-b.y-b.height/2)/o.scale];sync()
  }else if(modelSide()&&model){
   const hit=(left?twin:model)?.pick(e.clientX,e.clientY)
   selected=!!hit
   if(hit){s.a.part=hit.i;s.a.glass=+!!hit.carrier}
   sync()
  }
 }
 new ResizeObserver(queue).observe(el)
}
pane('flat');pane('space');sync();if(new URL(location.href).searchParams.get('table')==='1'&&isA())openAR()

