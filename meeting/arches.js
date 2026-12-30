// Load the same packed geometry and WebGL renderer as the A study.
let cache
const bytes=value=>Uint8Array.fromBase64?Uint8Array.fromBase64(value):Uint8Array.from(atob(value),x=>x.charCodeAt(0))
function script(name){
 return new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src='/worlds/ad/'+name+'.js';el.onload=resolve;el.onerror=reject;document.head.append(el)
 })
}
async function install(){
 window.parts={}
 await Promise.all(['places','renderer','site','A'].map(script))
 const data=await Promise.all(['site','A'].map(k=>{
  const a=bytes(window.parts[k]);delete window.parts[k]
  return new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 }))
 const solids=data[1].filter(g=>g.data&&g.layer>=0&&!g.instances).map(g=>({layer:g.layer,triangles:new Float32Array(bytes(g.data).buffer)}))
 return {groups:data.flat(),solids,config:places.A.study}
}
const normalized=a=>a.map(x=>x/Math.hypot(...a))
const translate=(o,d,t)=>o.map((x,i)=>x+d[i]*t)
const cross3=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const index=[0,1,2,3,4,6,5,7]
export async function assembly(canvas,failed){
 const {groups,solids,config}=await(cache??=install())
 const api={frame:0,config,study:{light:'day',plane:[0,0,0,-1],explode:0,plan:false,overlay:false}},hidden=new Set()
 const draw=makeRenderer(groups.slice(),canvas,api,'A',hidden,failed)
 let cam,prior='',limit=Infinity,study=api.study
 function apply(state,variant){
  const a=state,ratio=canvas.width/canvas.height
  const focus=[77,83.96,6.8+a.time*1.1],dist=104/Math.min(1,1.76/ratio)/a.zoom
  const forward=[-Math.sin(a.yaw)*Math.cos(a.pitch),Math.cos(a.yaw)*Math.cos(a.pitch),-Math.sin(a.pitch)]
  const right=normalized(cross3(forward,[0,0,1])),up=cross3(right,forward)
  const lens=[1.58,1.58*ratio]
  const target=translate(translate(focus,right,-a.u*dist*2/lens[0]),up,-a.v*dist*2/lens[1])
  cam={eye:translate(target,forward,-dist),forward,right,up,lens}
  hidden.clear();if(!a.road)hidden.add(7);a.mask.forEach((flag,i)=>{if(!flag)hidden.add(index[i])})
  if(!(variant??a.tube))hidden.add(5)
  limit=a.cut?34+(a.cutX+.293)/.586*90:Infinity
  study.plane=a.cut?[1,0,0,-limit]:[0,0,0,-1]
  study.light=['dawn','day','dusk','night'][a.light];study.explode=a.time*25
  const k=[limit,study.light,study.explode,...hidden].join('|')
  if(k!==prior){api.reshade();prior=k}
 }
 function pick(clientX,clientY){
  if(!cam)return
  const box=canvas.getBoundingClientRect()
  const x=(2*(clientX-box.left)/box.width-1)/cam.lens[0],y=(1-2*(clientY-box.top)/box.height)/cam.lens[1]
  const [a,b,c]=translate(translate(cam.forward,cam.right,x),cam.up,y)
  const [x0,y0,z0]=cam.eye
  let nearest=Infinity,hit=-1
  for(const {layer,triangles:v} of solids){
   if(hidden.has(layer))continue
   const z=z0-config.offsetZ[layer]*study.explode/100
   for(let i=0;i+11<v.length;i+=12){
    const ux=v[i+4]-v[i],uy=v[i+5]-v[i+1],uz=v[i+6]-v[i+2]
    const vx=v[i+8]-v[i],vy=v[i+9]-v[i+1],vz=v[i+10]-v[i+2]
    const hx=b*vz-c*vy,hy=c*vx-a*vz,hz=a*vy-b*vx
    const det=ux*hx+uy*hy+uz*hz
    if(Math.abs(det)<1e-10)continue
    const tx=x0-v[i],ty=y0-v[i+1],tz=z-v[i+2]
    const u=(tx*hx+ty*hy+tz*hz)/det
    if(u<0||u>1)continue
    const qx=ty*uz-tz*uy,qy=tz*ux-tx*uz,qz=tx*uy-ty*ux
    const w=(a*qx+b*qy+c*qz)/det
    if(w<0||w+u>1)continue
    const t=(vx*qx+vy*qy+vz*qz)/det
    if(t>.09&&t<nearest&&x0+a*t<=limit){nearest=t;hit=layer}
   }
  }
  return !index.includes(hit)?null:{i:index.indexOf(hit)}
 }
 return {apply,render:()=>draw(cam,0),pick}
}

