// Each source has a different spine and fluke silhouette. Units are fractions of image width/height.
(()=>{
 const sea=document.querySelector('.sea'),img=sea.querySelector('picture img'),button=sea.querySelector('#swim')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),net=navigator.connection
 let visible=false,paused=false,low=false,phase=0,last=0,handle=0,render,source='',canvas
 const labels=[['暫停游動','繼續游動'],['Pause swimming','Resume swimming'],['遊泳を一時停止','遊泳を再開'],['헤엄 멈추기','헤엄 계속하기']]
 function label(){
  const lang=['zh-Hant','en','ja','ko'].indexOf(document.documentElement.lang)
  button.title=labels[Math.max(0,lang)][+paused]
  button.setAttribute('aria-label',button.title)
  button.classList.toggle('paused',paused)
 }
 document.addEventListener('kunhai-language',label)
 button.onclick=()=>{paused=!paused;label();sync()}
 const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
 function prepare(){
  const portrait=img.naturalWidth<img.naturalHeight
  canvas=document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'})
  if(!gl)throw Error()
  const program=gl.createProgram()
  function shader(type,code){
   const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error()
   gl.attachShader(program,s);gl.deleteShader(s)
  }
  shader(gl.VERTEX_SHADER,`
   attribute vec2 uv;
   attribute vec4 weights;
   varying vec2 tex;
   varying float glint;
   uniform float t;
   void main(){
    tex=uv;
    float wave=sin(t-weights.z*1.65);
    float roll=cos(t-weights.z*1.65);
    vec2 drift=vec2(-0.0023*sin(t),0.0035*cos(t))*weights.x;
    vec2 fin=vec2(${portrait?'0.007':'0.006'}*roll,${portrait?'0.013':'0.031'}*wave)*weights.y;
    vec2 q=uv+drift+fin;
    gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);
    glint=weights.w*(0.018*sin(uv.x*29.+t)+0.012*cos(uv.y*39.-t));
   }`)
  shader(gl.FRAGMENT_SHADER,`precision highp float;
   uniform sampler2D photo;varying vec2 tex;varying float glint;
   void main(){vec4 col=texture2D(photo,tex);gl_FragColor=vec4(col.rgb*(1.+glint),1.);}`)
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error()
  gl.useProgram(program)
  const vertices=[],indices=[],nx=portrait?84:148,ny=portrait?148:84
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const x=i/nx,y=j/ny
   const u=portrait?(.64*x+.36*(1-y)*1.5):x
   const progress=portrait?smooth(.58,.892,u):smooth(.52,.91,u)
   const spine=portrait?.704-.416*x:.755-.437*x
   const d=Math.abs(y-spine)
   const body=1-smooth(portrait?.104:.159,portrait?.179:.27,d)
   const fluke=portrait?Math.hypot((x-.87)/.17,(y-.345)/.086):Math.hypot((x-.889)/.126,(y-.304)/.124)
   const tail=Math.max(body,1-smooth(.81,1.55,fluke))
   const border=smooth(0,.018,Math.min(x,1-x))*smooth(0,.16,Math.min(y,1-y))
   // Keep the pectoral fin out of the travelling caudal wave.
   const back=portrait?1-smooth(.47,.575,y):1-smooth(.54,.697,y)
   const mass=Math.max(tail,1-smooth(.13,.32,Math.abs(y-(portrait?.586:.629))))*border
   vertices.push(x,y,mass,progress*tail*border*back,progress,body*border)
   const k=j*(nx+1)+i
   if(i<nx&&j<ny)indices.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1)
  }
  for(const [target,data] of [[gl.ARRAY_BUFFER,new Float32Array(vertices)],[gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices)]]){
   gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,data,gl.STATIC_DRAW)
  }
  for(const [name,size,offset] of [['uv',2,0],['weights',4,8]]){
   const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,24,offset)
  }
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
  if(gl.getError()!==gl.NO_ERROR)throw Error()
  const t=gl.getUniformLocation(program,'t')
  canvas.addEventListener('webglcontextlost',fallback)
  const picture=img.parentElement
  picture.append(canvas)
  source=img.currentSrc
  render=()=>{gl.uniform1f(t,phase);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)}
  render();picture.classList.add('active');button.hidden=false;label()
 }
 function fallback(){
  cancelAnimationFrame(handle);handle=0;last=0
  canvas?.removeEventListener('webglcontextlost',fallback);canvas?.remove()
  img.parentElement.classList.remove('active');button.hidden=true;render=null
 }
 function tick(now){
  const dt=now-last
  if(dt>=49){
   if(last)phase=(phase+Math.min(dt,100)*Math.PI/3400)%(Math.PI*2)
   last=now;render()
  }
  handle=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(handle);handle=0;last=0
  if(reduce.matches||net?.saveData||low){fallback();return}
  if(!visible||document.hidden||!img.complete||!img.naturalWidth)return
  if(source!==img.currentSrc)fallback()
  if(!render){try{prepare()}catch{fallback();return}}
  if(!paused)handle=requestAnimationFrame(tick)
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(sea)
 document.addEventListener('visibilitychange',sync)
 img.addEventListener('load',sync)
 reduce.addEventListener('change',sync)
 net?.addEventListener('change',sync)
 navigator.getBattery?.().then(b=>{
  function power(){low=!b.charging&&b.level<=.2;sync()}
  b.addEventListener('levelchange',power);b.addEventListener('chargingchange',power);power()
 }).catch(()=>{})
})()
