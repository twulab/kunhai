window.KHMeeting = function (source, lang) {
  "use strict";
  const root = document.getElementById("bim");
  if (!root) return;
  const bim = source && source.bim;
  const zone = window.kunhaiWorld?.zone || source?.zone || new URLSearchParams(location.search).get("zone") || "A";
  const systems = Array.isArray(bim?.systems) ? bim.systems.filter(s => s && Array.isArray(s.items) && s.items.length) : [];
  const previous = root.querySelector("#bimSystem")?.value;
  const selected = root.querySelector("#bimItem")?.value;
  root.replaceChildren();
  root.hidden = zone !== "A" || !systems.length;
  if (root.hidden) return;
  const words = {
    "zh-Hant": ["BIM 構件查詢","系統","子構件","模型原名","圖面來源","幾何版本","確認狀態","顯示所屬圖層","固定顯示","顯示圖面疊合","已顯示所屬圖層","已顯示圖面疊合","目前無法顯示","待確認","模型節點"],
    en: ["BIM component review","System","Component","Original model name","Drawing source","Geometry revision","Review status","Show associated layer","Always visible","Show drawing overlay","Associated layer visible","Drawing overlay visible","Display unavailable","Pending review","Model node"],
    ja: ["BIM 部材の確認","系統","部材","モデルの原名","参照図面","形状の版","確認状況","該当レイヤーを表示","常時表示","図面を重ねて表示","該当レイヤーを表示中","図面を重ねて表示中","現在は表示できません","確認待ち","モデルノード"],
    ko: ["BIM 부재 검토","시스템","세부 부재","모델 원본 이름","참조 도면","형상 버전","확인 상태","해당 레이어 표시","항상 표시","도면 겹쳐 보기","해당 레이어 표시 중","도면 겹쳐 보는 중","현재 표시할 수 없음","확인 대기","모델 노드"]
  };
  const t = words[lang] || words["zh-Hant"];
  const text = v => (v && typeof v === "object" ? v[lang] ?? v["zh-Hant"] ?? v.en : v) ?? t[13];
  function add(parent, tag, value, css) {
    const e = document.createElement(tag);
    if (value != null) e.textContent = value;
    if (css) e.style.cssText = css;
    parent.append(e);
    return e;
  }
  root.style.cssText = "min-width:0;max-width:100%;margin:16px 0 6px;padding:13px;border:1px solid var(--rule,#163e3928);border-radius:14px;background:#f2f7f4;overflow-wrap:anywhere;line-height:1.42";
  add(root,"h3",t[0],"margin:0 0 10px;color:var(--tide,#0a6466);font-size:15px");
  function selector(name, id) {
    const label = add(root,"label",name,"display:block;margin:9px 0 4px;font-size:13px;font-weight:600");
    label.htmlFor = id;
    const el = add(root,"select",null,"display:block;appearance:auto;-webkit-appearance:menulist;box-sizing:border-box;width:100%;max-width:100%;min-width:0;min-height:42px;padding:6px 9px;border:1px solid #225a5125;border-radius:10px;background:#dcebe6;color:#114e50;font-size:14px;text-overflow:ellipsis;white-space:nowrap;overflow:hidden");
    el.id = id;
    return el;
  }
  const systemSelect = selector(t[1],"bimSystem");
  const itemSelect = selector(t[2],"bimItem");
  const fields = add(root,"dl",null,"margin:12px 0 10px;line-height:1.4;min-width:0");
  fields.setAttribute("aria-live","polite");
  const button = add(root,"button",null,"box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:100%;min-width:0;min-height:44px;padding:8px 10px;font-size:14px;line-height:1.3;text-align:center;white-space:normal");
  button.id = "bimShow";
  button.type = "button";
  const status = add(root,"div",null,"font-size:12px;color:#125554;margin-top:4px");
  status.setAttribute("role","status");
  function field(key, value, id) {
    add(fields,"dt",key,"color:#436568;font-size:12px;font-weight:560;margin-top:7px");
    const val = add(fields,"dd",text(value),"margin:2px 0 0;font-size:14px;overflow-wrap:anywhere;white-space:normal;min-width:0");
    if (id) {
      val.id = "bimId";
      val.style.cssText += ";font:650 15px/1.5 ui-monospace,monospace;color:#075e60;user-select:text";
    }
  }
  for (const s of systems) add(systemSelect,"option",s.code+" · "+text(s.name)).value=s.code;
  if (systems.some(s=>s.code===previous)) systemSelect.value=previous;
  function display() {
    const sys=systems[systemSelect.selectedIndex], item=sys.items[itemSelect.selectedIndex];
    if (!item) return;
    const layer=Number(item.layer ?? sys.layer), fixed=layer===-1, overlay=layer===-2;
    fields.replaceChildren();
    field("BIM-ID",item.id,true);
    field(t[3],item.object);
    if (item.node!=null) field(t[14],item.node);
    field(t[4],item.source ?? sys.source);
    field(t[5],item.revision ?? sys.revision ?? bim.revision);
    field(t[6],item.status ?? sys.status);
    status.textContent="";
    button.textContent=fixed?t[8]:overlay?t[9]:t[7];
    button.disabled=fixed;
    button.style.background=fixed?"#e0ebe6":"#0a6466";
    button.style.color=fixed?"#315655":"white";
    button.style.cursor=fixed?"default":"pointer";
    button.onclick=()=>{
      if (fixed) return;
      const box=overlay?document.getElementById("overlay"):
        Number.isInteger(layer)&&layer>=0?document.querySelector('#switches [data-layer="'+layer+'"]'):null;
      if (!box) {status.textContent=t[12];return;}
      if (!box.checked&&!box.disabled) box.click();
      status.textContent=box.checked?t[overlay?11:10]:t[12];
    };
  }
  function populate(restore) {
    const sys=systems[systemSelect.selectedIndex];
    itemSelect.replaceChildren();
    for(const item of sys.items) {
      const name=text(item.name ?? item.object);
      const opt=add(itemSelect,"option",item.id+" · "+name);
      opt.value=item.id;
      opt.title=name;
    }
    if(restore&&sys.items.some(item=>item.id===selected)) itemSelect.value=selected;
    display();
  }
  systemSelect.onchange=()=>populate(false);
  itemSelect.onchange=display;
  populate(true);
};

