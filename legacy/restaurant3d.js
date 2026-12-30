/* 親子餐廳 3D（設計模擬）。單位公尺；x 往東（軸線 A=0、I=74.5），z 往南（軸線 1=0、3=31.72），y 往上。
   shell.bin：外殼格點與外輪廓，由平面圖外輪廓與四向立面圖剪影算出（Int16，公分）。 */
import * as THREE from 'https://tainan-greenhouse-closed.pages.dev/parts/three.module.min.js';
const box=document.getElementById('rest3d'),$=s=>box.querySelector(s);
const buf=new Int16Array(await (await fetch('https://tainan-greenhouse-closed.pages.dev/kunhai/shell.bin?v=1')).arrayBuffer());
const NU=buf[0],NV=buf[1],NO=buf[2],V3=THREE.Vector3;
const G=[];for(let i=0,k=3;i<NU;i++){G.push([]);for(let j=0;j<NV;j++,k+=3)G[i].push(new V3(buf[k]/100,buf[k+1]/100,buf[k+2]/100))}
const OUT=[];for(let i=0,k=3+NU*NV*3;i<NO;i++,k+=2)OUT.push([buf[k]/100,buf[k+1]/100]);
const coarse=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R;try{R=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){}
if(!R){box.classList.add('no3d')}else{
R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
$('.stage').prepend(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,1,600);scene.fog=new THREE.Fog(0x060c17,150,330);
/* 光 */
scene.add(new THREE.HemisphereLight(0xc9d6e8,0x3a342c,1.25));
const sun=new THREE.DirectionalLight(0xffe8cd,2.5);sun.position.set(-20,58,78);sun.target.position.set(38,0,16);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-70,right:70,top:55,bottom:-55,near:10,far:190});sun.shadow.bias=-.0006;sun.shadow.normalBias=.12;scene.add(sun,sun.target);
const rim=new THREE.DirectionalLight(0xb4cdf2,.75);rim.position.set(80,30,-60);scene.add(rim);
for(const [x,z,p] of [[12,11,520],[34,11,520],[52,11,420],[69,27,420]]){const l=new THREE.PointLight(0xffc78a,p,46,2);l.position.set(x,5.6,z);scene.add(l)}
/* 材質 */
const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o});
const M={steel:std(0xf1f4f7,{roughness:.42,metalness:.25,transparent:true}),skin:std(0xe9eef4,{roughness:.72,transparent:true}),lining:std(0xffe9cf,{side:THREE.BackSide,roughness:.9,emissive:0x5a3b1e,emissiveIntensity:.55,transparent:true}),
 glass:new THREE.MeshStandardMaterial({color:0x9fc3d8,transparent:true,opacity:.2,roughness:.08,metalness:.3,side:THREE.DoubleSide,depthWrite:false}),frame:std(0x55626f,{metalness:.4,roughness:.5}),floor:std(0xb9a88f),wall:std(0xefe9df),stage:std(0x8a5a35),cloth:std(0xf6f1e8),chair:std(0x9a6a52),kit:std(0xc9d2d8),toilet:std(0xd9e2e4),play:std(0x3f8f86),tramp:std(0xf0a53a),
 leaf:std(0x2f5a44,{flatShading:true}),leaf2:std(0x4a7556,{flatShading:true}),trunk:std(0x5b4636)};
const root=new THREE.Group();scene.add(root);
const add=(g,m,x=0,y=0,z=0,p=root)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
/* ---- 外殼：米字三角桁架＋內側白色膜 ---- */
const nrm=G.map((r,i)=>r.map((p,j)=>{const a=G[Math.min(NU-1,i+1)][j].clone().sub(G[Math.max(0,i-1)][j]),b=r[Math.min(NV-1,j+1)].clone().sub(r[Math.max(0,j-1)]);return b.cross(a).normalize()}));
const OFF=.85;
const seg=[];/* [a,b,半徑] */
for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const p=G[i][j];
 if(i<NU-1)seg.push([p,G[i+1][j],.06]);if(j<NV-1)seg.push([p,G[i][j+1],i===0||i===NU-1?.09:.075]);
 if(i<NU-1&&j<NV-1)(i+j)%2?seg.push([G[i+1][j],G[i][j+1],.042]):seg.push([p,G[i+1][j+1],.042]);
 if((i+j)%2===0&&p.y>.6)seg.push([p,p.clone().addScaledVector(nrm[i][j],-OFF),.035])}
