// Neutral review JSON. This checks consistency with a trusted local manifest,
// not authorship, identity, digital signatures or engineering acceptance.
const revisions = {base:'A.7309-R2/F06-W', finish:'A.7309-R2/F06-C'};
const requireOK = (ok, message) => { if (!ok) throw new Error(message); };
function fields(obj, keys, label) {
  requireOK(obj && typeof obj==='object' && !Array.isArray(obj) &&
    [Object.prototype,null].includes(Object.getPrototypeOf(obj)), label+'必須是 JSON 物件');
  for (const k of Reflect.ownKeys(obj)) {
    const d=Object.getOwnPropertyDescriptor(obj,k);
    requireOK(keys.includes(k) && d.enumerable && 'value' in d, label+'有未允許的欄位 '+String(k));
  }
  for (const k of keys) requireOK(Object.hasOwn(obj,k),label+'缺少欄位 '+k);
}
function expected(m,version) {
  requireOK(version==='base'||version==='finish','版本只能是 base 或 finish');
  requireOK(m?.source==='A.7309-R2' && m.component==='KH-A-STR-003' &&
    m.element==='KH-A-STR-003/F06','來源或第六榀構件識別碼不符');
  const d=m.drawing;
  requireOK(d?.sheet==='A2-01' && d.date==='115/07/01','圖號或圖面日期不符');
  function hash(v) {
    requireOK(typeof v==='string' && /^[a-fA-F0-9]{64}$/.test(v),'清冊指紋須為 64 位十六進位字串');
    return v;
  }
  for (const k of ['base','finish']) {
    const v=m.versions?.[k];
    requireOK(v?.revision===revisions[k],'清冊版本代碼不符');
    hash(v.sha256);hash(v.material);
  }
  const v=m.versions[version];
  return {schema:'kunhai-review/1',scope:'pending-review',source:m.source,component:m.component,
    element:m.element,version,revision:v.revision,geometry:hash(m.geometry),transform:hash(m.transform),
    sha256:v.sha256,material:v.material,drawing:{sheet:d.sheet,date:d.date,sha256:hash(d.sha256)}};
}
function cameraOK(c) {
  fields(c,['target','yaw','pitch','distance'],'鏡位');
  const t=c.target;
  requireOK(Array.isArray(t)&&t.length===3&&Reflect.ownKeys(t).length===4&&
    [0,1,2].every(i=>Object.getOwnPropertyDescriptor(t,i)?.enumerable && 'value' in Object.getOwnPropertyDescriptor(t,i)),
    '目標須為完整三維座標');
  function range(x,min,max,key) {
    requireOK(Number.isFinite(x)&&x>=min&&x<=max,'鏡位 '+key+' 必須介於 '+min+' 與 '+max+' 之間');
  }
  range(t[0],-5,5,'X');range(t[1],4,18,'Y');range(t[2],-14,14,'Z');
  range(c.yaw,-6.29,6.29,'水平角');range(c.pitch,-1.4,1.4,'俯仰角');range(c.distance,3,125,'距離');
}
function issueOK(i) {
  fields(i,['question','assignee','due','status'],'議題');
  for(const [s,max,label] of [[i.question,400,'問題'],[i.assignee,64,'負責人']]){
    requireOK(typeof s==='string'&&[...s].length<=max,label+'須為不超過 '+max+' 字的文字');
    requireOK(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/u.test(s),label+'含控制字元');
    const plain=s.normalize('NFKC').replace(/\s+/gu,'');
    requireOK(!/(?:已經?|業經|正式|最終|確定|決議|決定|同意|准予|核准)[：:]?(?:核定|核准|定案|通過|驗收|簽證|批准|採用|施工|決定|確認|同意|生效)|^(?:核定|核准|批准|決議|決定|定案|通過|已完成|結案)(?:$|[：:！!。])|(?:原生|正式)(?:BCF|IFC)|(?:native|official)(?:bcf|ifc)|^(?:approved|accepted|signedoff|closed|resolved)$/iu.test(plain),
      '只接受待核問題，不能宣告核定、決議或原生交換格式');
  }
  requireOK(i.question.trim().length>0,'問題不可空白');
  requireOK(i.assignee===''||i.assignee.trim().length>0,'未指派請留空字串');
  requireOK(['open','review','revisit'].includes(i.status),'僅接受待核、審閱或再議狀態');
  const d=i.due;
  const valid=typeof d==='string' && /^(?!0000)\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d;
  requireOK(d===''||valid,'期限須留空或填入有效的 YYYY-MM-DD 日期');
}
export function validate(record,manifest) {
  const base=expected(manifest,record?.version);
  fields(record,[...Object.keys(base),'createdAt','camera','issue'],'待核紀錄');
  for(const k of Object.keys(base)){
    if(k==='drawing')continue;
    requireOK(record[k]===base[k],'紀錄與清冊不符，請核對 '+k);
  }
  fields(record.drawing,Object.keys(base.drawing),'圖面');
  for (const k of Object.keys(base.drawing)) requireOK(record.drawing[k]===base.drawing[k],'圖面資料不符 '+k);
  const t=record.createdAt;
  requireOK(typeof t==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(t) &&
    Number.isFinite(Date.parse(t))&&new Date(t).toISOString()===t,'建立時間須為有效 ISO UTC 時間');
  cameraOK(record.camera);issueOK(record.issue);
  return record;
}
export function create(m,version,camera,issue) {
  const record={...expected(m,version),createdAt:new Date().toISOString(),camera,issue};
  validate(record,m);
  return {...record,camera:{...camera,target:camera.target.slice()},issue:{...issue}};
}
