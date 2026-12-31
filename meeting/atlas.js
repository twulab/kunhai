const lang=new URL(location.href).searchParams.get('lang');
const idx=Math.max(0,['zh-Hant','en','ja','ko'].indexOf(lang))
export const boundary=["K 區｜不納入本期公共遊憩與停車規劃，界線待確認。","Zone K is outside this phase’s public recreation and parking plans. Boundary to be confirmed.","K 区は今期の一般向けレクリエーション・駐車場計画の対象外です。境界は確認中です。","K 구역은 이번 단계의 공공 여가 및 주차 계획에서 제외됩니다. 경계는 확인 중입니다."][idx]
function backToSite(){
 const u=new URL(location.href);u.hash='';u.search='';u.searchParams.set('zone','S')
 if(idx)u.searchParams.set('lang',lang)
 history.replaceState(null,'',u);return defaults('S')
}
export const catalogue={
 S:['全區總覽','03','全區圈號已對照','原圖 A–J・K '+["界線待確認","Boundary pending","境界確認中","경계 확인 중"][idx],'親子、長者與無障礙動線如何和送貨、緊急車輛分流？請核對場地高差及風雨遮蔽。'+' '+boundary,'全區平面 A1-02，A–J 依原圖圈號。','分區界線、高程和地理方向仍待測量。'],
 A:['親子餐廳','06','底層 XY 已核對','白拱架與透光屋面待核','確認滯洪池鯨身 → 保留空地 → 餐廳 → 獨立高翹鯨尾。白色 LGS 拱架與深色半透明 BIPV 如何排水、抵禦颱風？','壹層 A2-01，僅底層平面可作幾何對照。','偏好白色拱架與半透明光電屋頂。二樓、結構及材料待核。','07','貳層'],
 B:['極限冒險場','08','原圖圈號已對照','設施配置待核','滯洪池如何因應暴雨？請核對池岸高差、退縮與救援通道。','極限冒險場原平面。','核對設施範圍、落地緩衝與救援路徑。'],
 C:['探索教育場','09','團康提案待核','原圖為探索教育場','若調整為團康用途，關卡、集合空間及救援動線如何配合？','原圖為探索教育場。','團康用途尚待核圖，未變更原配置。'],
 D:['生態教育屋','11','養殖提案待核','原圖為生態教育屋','養殖提案會如何影響教育動線、池岸退縮及排水？','原圖為生態教育屋。','養殖提案需核對池岸及排水。'],
 E:['園區管理室','12','周邊提案待核','原圖為園區管理室','管理室如何維持入口視線？周邊提案是否影響通行？','原圖為園區管理室。','G 區鳥居為待核提案，須核對出入口視線。'],
 F:['紀念品販賣部','10','周邊提案待核','與 G 共用圖面','神社意象販賣部如何銜接 G 區？排隊人潮會和補貨路線交叉嗎？','原圖為紀念品販賣部，與 G 共用圖面。','G 區鳥居為待核提案，尚未定位。'],
 G:['牌坊','10','鳥居柱距待核','原圖為牌坊','牌坊圖面柱距不一致。請核對鳥居、汀步與神社意象的軸線、淨高及基礎。','原圖為牌坊，與 F 共用圖面。','請核對淨高、基礎和地下管線。'],
 H:['廁所一','14','住宿提案待核','原圖仍為廁所一','住宿提案要採用哪張新圖？請確認範圍及既有衛生設施如何處理。','H 原圖為廁所一，與 I 共用圖面。','新住宿尚缺核定圖面，未將原圈號當作住宿界線。'],
 I:['廁所二','14','原圖圈號已對照','地坪與管線待核','入口地坪高差、無障礙路線和污水接管如何協調？','I 原圖為廁所二，與 H 共用圖面。','請核對高差、出入口和污水接管。'],
 J:['團康活動區','03','第二處 J 待核','附圖只含廁所','請核對第二處 J 男生盥洗室、團康區和廁所的界線。住宿需求在哪一區？','J 依 A1-02 原圈號。另附 PDF 13 廁所圖。','第二處 J 的標註與範圍尚待核對。','13','廁所圖'],
}
export const parts=['白色 LGS 分枝拱','弧面 BIPV','落地玻璃與入口','獨立鯨尾','陳設與植栽','觀景層','中央圓管','道路與出入口']
export const lights=['上午','正午','夕陽','夜間']
export const keys=Object.keys(catalogue)
export const icons={
 back:'M20 12H4M11 5l-7 7 7 7',next:'M4 12h16M13 5l7 7-7 7',out:'M6 18 18 6M6 6h12v12',play:'M6 4v16l14-8z',note:'M5 4h14v17H5zM9 2v4M15 2v4M9 11h6M9 15h4',bookmark:'M6 3h12v18l-6-4-6 4z',full:'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',more:'M4 12h1m6.5 0h1m6.5 0h1',pdf:'M5 2h9l5 5v15H5zM14 2v6h5M8 13h8M8 17h5',expand:'M4 10V4h6M14 20h6v-6M4 4l6 6m10 10-6-6',layers:'M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',plus:'M4 12h16M12 4v16',minus:'M4 12h16',site:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',reset:'M4 11a8 8 0 1 1 1 6M4 4v7h7',pair:'M2 4h8v16H2zM14 4h8v16h-8z',leaf:'M5 19C2 4 13 7 20 3c1 15-6 19-15 16Zm-2 3 12-11',x:'M5 5l14 14M19 5 5 19'}
export const initialA=()=>({yaw:-.65,pitch:.38,zoom:1,time:0,u:0,v:0,mask:[1,1,1,1,1,1],tube:0,road:true,part:1,glass:0,cut:false,cutX:0,light:1})
export const defaults=(zone='A')=>({zone,mode:zone==='A'?'picture':'paired',pic:0,focus:'',low:false,paper:false,model:zone==='A',map:{x:0,y:0,k:1},site:{yaw:-24,pitch:-51,zoom:1},a:initialA(),xy:{x:51,y:14.5,k:1,over:true,point:null}})
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
export function readState(){
 const requested=new URL(location.href).searchParams.get('zone')
 if(/^k$/i.test(requested||'')||/^#(?:zone=)?k$/i.test(location.hash))return backToSite()
 let s=defaults(keys.includes(requested)?requested:'A')
 if(!location.hash.startsWith('#view1='))return s
 try{
  let value=JSON.parse(decodeURIComponent(location.hash.slice(7)))
  if(/^k$/i.test(value.zone||''))return backToSite()
  if(!keys.includes(value.zone))throw Error()
  let state=defaults(value.zone)
  function copy(out,src){
   for(const [key,v] of Object.entries(out)){
    if(Array.isArray(v))continue
    if(v&&typeof v==='object')copy(v,src[key])
    else if(typeof src[key]===typeof v&&(typeof v!=='number'||Number.isFinite(src[key])))out[key]=src[key]
   }
  }
  copy(state,value)
  if(!['paired','registered','compare','picture'].includes(state.mode)||!['','left','right'].includes(state.focus))throw Error()
  if(state.zone!=='A'){state.model=false;if(state.mode==='registered')state.mode='paired'}
  if(state.zone==='S'&&state.mode==='picture')state.mode='paired'
  if(state.zone==='A'&&!state.low&&['registered','compare'].includes(state.mode))state.model=true
  state.pic=state.zone==='A'?Math.round(clamp(state.pic,0,8)):0
  if(state.low&&state.mode==='registered')state.mode='paired'
  const mask=value.a.mask
  if(Array.isArray(mask)&&mask.length===6&&mask.every(k=>k===1||k===0)&&mask.includes(1))state.a.mask=mask
  if(Array.isArray(value.xy.point)&&value.xy.point.length===2&&value.xy.point.every(v=>typeof v==='number'&&Math.abs(v)<5000))state.xy.point=value.xy.point
  for(const [obj,k,lo,hi] of [[state.a,'pitch',.035,Math.PI/2],[state.a,'zoom',.48,5],[state.a,'time',0,4],[state.a,'cutX',-.3,.3],[state.site,'zoom',.6,12],[state.site,'pitch',-89,-9],[state.map,'k',.65,12],[state.xy,'k',.65,14],[state.a,'u',-1,1],[state.a,'v',-1,1]])obj[k]=clamp(obj[k],lo,hi)
  state.a.light=Math.round(clamp(state.a.light,0,3));state.a.part=Math.round(clamp(state.a.part,0,7));state.a.tube=+!!state.a.tube
  for(const obj of [state.map,state.xy])for(const k of ['x','y'])obj[k]=clamp(obj[k],-1000,1000)
  return state
 }catch{return s}
}
export function bookmark(s){
 const u=new URL('/meeting/',location.origin)
 u.searchParams.set('zone',s.zone)
 u.hash='view1='+encodeURIComponent(JSON.stringify(s,(k,v)=>typeof v==='number'?+v.toFixed(8):v))
 return u.href
}