const bar=new THREE.CylinderGeometry(1,1,1,coarse?5:7,1,true),lat=new THREE.InstancedMesh(bar,M.steel,seg.length);{const m=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new V3(0,1,0),d=new V3(),c=new V3();
 seg.forEach(([a,b,r],k)=>{d.subVectors(b,a);const l=d.length();q.setFromUnitVectors(up,d.divideScalar(l||1));c.addVectors(a,b).multiplyScalar(.5);lat.setMatrixAt(k,m.compose(c,q,new V3(r,l,r)))})}
lat.castShadow=true;lat.receiveShadow=true;root.add(lat);
const cr=(a,b,c,d,t)=>{const t2=t*t,t3=t2*t;return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3)};
const SUB=3,mu=(NU-1)*SUB+1,mv=(NV-1)*SUB+1,sp=new Float32Array(mu*mv*3),IN=G.map((r,i)=>r.map((p,j)=>{const q=p.clone().addScaledVector(nrm[i][j],-OFF);if(p.y<.05)q.y=0;return q}));
const at=(i,j)=>IN[Math.max(0,Math.min(NU-1,i))][Math.max(0,Math.min(NV-1,j))];
for(let a=0;a<mu;a++)for(let b=0;b<mv;b++){const i=Math.min(NU-2,Math.floor(a/SUB)),j=Math.min(NV-2,Math.floor(b/SUB)),s=a/SUB-i,t=b/SUB-j,o=(a*mv+b)*3;
 ['x','y','z'].forEach((k,n)=>{const c=[-1,0,1,2].map(e=>cr(at(i+e,j-1)[k],at(i+e,j)[k],at(i+e,j+1)[k],at(i+e,j+2)[k],t));sp[o+n]=cr(...c,s)});sp[o+1]=Math.max(0,sp[o+1])}
const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));{const id=[];for(let a=0;a<mu-1;a++)for(let b=0;b<mv-1;b++){const p=a*mv+b;id.push(p,p+1,p+mv,p+1,p+mv+1,p+mv)}sg.setIndex(id)}sg.computeVertexNormals();
const skin=add(sg,M.skin);const lining=add(sg,M.lining);lining.castShadow=false;lining.receiveShadow=false;
/* ---- 地面 ---- */
const cx=37,cz=17.5;
const shp=(pts)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],-p[1]):s.moveTo(p[0],-p[1]));return s};
const flat=(pts,y,m)=>{const g=new THREE.ShapeGeometry(shp(pts));g.rotateX(-Math.PI/2);const o=add(g,m,0,y,0);o.castShadow=false;return o};
const grow=(pts,d)=>pts.map((p,i)=>{const a=pts[(i+pts.length-2)%pts.length],b=pts[(i+2)%pts.length],tx=b[0]-a[0],tz=b[1]-a[1],l=Math.hypot(tx,tz)||1;return [p[0]+tz/l*d,p[1]-tx/l*d]});
{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),r=g.createRadialGradient(256,256,60,256,256,256);r.addColorStop(0,'#fff');r.addColorStop(.55,'#999');r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(0,0,512,512);
 const o=add(new THREE.CircleGeometry(120,64).rotateX(-Math.PI/2),std(0x3b434b,{alphaMap:new THREE.CanvasTexture(c),transparent:true,roughness:1}),cx,-.06,cz);o.castShadow=false;o.renderOrder=-3}
