// The photograph stays fixed. Only translucent light above it moves.
(()=>{
 const sea=document.querySelector('.sea'),water=sea.querySelector('.water'),button=sea.querySelector('#swim')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),net=navigator.connection
 const labels=[['暫停水波與光影','繼續水波與光影'],['Pause water and light','Resume water and light'],['波と光を一時停止','波と光を再開'],['물결과 빛 일시 정지','물결과 빛 재생']]
 let visible=false,paused=false,low=false
 const style=document.createElement('style')
 style.textContent=`
 .sea .water{transition:none;transform:scale(1.014)}
 .sea.quiet .ring{display:none}
 .sea.quiet .light{--x:73%;--y:22%}
 .water .surface{position:absolute;inset:0;pointer-events:none;overflow:hidden}
 .surface i{position:absolute;top:0;left:32%;width:75%;height:16%;mask-image:radial-gradient(ellipse 57% 75% at 58% 27%,black 22%,transparent)}
 .surface i:first-child{height:34%;background:linear-gradient(118deg,transparent 33%,#b5ffff24 37%,transparent 38%,#caffff61 42%,transparent 49%,#caffff32 55%,transparent 57%,#bdffff55 60%,transparent 70%);mask-image:linear-gradient(black,transparent)}
 @media(orientation:portrait){.surface i{left:4%;width:103%}.surface i:first-child{height:29%}}
 @media(prefers-reduced-motion:reduce){.sea .water{transform:none}.surface{display:none}}
 `
 document.head.append(style)
 if(!water.animate||!window.IntersectionObserver)return
 const surface=document.createElement('div')
 surface.className='surface';surface.setAttribute('aria-hidden','true')
 water.append(surface)
 // Cache the small wave highlights as gradients. Animate only opacity and translation.
 const lights=[5700,3650,4900].map((duration,j)=>{
  const layer=document.createElement('i')
  if(j)layer.style.background=Array.from({length:31},(_,k)=>
   `radial-gradient(ellipse ${2+k%6}% ${1+k%3}% at ${(k*43+j*13)%99}% ${6+(k*k*11+j*27)%78}%,#daffffa3,transparent)`).join(',')
  surface.append(layer)
  const shift=j===1?-5:3
  const motion=layer.animate([{opacity:.18,transform:'translate(0,0)'},{opacity:j ? .88 : .75,transform:`translate(${shift}%,${j?5:0}%)`}],
   {duration,direction:'alternate',iterations:Infinity,easing:'ease-in-out'})
  motion.pause()
  return motion
 })
 function label(){
  const lang=['zh-Hant','en','ja','ko'].indexOf(document.documentElement.lang)
  button.title=labels[Math.max(0,lang)][+paused]
  button.setAttribute('aria-label',button.title)
  button.classList.toggle('paused',paused)
 }
 function sync(){
  const disabled=reduce.matches||net?.saveData||low
  const run=!disabled&&visible&&!document.hidden&&!paused
  button.hidden=surface.hidden=!!disabled
  sea.classList.toggle('quiet',!run)
  for(const light of lights)run?light.play():light.pause()
 }
 document.addEventListener('kunhai-language',label)
 button.onclick=()=>{paused=!paused;label();sync()}
 label();sync()
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(surface.firstElementChild)
 document.addEventListener('visibilitychange',sync)
 reduce.addEventListener('change',sync)
 net?.addEventListener('change',sync)
 navigator.getBattery?.().then(b=>{
  function power(){low=!b.charging&&b.level<=.2;sync()}
  b.addEventListener('levelchange',power);b.addEventListener('chargingchange',power);power()
 }).catch(()=>{})
})()
