/* Tide Lab | original unitless illustration. x/y plan, z up. No site coordinates. */
window.tideModel = function(canvas) {
 const ctx=canvas.getContext('2d'), {sin,cos,PI,min,max}=Math, tau=PI*2
 const blue='#144a8c',ink='#163e68',azure='#2388df',aqua='#7cdbed',mint='#1bb497',lemon='#ffbd4a',sun='#ffe294',ice='#e9fcff',white='#ffffff'
 const ramp=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n,i))
 const ellipse=(x,y,z,w,h=w)=>ramp(60,t=>[x+w*cos(t*tau),y+h*sin(t*tau),z])
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const things=[]
 let layer=0
 function poly(points,c,edge=c,width=.012,bias=0,group=3){things.push({points,c,edge,width,bias,layer,group})}
 function pipe(a,b,w,c,light=null,parts=1,bias=0){
  for(let i=0;i<parts;i++){
   let p=mix(a,b,i/parts),q=mix(a,b,(i+1)/parts)
   poly([p,q],null,c,w,bias)
   if(light)poly([p,q],null,light,w*.56,bias+.13)
  }
 }
 function disc(x,y,z,w,h,c,group=3,bias=0){poly(ellipse(x,y,z,w,h),c,c,.012,bias,group)}
 function puck(x,y,z,r,height,base,cap,group=3){
  const ring=ellipse(x,y,z,r),top=ellipse(x,y,z+height,r)
  let s=things.length
  for(let i=0;i<60;i+=3){let j=(i+3)%60
   poly([ring[i],ring[j],top[j],top[i]],base,base,.015,0,group)}
  for(let i=s;i<things.length;i++) things[i].center=[x,y,z]
  poly(top,cap,cap,.01,.003,group)
 }
 // coloured tidal contours on the play surface
 disc(0,0,-.48,5.12,3.56,'#7798af',0)
 disc(0,0,-.39,5.12,3.56,'#c3dce2',0)
 disc(0,0,-.22,5.12,3.56,'#f8fcfc',0)
 disc(0,0,-.14,5.02,3.46,'#176aaf',0)
 disc(0,0,0,5.02,3.46,'#64cbe5',0)
 for(let k=0;k<6;k++){
  let a=4.76-k*.27,b=3.22-k*.21
  const rim=ramp(100,t=>[a*cos(t*tau),b*sin(t*tau)+.12*sin(t*tau*4),.01])
  poly(rim,k===2?'#a3e6e5':k===5?'#ccf1e9':null,'#dfffff',.021,0,0)
 }
 ramp(68,t=>{if(t>.42&&t<.93)disc(4.24*cos(t*tau),2.8*sin(t*tau),.02,.054,.054,white,0)})
 const pillars=[[-1.14,-.95],[-1.14,.85],[.95,-.95],[.95,.85]]
 layer=1
 for(const [x,y]of pillars){
  disc(x+.08,y+.06,.02,.52,.42,'#519eae66',1)
  puck(x,y,.02,.34,.23,ink,ice,1)
  puck(x,y,.25,.215,.12,azure,aqua,1)
 }
 layer=2
 for(const [x,y]of pillars){
  pipe([x,y,.32],[x,y,2.74],.16,blue,azure,9)
  pipe([x,y,1.36],[x,y,1.52],.24,ink,blue)
  pipe([x,y,2.72],[x,y,2.78],.18,lemon,sun)
 }
 for(let i=0;i<4;i++){const a=pillars[i],b=pillars[(i+1)%4];pipe([...a,1.45],[...b,1.45],.25,ink,blue,6)}
 for(let i=0;i<12;i++){
  const x=-1.14+i*.19
  pipe([x,-.95,1.56],[x,.85,1.56],.18,'#d18b41',sun,7)
 }
 // net saddle and edge ropes
 layer=3
 const net=(u,v)=>[-1.14-2.44*u,-.8+v*1.55+.38*u,1.63*(1-u)-.20*sin(PI*v)*sin(PI*u)+.1*u]
 for(let j=0;j<=6;j++)for(let i=0;i<8;i++)
  pipe(net(i/8,j/6),net((i+1)/8,j/6),j===0||j===6?.09:.042, j===0||j===6?azure:ink)
 for(let i=0;i<=8;i++)for(let j=0;j<6;j++){
  pipe(net(i/8,j/6),net(i/8,(j+1)/6),.048,blue)
  if(j%2===0)pipe(net(i/8,j/6),net(i/8,j/6),.085,lemon)
 }
 // wave slide
 const slide=(t,v)=>[.91+3.12*t,-.16+.75*t-.32*sin(t*PI)+v*.62,1.67-1.5*(t-sin(t*tau)/tau)+.04*v*v]
 for(let i=0;i<26;i++){
  let t=i/26,u=(i+1)/26
  poly([slide(t,-1),slide(u,-1),slide(u,1),slide(t,1)],sun,sun,.035)
  for(const v of [-1,1]){
   let a=slide(t,v),b=slide(u,v),c=a.slice(),d=b.slice()
   c[2]+=.24;d[2]+=.24
   poly([a,b,d,c],'#ec832f','#ec832f',.028)
   pipe(c,d,.11,lemon,null,1,.07)
  }
 }
 for(const y of [-.95,.85]){
  const edge=t=>[-1.14+2.09*t,y,2.69-.15*sin(t*PI)]
  for(let i=0;i<12;i++){
   pipe(edge(i/12),edge((i+1)/12),.10,blue,aqua)
   const a=edge(i/12)
   pipe([a[0],a[1],1.61],a,.048,azure,null,4)
  }
 }
 // fluted tactile drums at ground level
 for(let i=0;i<3;i++){
  let x=-1.81+i*.62,h=.54+.12*sin(i*2)
  pipe([x,1.91,.08],[x,1.91,h],.14,blue)
  puck(x,1.91,h,.26,.1,blue,[lemon,azure,mint][i])
  disc(x,1.91,h+.11,.13,.13,white,3,.05)
 }
 layer=4
 // folded shade sail with individual curved seams
 const sail=(u,v)=>[(u-.5)*3.78,(v-.5)*3.02-.05,3.74+.53*(2*u-1)*(2*v-1)-.36*sin(u*PI)*sin(v*PI)]
 for(let i=0;i<16;i++)for(let j=0;j<12;j++){
  let a=i/16,b=(i+1)/16,c=j/12,d=(j+1)/12
  const col=['#099b89','#0ba895','#11b79b','#23c5a3','#43ceae','#62dbba','#76dfbe','#83e5c9'][Math.min(7,Math.floor((i+11-j)/3.5))]
  poly([sail(a,c),sail(b,c),sail(b,d),sail(a,d)],col,col,.026,.03)
  if(i%4===0)pipe(sail(a,c),sail(a,d),.018,'#e4fff8',null,1,.21)
 }
 for(const u of [0,1])for(const v of [0,1]){
  let a=sail(u,v)
  pipe([u?.95:-1.14,v?.85:-.95,2.74],a,.075,blue,ice,4)
  pipe(a,a,.155,white)
  for(let i=0;i<16;i++){
   if(!u)pipe(sail(i/16,v),sail((i+1)/16,v),.045,ice,null,1,.05)
   if(!v)pipe(sail(u,i/16),sail(u,(i+1)/16),.045,ice,null,1,.05)
  }
 }
 layer=5
 // companion seat and path are grouped for discussion, not construction sequence
 for(const x of [.46,1.86])pipe([x,2.27,.08],[x,2.27,.45],.125,blue)
 for(let i=0;i<3;i++)pipe([.25,2.09+i*.18,.48],[2.07,2.09+i*.18,.48],.165,ink,sun,10)
 for(let i=0;i<16;i++){
  const t=(.064+i*.008)*tau
  pipe([4.57*cos(t),3.05*sin(t),.045],[4.57*cos(t+.023),3.05*sin(t+.023),.045],.066,white)
 }
 return state=>{
  const {yaw,tilt,zoom,split,visible}=state
  const w=canvas.width,h=canvas.height,c=cos(yaw),s=sin(yaw),p=sin(tilt),q=cos(tilt)
  const scale=zoom*min(w/(10.95+split*.8),h/(8.66+split*5.4))
  const lift=[0,1.27,2.33,4.98,5.94,.77].map(x=>x*split)
  function project([x,y,z],l){
   const dy=x*s+y*c,dz=z+lift[l]-1.14-split*2.96
   return [w*.5+(x*c-y*s)*scale,h*.53+(dy*p-dz*q)*scale,dy*q+dz*p]
  }
  ctx.clearRect(0,0,w,h)
  ctx.lineCap='round';ctx.lineJoin='round'
  if(split>.1){
   ctx.strokeStyle='#43789966';ctx.setLineDash([4,5]);ctx.lineWidth=1
   for(const [x,y] of pillars){
    ctx.beginPath();ctx.moveTo(...project([x,y,0],0).slice(0,2));ctx.lineTo(...project([x,y,2.72],4).slice(0,2));ctx.stroke()
   }
   ctx.setLineDash([])
  }
  const faces=[]
  for(const o of things){
   if(!visible[o.layer])continue
   const pts=o.points.map(v=>project(v,o.layer))
   const d=o.center?project(o.center,o.layer)[2]:pts.reduce((sum,a)=>sum+a[2],0)/pts.length
   faces.push({o,pts,key:o.group*30+(o.group===3?d+o.bias:0)})
  }
  faces.sort((a,b)=>a.key-b.key)
  for(const {o,pts}of faces){
   ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1])
   for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1])
   if(o.c){ctx.closePath();ctx.fillStyle=o.c;ctx.fill()}
   ctx.lineWidth=o.width*scale;ctx.strokeStyle=o.edge;ctx.stroke()
  }
 }
}