flat(grow(OUT,3.4),-.03,std(0x2c4a35,{roughness:1}));flat(grow(OUT,1.1),-.01,std(0x8d8a84,{roughness:1}));
/* ---- 室內（依一層平面圖） ---- */
const inner=new THREE.Group();root.add(inner);
const wallPath=(pts,h,t,m,y=0)=>{for(let i=0;i<pts.length-1;i++){const [x0,z0]=pts[i],[x1,z1]=pts[i+1],l=Math.hypot(x1-x0,z1-z0),o=add(new THREE.BoxGeometry(l+t,h,t),m,(x0+x1)/2,y+h/2,(z0+z1)/2,inner);o.rotation.y=-Math.atan2(z1-z0,x1-x0)}};
const HALL=[[-.2,-.3],[62.6,-.3],[81.2,4.6],[77.6,19.5],[74.9,30.7],[62.6,32.2],[58.3,32.6],[53.5,27.4],[48.8,24.3],[43.2,23.1],[0,23.1],[-3.3,15.3],[-4.1,9]];
flat(HALL,.03,M.floor);
wallPath([[5.2,2.85],[53.4,2.85]],1.1,.14,M.wall);
wallPath([[53.4,2.85],[54.7,3.4],[55.1,4.6],[57.6,17.4],[64,17.4],[64,19.6]],3.4,.16,M.wall);wallPath([[61.6,19.6],[77.3,19.4]],3.4,.16,M.wall);
wallPath([[43.2,23.1],[43,21.7],[43.4,20.7],[44.5,20.3],[48.3,20.2],[53.3,21.5],[56.4,22.8],[58.3,24.1],[61.1,27.9],[62.4,32]],3.2,.16,M.toilet);wallPath([[43.2,23.1],[48.8,24.3],[53.5,27.4],[58.3,32.4],[62.4,32]],3.2,.16,M.toilet);
wallPath([[62.3,21.7],[64,24.3],[66,25.4],[68.3,25.7],[71,25.5],[73.5,24.8],[76.6,23.3]],3.2,.16,M.wall);
for(const [x,z,w,d] of [[60,5,5,1.2],[68,5,5,1.2],[60,9,5,1.2],[68,9,5,1.2],[68,13.5,8,1.2],[75,8,1.2,7]])add(new THREE.BoxGeometry(w,.9,d),M.kit,x,.45,z,inner);
flat([[-.2,-.1],[3,-.1],[3,23],[0,23],[-3.2,15.3],[-4,9]],.6,M.stage);add(new THREE.BoxGeometry(.12,.6,23),M.stage,3,.3,11.45,inner);
add(new THREE.BoxGeometry(6.5,.25,14.8),M.wall,3.25,4,11,inner);for(const z of [3.7,18.3])add(new THREE.BoxGeometry(6.5,2.4,.12),M.wall,3.25,5.3,z,inner);
const gl=(x0,z0,x1,z1,h,y=0)=>{const l=Math.hypot(x1-x0,z1-z0),o=add(new THREE.PlaneGeometry(l,h),M.glass,(x0+x1)/2,y+h/2,(z0+z1)/2);o.rotation.y=-Math.atan2(z1-z0,x1-x0);o.castShadow=o.receiveShadow=false};
gl(6.5,3.7,6.5,18.3,2.3,4.1);
/* 旋轉梯 */
for(let k=0;k<16;k++){const a=k/16*Math.PI*1.5+2.2,o=add(new THREE.BoxGeometry(1.5,.08,.5),M.stage,4.6+Math.cos(a)*1.1,.26+k*.25,20.6+Math.sin(a)*1.1,inner);o.rotation.y=-a}
/* 圓桌 14×4、每桌 10 椅 */
const TX=[],TZ=[5.32,8.93,13.92,17.86];for(let i=0;i<14;i++)for(const z of TZ)TX.push([4.8+3.705*i,z]);
const inst=(g,m,l,f)=>{const o=new THREE.InstancedMesh(g,m,l.length),t=new THREE.Object3D();l.forEach((e,k)=>{f(t,e);t.updateMatrix();o.setMatrixAt(k,t.matrix)});o.castShadow=o.receiveShadow=true;inner.add(o);return o};
inst(new THREE.CylinderGeometry(.8,.8,.72,20),M.cloth,TX,(t,e)=>t.position.set(e[0],.39,e[1]));
const CH=[];TX.forEach(e=>{for(let k=0;k<10;k++)CH.push([e[0],e[1],k/10*Math.PI*2])});
inst(new THREE.BoxGeometry(.42,.46,.42),M.chair,CH,(t,e)=>{t.position.set(e[0]+Math.cos(e[2])*1.25,.26,e[1]+Math.sin(e[2])*1.25);t.rotation.y=-e[2]});
inst(new THREE.BoxGeometry(.07,.5,.42),M.chair,CH,(t,e)=>{t.position.set(e[0]+Math.cos(e[2])*1.44,.72,e[1]+Math.sin(e[2])*1.44);t.rotation.y=-e[2]});
/* 柱 */
{const c=[];for(const x of [0,6.47,15.6,24.75,33.9,43,53.1,62.5]){c.push([x,.9]);if(x<50)c.push([x,21.7])}c.push([74.5,3.9],[74.5,24],[73.6,29.6],[62.6,31.2]);const rc=new THREE.Raycaster(),dn=new V3(0,-1,0);root.updateMatrixWorld(true);
 c.forEach(e=>{rc.set(new V3(e[0],30,e[1]),dn);const h=rc.intersectObject(skin,false)[0];e.push(Math.max(1,(h?h.point.y:6)-.3))});inst(new THREE.BoxGeometry(.3,1,.3),M.frame,c,(t,e)=>{t.position.set(e[0],e[2]/2,e[1]);t.scale.set(1,e[2],1)})}
