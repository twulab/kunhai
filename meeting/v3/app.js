import {hash,scene,verify,presets} from './scene.js'
import {create,validate} from './record.js'
const $=id=>document.getElementById(id)
const list=key=>[...document.querySelectorAll('[data-'+key+']')]
const press=(key,current)=>list(key).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===current)))
const bind=(key,f)=>list(key).forEach(b=>b.onclick=()=>f(b.dataset[key]))
const query=new URLSearchParams(location.search)
const names={base:'原案白',finish:'試色銅',pair:'兩版'}
const sample='第六榀主拱維持白色，或另做暖銅色表面樣板比較？'
const blank=question=>({question,assignee:'',due:'',status:'open'})
const ids=['question','assignee','due','status']
const fill=r=>ids.forEach(id=>$(id).value=r[id])
const values=()=>Object.fromEntries(ids.map(id=>[id,$(id).value.trim()]))
const msg=(text,error=false)=>{$('feedback').textContent=text;$('feedback').dataset.error=String(error)}
let timer
function toast(t){
 clearTimeout(timer);$('msg').textContent=t;$('msg').hidden=false
 timer=setTimeout(()=>$('msg').hidden=true,2600)
}
function tab(key){
 press('tab',key)
 list('tab').forEach(b=>$(b.dataset.tab).hidden=b.dataset.tab!==key)
 document.body.classList.toggle('editing',key==='issue');$('content').scrollTop=0
}
function fail(err){
 console.error(err)
 document.body.dataset.error=err.message
 delete document.body.dataset.ready
 $('busy').hidden=false;$('busy').textContent='暫停審閱　·　'+err.message
 $('checkRow').textContent='驗證未完成，無法套用紀錄'
 for(const b of document.querySelectorAll('button,input,textarea,select'))b.disabled=true
}
function storage(key,record){
 try{localStorage.setItem('kh.v3.F06.'+key,JSON.stringify(record));return true}catch{return false}
}
function load(key,m){
 try{
  const raw=localStorage.getItem('kh.v3.F06.'+key)
  return raw?validate(JSON.parse(raw),m):null
 }catch{toast('無法讀取或版本不符，未套用本機紀錄');return null}
}
async function boot(){
 const response=await fetch('manifest.json',{cache:'no-store'})
 if(!response.ok)throw Error('無法讀取清冊')
 const raw=await response.arrayBuffer()
 if(await hash(raw)!=="eaf202fe95a98ac6734ebafa2062d8cb2bb741b62fcf95df12ea5d004c8e124f")throw Error('版本清冊指紋不符')
 const m=JSON.parse(new TextDecoder().decode(raw)),mode0=query.get('variant')??'base',view0=query.get('view')??'close'
 const legal={id:m.element,element:m.element,component:m.component,source:m.source,zone:'A',sheet:m.drawing.sheet,revision:m.versions[mode0]?.revision}
 if(!Object.hasOwn(names,mode0)||!Object.hasOwn(presets,view0)||[...query].some(([k,v])=>query.getAll(k).length!==1||(!['variant','view'].includes(k)&&(!Object.hasOwn(legal,k)||v!==legal[k]))))throw Error('請確認連結中的構件、版本與鏡位')
 const payload=await verify(m)
 if(location.protocol==='https:'||location.pathname.includes('/meeting/v3/')){
  const pdf=$('pdf')
  pdf.removeAttribute('href');pdf.hidden=true
  $('sheetProof').textContent='正在比對原圖檔案…'
  ;(async()=>{
   const result=await fetch('/review/06.pdf',{cache:'no-cache'})
   if(!result.ok)throw Error('找不到原圖')
   const bytes=await result.arrayBuffer()
   if(await hash(bytes)!==m.drawing.sha256)throw Error('原圖指紋不符')
   pdf.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));pdf.hidden=false
   $('sheetProof').textContent='已核對本次載入的 PDF 與版本清冊。'
   $('sheetProof').dataset.state='pass'
  })().catch(err=>{
   $('sheetProof').textContent=err.message+'，已停用原圖連結。下方問題以保存的圖面參照為準。'
   $('sheetProof').dataset.state='block'
  })
 }else{
  $('sheetProof').textContent='本機預覽連至公開原圖。圖面指紋按交付時的原檔比對。'
 }
 create(m,'base',presets[view0],blank(sample))
 $('thumb').src=$('big').src=payload.reference
 await $('thumb').decode()
 let mode=mode0,selected=false,record=load('issue',m),bookmark=load('bookmark',m)
 const viewer=scene($('viewer'),payload,()=>press('preset',''),hit=>highlight(hit,true))
 const current=()=>mode==='pair'?'base':mode
 function highlight(hit,tell=false){
  selected=hit;viewer.display(mode,selected)
  $('pick').setAttribute('aria-pressed',String(selected))
  $('pick').querySelector('span').textContent=selected?'原色':'高亮'
  if(tell)toast(hit?'已選取　'+m.element:'此處未選到第六榀')
 }
 function restore(camera,preset=''){
  $('msg').hidden=true
  viewer.setCamera(camera);press('preset',preset)
 }
 function info(){
  $('dot').classList.toggle('mark',!!record)
  $('linkInfo').hidden=!record
  if(!record)return
  $('origin').textContent=names[record.version]+' · '+(record.issue.assignee?'已填負責人':'未指派')
  $('linkText').textContent=record.revision+' → '+names[mode]+'　同件相符'
 }
 function change(k){
  mode=k;press('version',k);press('sample',k)
  $('split').hidden=k!=='pair';highlight(false);$('msg').hidden=true
  $('activeCode').textContent=k==='pair'?'F06-W ⇄ C':m.versions[k].revision.split('/')[1]
  $('save').textContent=k==='pair'?'以原案白儲存問題與鏡位':'儲存問題與目前鏡位'
  info()
 }
 function locate(){
  if(!record)return
  validate(record,m);restore(record.camera);highlight(true);info()
  const note=names[record.version]+'紀錄已在'+names[mode]+'定位 · F06'
  msg(note);toast(note)
 }
 const linkText=document.createElement('span'),loc=document.createElement('button')
 linkText.id='linkText';loc.id='locate';loc.type='button';loc.textContent='定位問題';loc.onclick=locate
 $('linkInfo').append(linkText,loc)
 bind('tab',tab);bind('version',change);bind('sample',change)
 bind('preset',p=>restore(presets[p],p))
 $('closer').onclick=()=>viewer.zoom(.82);$('farther').onclick=()=>viewer.zoom(1/.82)
 $('reset').onclick=()=>restore(presets[view0],view0)
 $('pick').onclick=()=>highlight(!selected)
 $('remember').onclick=()=>{
  bookmark=create(m,current(),viewer.camera(),blank('鏡位書籤'))
  toast(storage('bookmark',bookmark)?'鏡位已儲存在此瀏覽器':'鏡位僅在本頁有效')
 }
 $('restore').onclick=()=>{
  const source=bookmark||record
  restore(source?.camera||presets[view0],source?'':view0)
  toast(bookmark?'已回到書籤鏡位':record?'已回到問題鏡位':'尚未存鏡位，已回到起點')
 }
 for(const [name,h] of Object.entries({'主拱幾何':m.geometry,'變換矩陣':m.transform,'原案白材質':m.versions.base.material,'暖銅材質':m.versions.finish.material,'A2-01 原圖存檔':m.drawing.sha256})){
  const code=document.createElement('code');code.textContent=h
  $('fingerprints').append(name,code)
 }
 $('checkRow').querySelector('span').textContent='兩版識別碼、幾何與位置一致'
 const sheet=$('big').parentElement
 function scaleSheet(on){
  sheet.classList.toggle('zoomed',on)
  $('zoomSheet').setAttribute('aria-pressed',String(on))
  $('zoomSheet').textContent=on?'看全圖':'局部放大'
  $('panNote').hidden=!on
  sheet.scrollLeft=on?sheet.scrollWidth-sheet.clientWidth:0
  sheet.scrollTop=on?(sheet.scrollHeight-sheet.clientHeight)/2:0
 }
 $('zoomSheet').onclick=()=>scaleSheet(!sheet.classList.contains('zoomed'))
 $('enlarge').onclick=()=>{$('drawing').showModal();scaleSheet(false)}
 $('shrink').onclick=()=>$('drawing').close()
 $('ask').onclick=()=>{
  const q='第六榀主拱投影在 A2-01 鄰軸左側 100 mm，應如何校正平面定位？'
  const prev=$('question').value.trim()
  let next=prev&&prev!==sample&&!prev.includes(q)?prev+'\n'+q:q
  if(prev.includes(q))next=prev
  tab('issue')
  if(next.length>400){msg('請先縮短原問題，內容未變動',true);return}
  $('question').value=next;msg('位置差異已帶入，尚未儲存')
 }
 function save(r){
  validate(r,m);record=r;fill(record.issue);info()
  return storage('issue',record)
 }
 function fresh(){return create(m,current(),viewer.camera(),values())}
 $('form').onsubmit=e=>{
  e.preventDefault()
  try{
   const ok=save(fresh())
   msg(ok?'本機已儲存問題與鏡位，狀態仍待核。':'只保留於此頁，請匯出 JSON。',!ok)
   toast(ok?'已儲存 · '+record.revision:'請匯出 JSON 備份')
  }catch(err){msg(err.message,true);toast(err.message)}
 }
 $('download').onclick=()=>{
  try{
   const data=record&&ids.every(k=>record.issue[k]===values()[k])?record:fresh()
   validate(data,m)
   const blob=new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'})
   const link=document.createElement('a')
   link.href=URL.createObjectURL(blob);link.download='KUNHAI-'+data.revision.split('/')[1]+'-review.json'
   document.body.append(link);link.click();link.remove()
   setTimeout(()=>URL.revokeObjectURL(link.href),6000)
   msg('已匯出 '+data.revision+' 待核紀錄')
  }catch(err){msg(err.message,true)}
 }
 $('upload').onclick=()=>$('file').click()
 $('file').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
   if(file.size>32768)throw Error('檔案超過 32 KiB')
   const incoming=validate(JSON.parse(await file.text()),m)
   const ok=save(incoming)
   locate()
   if(!ok)msg('已套用，瀏覽器未允許寫入儲存空間。',true)
  }catch(err){msg('拒絕匯入 · '+(err instanceof SyntaxError?'不是有效的 JSON':err.message).slice(0,135),true);toast('未套用，原紀錄不變')}
 }
 fill(record?.issue||blank(sample))
 change(mode0);restore(presets[view0],view0)
 $('busy').hidden=true;document.body.dataset.ready='true'
}
document.addEventListener('kh-lost',()=>fail(Error('顯示裝置中斷，請重新載入')))
boot().catch(fail)
