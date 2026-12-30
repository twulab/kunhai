"use strict";
function reviewUI({$,api,source,zone,param,request,top,resetCamera}) {
 const labels={
  light:["同視角光照","Light at this view","同じ視点の光","같은 시점의 빛"],day:["日間","Day","日中","낮"],dawn:["晨光","Dawn","朝","아침"],dusk:["黃昏","Dusk","夕方","해 질 녘"],night:["入夜","Night","夜","밤"],
  overlay:["疊合圖面","Drawing overlay","図面を重ねる","도면 겹치기"],axis:["剖切方向","Cut plane","断面方向","절단 방향"],off:["關閉","Off","なし","끄기"],reverse:["反向","Invert","反転","반전"],section:["剖切位置","Cut position","切断位置","절단 위치"],explode:["構件拆解","Explode layers","部材の分解","부재 분해"],resetStudy:["重設檢視","Reset study","表示を戻す","검토 초기화"],top:["正投影俯視","Plan view","平面表示","평면 보기"],
  front:["正視","Front","正面","정면"],side:["側視","Side","側面","측면"],
  limits:["剖切顯示開放斷面。拆解距離及時段光影均為示意，無日照分析或結構效力。","Cuts leave open surfaces. Layer spacing and lighting are illustrative. No structural or sun study is implied.","断面は切り開き表示です。分解間隔と光はイメージで、構造・日照の解析値は含みません。","절단면은 열려 있습니다. 분해 간격과 빛은 예시이며 구조나 일조 해석 결과가 아닙니다."],
  group:["構件顯示","Components","部材の表示","구성 요소"],
  alignment:["圖上為 +Y。所有尺寸與位置均待核。","Sheet up is +Y. All siting and dimensions need review.","図の上が +Y。位置・寸法は要確認です。","도면 위쪽이 +Y입니다. 위치와 치수는 검토 중입니다."],
  line1:{
   A:["A2-01 外輪廓與 A1-02 池岸、路界","A2-01 outline · A1-02 pond, road edges","A2-01 外形と A1-02 池岸・道路境界","A2-01 윤곽과 A1-02 물가·도로 경계"],
   B:["A1-02 屋頂投影線","A1-02 roof edges","A1-02 屋根投影線","A1-02 지붕 투영선"],
   C:["A1-02 花架範圍","A1-02 pergola","A1-02 パーゴラ","A1-02 파고라"],
   D:["A1-02 西側八道屋緣","A1-02 eight western edges","A1-02 西側8本の軒線","A1-02 서쪽 처마선 8개"]
  }[zone],
  line2:{
   A:["A2-01 軸線，基地對位為提案","A2-01 axes, proposed location","A2-01 通り芯、仮配置","A2-01 축선과 제안 위치"],
   B:["A1-02 軌道線及軸點","A1-02 track and axes","A1-02 軌道と軸点","A1-02 레일과 축점"],
   C:["A1-02 八個遊具定位點","A1-02 eight play anchors","A1-02 遊具の8点","A1-02 놀이시설 8개 기준점"],
   D:["另三邊依舊案推估","Three sides inferred from earlier plan","旧案から補った3辺","이전 안에서 추정한 세 변"]
  }[zone]
 };
 const panel=$("studyControls");
 panel.innerHTML='<div class="studyRow"><label for="light" data-msg="light"></label><select id="light"><option value="dawn" data-msg="dawn"></option><option value="day" data-msg="day"></option><option value="dusk" data-msg="dusk"></option><option value="night" data-msg="night"></option></select></div>'+
 '<div class="studyRow"><label for="axis" data-msg="axis"></label><span><label><input id="invert" type="checkbox"><span data-msg="reverse"></span></label><select id="axis"><option value="off" data-msg="off"></option><option value="x">X</option><option value="y">Y</option><option value="z">Z</option></select></span></div>'+
 '<div class="studyRow"><label for="section" data-msg="section"></label><output id="cutPos"></output></div><input id="section" type="range" min="0" max="100" value="50">'+
 '<div class="studyRow"><label for="explode" data-msg="explode"></label><output id="spread"></output></div><input id="explode" type="range" min="0" max="100" value="0">'+
 '<div class="studyRow"><label><input type="checkbox" id="overlay"><span data-msg="overlay"></span></label><button id="topView" data-msg="top"></button></div>'+
 '<div id="legend"><div data-msg="line1"></div><div data-msg="line2"></div><span data-msg="alignment"></span></div>'+
 '<p data-msg="limits"></p><button id="resetStudy" data-msg="resetStudy"></button><h3 data-msg="group"></h3>';
 if(zone==="A")$("legend").insertAdjacentHTML("beforebegin",'<div id="elevations"><button id="frontView" data-msg="front"></button><button id="sideView" data-msg="side"></button></div>');
 const config=api.config=source.study, st=api.study={plan:false};
 const controls=["light","axis","section","explode","overlay","invert"];
 function localize(i){
  panel.querySelectorAll("[data-msg]").forEach(el=>el.textContent=labels[el.dataset.msg][i]);
  $("viewStudy").textContent=text(i);
 }
 let locale=0;
 const text=i=>[st.light!=="day"?labels[st.light][i]:"",st.axis!=="off"?st.axis.toUpperCase()+"  "+$("cutPos").value:"",st.explode?labels.explode[i]+" "+st.explode+"%":"",st.plan?(st.plan===true?labels.top[i]:labels[st.plan][i]):st.overlay?labels.overlay[i]:""].filter(Boolean).join("  ·  ");
 function refresh(rebuild=true,write=true){
  for(const id of controls){
   const el=$(id);st[id]=el.type==="checkbox"?el.checked:el.type==="range"?el.valueAsNumber:el.value;
  }
  const [x,y,X,Y]=source.bounds,range={x:[x,X],y:[y,Y],z:[0,config.zMax]}[st.axis];
  const v=range?range[0]+st.section/100*(range[1]-range[0]):0;
  const sign=(st.axis==="z"?1:-1)*(st.invert?-1:1);
  st.plane=range?[...["x","y","z"].map(k=>st.axis===k?sign:0),-sign*v]:[0,0,0,-1];
  $("cutPos").value=range?v.toFixed(2)+" m":"—";$("section").disabled=$("invert").disabled=!range;
  $("spread").value=st.explode+"%";$("legend").hidden=!st.overlay;
  $("viewStudy").textContent=text(locale);
  if(write){
   const u=new URL(location.href);
   for(const id of controls.concat(["plan"])){
    const n=st[id];
    if(!n||n==="day"||n==="off"||id==="section"&&n===50)u.searchParams.delete(id);
    else u.searchParams.set(id,n===true?"1":n);
   }
   try{history.replaceState(null,"",u.href)}catch{}
  }
  if(rebuild)api.reshade?.();
  request();
 }
 function defaults(params){
  const get=(k,d)=>params?.get(k)??d;
  $("light").value=Object.hasOwn(config.light,get("light","day"))?get("light","day"):"day";
  $("axis").value=["x","y","z"].includes(get("axis"))?get("axis"):"off";
  $("section").value=get("section",50);$("explode").value=get("explode",0);
  $("overlay").checked=get("overlay")==="1";$("invert").checked=get("invert")==="1";
 }
 let prevOverlay=false;
 function overhead(which=true){
  if(!st.plan)prevOverlay=st.overlay;
  st.plan=which;$("overlay").checked=which===true;top(which);refresh(false);$("panel").close();
 }
 for(const id of controls){
  const el=$(id);el.addEventListener(el.type==="range"?"input":"change",()=>refresh(id!=="overlay"));
 }
 $("resetStudy").onclick=()=>{
  if(st.plan)resetCamera();defaults();refresh();
 };
 $("topView").onclick=()=>overhead();
 if(zone==="A"){
  $("frontView").onclick=()=>overhead("front");
  $("sideView").onclick=()=>overhead("side");
 }
 defaults(param);refresh(false,false);
 return {localize:i=>{locale=i;localize(i)},overhead,leave:()=>{if(st.plan){st.plan=false;$("overlay").checked=prevOverlay;refresh(false)}}};
}