/* 玻璃牆：西側大拱、南側低拱、南側門廳 */
const curtain=(p,top,n)=>{let L=0;const s=[0];for(let i=1;i<p.length;i++)s.push(L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
 const pt=l=>{let i=1;while(i<p.length-1&&s[i]<l)i++;const t=(l-s[i-1])/(s[i]-s[i-1]);return [p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t]};
 const N=n*4,pos=[],id=[];let pv=null;for(let k=0;k<=N;k++){const [x,z]=pt(L*k/N),h=Math.max(.02,top(x,z));pos.push(x,0,z,x,h,z);if(k<N){const q=k*2;id.push(q,q+1,q+2,q+1,q+3,q+2)}
  const c=new V3(x,h,z);if(pv)rods.push([pv,c,.09]);pv=c;if(k%4===0&&h>.3)rods.push([new V3(x,0,z),c.clone(),.045])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(id);g.computeVertexNormals();const o=add(g,M.glass);o.castShadow=o.receiveShadow=false};
const rods=[];
curtain([[-.2,0],[-4.1,9],[-3.3,15.3],[0,22.9]],(x,z)=>6.15*Math.pow(Math.max(0,1-Math.pow(Math.abs(z-11.45)/11.45,2.2)),.65),18);
curtain([[6.5,22.2],[32,22.2]],x=>3.05*Math.pow(Math.max(0,1-Math.pow(Math.abs(x-18.6)/(x<18.6?12.1:13.4),2)),.9),13);
curtain([[60.4,32.4],[62.6,32.2],[74.9,30.7]],x=>5.55*Math.pow(Math.max(0,1-Math.pow(Math.abs(x-68)/(x<68?9.2:7.6),2.6)),.6),11);
for(const x of [19.4,21.2])rods.push([new V3(x,0,22.3),new V3(x,2.6,22.3),.07]);rods.push([new V3(19.4,2.6,22.3),new V3(23,2.6,22.3),.07],[new V3(23,0,22.3),new V3(23,2.6,22.3),.07]);
{const up=new V3(0,1,0),d=new V3();inst(bar,M.frame,rods,(t,[a,b,r])=>{d.subVectors(b,a);const l=d.length()||.01;t.quaternion.setFromUnitVectors(up,d.divideScalar(l));t.position.addVectors(a,b).multiplyScalar(.5);t.scale.set(r,l,r)})}
/* 西側簷下遊戲區 */
flat([[-3.6,1.6],[-6.6,5.5],[-7.6,11],[-6.8,16.6],[-3.4,21.6],[-3.6,15.4],[-4.5,9]],.04,M.play);
for(const [x,z,r] of [[-6.2,8.6,.9],[-6.1,13.8,.9],[-5.2,17.3,.75]])add(new THREE.CylinderGeometry(r,r,.35,24),M.tramp,x,.2,z);
/* 樹 */
{const T=[],h=i=>{const v=Math.sin(i*91.7+4.1)*43758.5;return v-Math.floor(v)};for(let i=0;i<17;i++)T.push([-8+i*6.2+h(i)*2,-9.5-h(i+40)*4,4+h(i+9)*3]);for(let i=0;i<8;i++)T.push([4+i*5.2+h(i+70)*2,33+h(i+80)*5,3+h(i+60)*2.4]);for(let i=0;i<6;i++)T.push([92+h(i+20)*5,2+i*7,4+h(i+30)*3]);T.push([-20,-7,5.5],[-17,34,4.6]);
 const tg=new THREE.IcosahedronGeometry(1,1),pa=tg.attributes.position;for(let i=0;i<pa.count;i++){const k=1+.16*Math.sin(pa.getX(i)*5+pa.getY(i)*7+pa.getZ(i)*6);pa.setXYZ(i,pa.getX(i)*k,pa.getY(i)*k,pa.getZ(i)*k)}tg.computeVertexNormals();
 const mk=(g,m,l,f)=>root.add(inst(g,m,l,f));
 [0,1].forEach(q=>mk(tg,q?M.leaf2:M.leaf,T.filter((_,i)=>i%2===q),(t,e)=>{t.position.set(e[0],e[2]*.72,e[1]);t.scale.set(e[2]*.36,e[2]*.42,e[2]*.36);t.rotation.y=e[0]}));
 mk(new THREE.CylinderGeometry(.09,.14,1,6),M.trunk,T,(t,e)=>{t.position.set(e[0],e[2]*.2,e[1]);t.scale.set(1,e[2]*.42,1)})}
/* ---- 視角 ---- */
const tall=()=>stage.clientWidth<stage.clientHeight*1.05,HOME={th:-.62,ph:.3,r:1,x:cx,y:3.4,z:cz},stage=$('.stage');if(tall())Object.assign(HOME,{th:-1.12,ph:.36,r:.86});const goal={...HOME},now={...HOME};let see=0,seeG=0,touched=false,on=true,last=0,dirty=true,base=170;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;const t=Math.tan(cam.fov*Math.PI/360);base=Math.max(50/(t*cam.aspect),19/t)+(w<h?6:14);cam.updateProjectionMatrix();scene.fog.near=base*1.05;scene.fog.far=base*2.4;dirty=true}
new ResizeObserver(size).observe(stage);size();
const touch=()=>{touched=true;box.classList.add('used')};
const turn=(dx,dy)=>{touch();goal.th-=dx*.0062;goal.ph=clamp(goal.ph+dy*.005,.03,1.5)};
const zoom=k=>{touch();goal.r=clamp(goal.r/k,.16,1.5)};
const pan=(dx,dy)=>{touch();const s=2*Math.tan(cam.fov*Math.PI/360)*base*now.r/stage.clientHeight,c=Math.cos(now.th),n=Math.sin(now.th);goal.x=clamp(goal.x-dx*s*c-dy*s*n*.9,-12,86);goal.z=clamp(goal.z+dx*s*n-dy*s*c*.9,-8,44)};
const near=(a,b)=>a+Math.round((b-a)/(2*Math.PI))*2*Math.PI;
const go=o=>{touch();Object.assign(goal,HOME,o);now.th=near(goal.th,now.th)};
const VIEW={S:{th:0,ph:.08},E:{th:Math.PI/2,ph:.08,r:.62},N:{th:Math.PI,ph:.08},W:{th:-Math.PI/2,ph:.08,r:.62},T:{th:0,ph:1.5,r:1}};
box.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>go(b.dataset.v==='T'&&tall()?{th:Math.PI/2,ph:1.5,r:.62}:{r:1,ph:.08,...VIEW[b.dataset.v]}));
const seeB=$('.see');seeB.onclick=()=>{seeG=seeG?0:1;seeB.setAttribute('aria-pressed',!!seeG);touch()};
$('.out').onclick=()=>zoom(1/1.25);$('.inn').onclick=()=>zoom(1.25);$('.rst').onclick=()=>{go({});seeG=0;seeB.setAttribute('aria-pressed',false)};
const big=$('.big');big.onclick=()=>{const f=box.classList.toggle('full');big.setAttribute('aria-pressed',f);big.setAttribute('aria-label',f?'離開全螢幕':'放大到全螢幕');document.documentElement.classList.toggle('lock',f)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('full'))big.click()});
/* 單指旋轉（直向滑動留給捲頁）、雙指移動與縮放；滑鼠右鍵或 Shift 拖曳移動；Ctrl/⌘＋滾輪縮放 */
const pad=R.domElement,pt=new Map();let multi=false;pad.tabIndex=0;pad.setAttribute('role','img');pad.setAttribute('aria-label','親子餐廳 3D 模型');
const two=()=>{const [a,b]=[...pt.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}};
pad.addEventListener('pointerdown',e=>{if(pt.size>=2)return;pad.setPointerCapture(e.pointerId);pt.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button===2||e.shiftKey});if(pt.size===2)multi=true});
pad.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const b=pt.size===2?two():null,dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(b){const n=two();pan(n.x-b.x,n.y-b.y);if(b.d>8&&n.d>8)zoom(n.d/b.d)}else if(!multi)p.pan?pan(dx,dy):turn(dx,dy)});
['pointerup','pointercancel','lostpointercapture'].forEach(t=>pad.addEventListener(t,e=>{pt.delete(e.pointerId);if(!pt.size)multi=false}));
pad.addEventListener('contextmenu',e=>e.preventDefault());
['touchstart','touchmove'].forEach(t=>pad.addEventListener(t,e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false}));
pad.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey&&!box.classList.contains('full'))return;e.preventDefault();zoom(Math.exp(clamp(-e.deltaY*(e.deltaMode===1?16:1)*.0015,-.3,.3)))},{passive:false});
pad.addEventListener('keydown',e=>{const k={ArrowLeft:[-24,0],ArrowRight:[24,0]}[e.key];if(k){turn(...k);e.preventDefault()}else if(e.key==='+'||e.key==='=')zoom(1.2);else if(e.key==='-')zoom(1/1.2)});
if('IntersectionObserver' in window)new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on)dirty=true}).observe(stage);
const cn=$('.north i');
function place(){const c=Math.cos(now.ph),d=base*now.r;cam.position.set(now.x+Math.sin(now.th)*c*d,Math.max(1.2,now.y+Math.sin(now.ph)*d),now.z+Math.cos(now.th)*c*d);cam.lookAt(now.x,now.y,now.z);cn.style.transform='rotate('+now.th+'rad)'}
function look(){const k=1-see;M.skin.opacity=k;M.lining.opacity=k;M.steel.opacity=1-see*.72;skin.visible=k>.01;lining.visible=k>.01;M.steel.depthWrite=M.skin.depthWrite=see<.5}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!on||document.hidden)return;
 if(!touched&&!calm)goal.th+=dt*.07;const k=1-Math.pow(.0012,dt);let mv=0;for(const q in goal){const d=goal[q]-now[q];now[q]+=d*k;mv=Math.max(mv,Math.abs(d)/(q.length<2?20:1))}
 const ds=seeG-see;if(Math.abs(ds)>.002){see+=ds*(1-Math.pow(.01,dt));mv=1}else see=seeG;
 if(!dirty&&mv<.0002)return;dirty=false;place();look();R.render(scene,cam)}
requestAnimationFrame(frame);box.classList.add('ready');
window.__kh={THREE,inner,lat,R,scene,cam,goal,now,M,skin,go,VIEW,root,tri:()=>R.info.render,set(o,s){Object.assign(goal,HOME,o);Object.assign(now,goal);touched=true;if(s!=null)see=seeG=s;place();look();R.render(scene,cam)}};
}
