// The source photograph remains a static, independently composited image.
// This transparent light pass has no access to its texture or its coordinates.
(()=>{
 const root=document.querySelector('#opening'),canvas=root?.querySelector('canvas'),button=root?.querySelector('#swim')
 if(!canvas||!button)return
 const reduce=matchMedia('(prefers-reduced-motion:reduce)'), data=navigator.connection
 const labels=[['暫停水波與光影','繼續水波與光影'],['Pause water and light','Resume water and light'],['波と光を一時停止','波と光を再開'],['물결과 빛 일시 정지','물결과 빛 재생']]
 const shader=`precision highp float;
 uniform float time;
 uniform vec2 resolution;
 // Smooth lattice noise. Different temporal frequencies keep the waves out of phase.
 float hash(vec2 p){
  vec3 t=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);
 }
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 float marine(vec2 p,float k){
  vec2 g=p*k;vec2 id=floor(g),q=fract(g);
  vec2 u=vec2(hash(id),hash(id+12.98));
  float r=length(q-.14-u*.72);
  return (1.-smoothstep(.002,.036,r))*(.30+.70*u.y)*step(.74,u.x);
 }
 void main(){
  vec2 p=gl_FragCoord.xy/resolution;p.y=1.-p.y;
  float aspect=resolution.x/resolution.y;
  float t=time;
  // Ray fans under an undulating water surface, attenuated with depth.
  float x=p.x-(aspect>1.?.84:.73);
  float ang=(x*aspect+.47*p.y)/(.37+p.y);
  float warp=noise(vec2(ang*4.-.08*t,.16*t))-.5;
  float s=ang+.045*warp;
  float a=noise(vec2(8.*s,.24*t));
  float b=noise(vec2(24.*s+.22*t,.34*t));
  float c=noise(vec2(87.*s-.27*t,.42*t));
  float cone=exp(-ang*ang*1.26)*exp(-p.y*3.4);
  float shafts=cone*(a*.28+b*.13+c*.047+.13*b*b*b);
  // Crests and a second counter-propagating swell. Highlights stay above the silhouette.
  vec2 q=vec2(p.x*aspect*9.,p.y*75.);
  q+=.85*vec2(noise(q*.61+t*.18),noise(q*.285-t*.22));
  float wave=noise(q+vec2(-t*.40,t*.29))+.51*noise(q*2.2+vec2(t*.32,-t*.21));
  float crest=smoothstep(.92,1.29,wave)*(1.-smoothstep(.015,.20,p.y))*(.18+.82*exp(-x*x*7.));
  float swell=smoothstep(.55,1.04,wave)*exp(-p.y*21.)*.10;
  // Suspended specks at two depths drift upwards. Soft low-frequency light on the sea bed.
  vec2 uv=vec2(p.x*aspect,p.y);
  float plankton=marine(uv+vec2(.004*t+.012*sin(4.*p.y+t*.25),.011*t),13.)*.34+
       marine(uv+vec2(-.002*t,.004*t),23.)*.19;
  float bed=smoothstep(.64,.87,p.y)*smoothstep(.32,1.,p.x)*noise(uv*5.-t*.15)*.075;
  float v=(shafts+.44*crest+swell+bed+plankton)*(.8+.2*smoothstep(0.,2.,t));
  gl_FragColor=vec4(mix(vec3(.52,.93,1.),vec3(1.,1.,.94),min(1.,v*2.)),min(.84,v));
 }`
 let gl,program,time,size,frame,previous=0,clock=0,paused=false,visible=false,low=false,failed=false,small=false,slow=0
 function init(){
  gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true})
  if(!gl)throw Error()
  program=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,'attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}'],[gl.FRAGMENT_SHADER,shader]]){
   const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(program,s);gl.deleteShader(s)
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error()
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const v=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0)
  time=gl.getUniformLocation(program,'time');size=gl.getUniformLocation(program,'resolution')
  resize()
 }
 function resize(){
  if(!gl||failed)return
  const w=root.clientWidth,h=root.clientHeight
  small=w<740||navigator.hardwareConcurrency<5
  const ratio=Math.min(1,Math.sqrt((small?172000:468000)/(w*h)))
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(size,canvas.width,canvas.height);render()
 }
 function render(){gl.uniform1f(time,clock);gl.drawArrays(gl.TRIANGLES,0,3)}
 function tick(now){
  frame=0
  const dt=previous?now-previous:0
  if(!previous||dt>=(small?80:50)-1){
   if(previous&&dt>160)slow++
   if(slow>8){small=true;slow=0}
   previous=now;clock+=Math.min(.15,dt/1000);render()
  }
  frame=requestAnimationFrame(tick)
 }
 function label(){
  const l=Math.max(0,['zh-Hant','en','ja','ko'].indexOf(document.documentElement.lang))
  button.title=labels[l][Number(paused)]
  button.setAttribute('aria-label',button.title);button.classList.toggle('paused',paused)
 }
 function sync(){
  cancelAnimationFrame(frame);previous=0
  const off=reduce.matches||data?.saveData||low||failed
  button.hidden=canvas.hidden=!!off
  if(off||document.hidden||paused||!visible)return
  if(!gl)try{init()}catch{failed=true;sync();return}
  frame=requestAnimationFrame(tick)
 }
 if(!window.IntersectionObserver||!window.ResizeObserver)return
 button.onclick=()=>{paused=!paused;root.classList.add('settled');label();sync()}
 canvas.addEventListener('webglcontextlost',()=>{failed=true;sync()})
 new IntersectionObserver(([e])=>{visible=e.isIntersecting&&e.intersectionRatio>=.001;sync()},{threshold:.001}).observe(root)
 new ResizeObserver(resize).observe(root)
 document.addEventListener('kunhai-language',label)
 document.addEventListener('visibilitychange',sync)
 reduce.addEventListener('change',sync);data?.addEventListener('change',sync)
 navigator.getBattery?.().then(b=>{
  function power(){low=!b.charging&&b.level<=.2;sync()}
  b.addEventListener('levelchange',power);b.addEventListener('chargingchange',power);power()
 }).catch(()=>{})
 label();sync()
})()
