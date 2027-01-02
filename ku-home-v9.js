(()=>{
'use strict'
const q=s=>document.querySelector(s),hero=q('#opening'),cta=q('.cta'),play=q('#play'),deck=q('.deck'),tools=q('.tools')
if(!hero||!play||!deck||!tools||q('#ku-home'))return
const launch=document.createElement('div'),panel=document.createElement('div')
launch.id='ku-home';panel.id='ku-text';panel.hidden=true
hero.after(panel);hero.append(launch)
const a=launch.attachShadow({mode:'open'}),b=panel.attachShadow({mode:'open'})
const style=`<style>
:host{font:17px/1.55 system-ui;color:white;letter-spacing:normal}
*{box-sizing:border-box}
button,a{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;gap:5px;font:inherit;line-height:1.4;min-height:46px;min-width:46px;cursor:pointer;border-radius:24px;border:1px solid #bce7ff80;color:white;background:#103d56;padding:8px 14px;touch-action:manipulation}
button:hover,a:hover,button[aria-pressed=true]{background:#d6fff6;color:#082b47}
:focus-visible{outline:3px solid #ffdc93;outline-offset:3px}
[hidden]{display:none!important}
#call{background:linear-gradient(145deg,#195671f5,#062b46f0);color:#f6fffe;padding:0 12px 0 3px;box-shadow:0 3px 16px #00142452;font:bold 13px system-ui;height:48px}
#call svg{width:55px;height:44px}
#box{max-width:970px;margin:auto;padding:24px clamp(14px,5vw,54px);background:linear-gradient(130deg,#083e57,#041f34);border-radius:24px;border:1px solid #6fabb9}
#head,.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#head{justify-content:space-between}
#figure{width:132px;height:100px;position:relative}
#figure>*{width:100%;height:100%;position:absolute;inset:0}
p{font-size:clamp(18px,2vw,21px);color:#e1f5ff;margin:12px 0}
h2{font-size:clamp(21px,3vw,32px);margin:6px 0}
small{font:15px system-ui;color:#9cdedc}
#sheet{background:#b4f6e6;color:#093149;font-weight:650}
#tools{border-top:1px solid #89aabb55;padding-top:14px;margin-top:18px}
#status{display:block;color:#ffda91;margin-top:8px}
#ku{overflow:visible;pointer-events:none}
#ku .jet,#ku .happy{opacity:0}
#ku .swim{animation:float 3.8s ease-in-out infinite}
#ku .tail{transform-origin:40px 55px;animation:fin 2s ease-in-out infinite}
#ku .flipper{transform-origin:71px 68px;animation:paddle 2s ease-in-out -.45s infinite}
#ku .breath{transform-origin:76px 71px;animation:inhale 3.8s ease-in-out infinite}
#ku .look{animation:glance 5.6s ease-in-out infinite}
#ku .brow{animation:raiseBrow 5.6s ease-in-out infinite}
#ku .eye{transform-origin:95px 54px}
#ku .rosy{opacity:.68}
#ku[data-stop] *{animation:none!important}
@media(max-width:375px){#call span{display:none}#call{padding:0 3px}}
@keyframes float{50%{transform:translateY(-5px)}}@keyframes fin{50%{transform:rotate(17deg)}}@keyframes inhale{50%{transform:scale(1.012,1.035)}}@keyframes paddle{50%{transform:rotate(-22deg)}}@keyframes glance{0%,26%,65%,100%{transform:none}36%,53%{transform:translate(-1.15px,-.65px)}}@keyframes raiseBrow{0%,32%,60%,100%{transform:none}41%,53%{transform:translateY(-1.9px)}}
</style>`
a.innerHTML=style+'<button type="button" id="call" aria-expanded="false"><span>KŪKŪ</span></button>'
b.innerHTML=style+'<div id="box" role="region" aria-labelledby="name"><div id="head"><div id="figure"><canvas width="280" height="212" hidden></canvas></div><button id="close"></button></div><small id="name"></small><h2></h2><p></p><div class="row"><a id="sheet" target="_blank" rel="noopener"></a><button id="tour"></button></div><div class="row" id="tools"><button id="motion"></button><button id="dim">3D</button><button id="say"></button><button id="back"></button></div><small id="status" role="status"></small></div>'
const f=s=>b.querySelector(s),call=a.querySelector('button'),figure=f('#figure'),canvas=f('canvas'),tpl=document.createElement('template')
tpl.innerHTML="<svg viewBox=\"0 0 138 105\" aria-hidden=\"true\">\n<defs>\n<radialGradient id=\"iris\" cx=\".45\" cy=\".32\" r=\".68\"><stop stop-color=\"#05132a\"/><stop offset=\".58\" stop-color=\"#06122a\"/><stop offset=\".83\" stop-color=\"#2389db\"/><stop offset=\"1\" stop-color=\"#081942\"/></radialGradient>\n<linearGradient id=\"gloss\" x2=\".4\" y2=\"1\"><stop stop-color=\"white\" stop-opacity=\".78\"/><stop offset=\"1\" stop-color=\"white\" stop-opacity=\"0\"/></linearGradient>\n<radialGradient id=\"sea\" cx=\".68\" cy=\".22\" r=\".84\"><stop stop-color=\"#99eaff\"/><stop offset=\".42\" stop-color=\"#43b6fc\"/><stop offset=\".8\" stop-color=\"#116acc\"/><stop offset=\"1\" stop-color=\"#123985\"/></radialGradient>\n<linearGradient id=\"flipper\" x2=\".2\" y2=\"1\"><stop stop-color=\"#59cfff\"/><stop offset=\"1\" stop-color=\"#1455ab\"/></linearGradient>\n<linearGradient id=\"cream\" x2=\"0\" y2=\"1\"><stop stop-color=\"#f5fdff\"/><stop offset=\"1\" stop-color=\"#a0d9ff\"/></linearGradient>\n</defs>\n<g class=\"swim\" fill=\"url(#sea)\" stroke-linecap=\"round\">\n<path class=\"tail\" d=\"M48 64Q31 61 23 43C7 42 2 26 10 26Q21 25 24 35C24 21 39 15 39 25Q38 37 29 42Q31 50 50 48Z\"/>\n<g class=\"breath\">\n<path d=\"M30 49C50 56 43 23 81 21C108 17 124 35 124 57C124 81 102 94 78 92Q34 91 30 49\"/>\n<path fill=\"url(#cream)\" d=\"M41 76C66 87 85 63 123 63C116 98 61 101 41 76\"/>\n<path d=\"M75 83Q88 76 91 69M84 82Q95 77 98 69M94 81Q102 77 105 70\" stroke=\"#74b8de\" stroke-width=\"1.1\" fill=\"none\" opacity=\".74\"/>\n<path d=\"M54 46C65 16 106 21 111 36C113 44 98 35 82 39Q64 46 54 46\" fill=\"url(#gloss)\" opacity=\".62\"/>\n<path fill=\"none\" stroke=\"#edfefe\" opacity=\".67\" stroke-width=\"3.4\" d=\"M66 32Q73 27 85 27\"/>\n<circle cx=\"59\" cy=\"38\" r=\"2\" fill=\"#b8faff\"/>\n<path class=\"flipper\" fill=\"url(#flipper)\" d=\"M74 67C63 59 45 76 51 82C58 89 77 75 74 67\"/>\n<ellipse class=\"rosy\" fill=\"#ffad9d\" cx=\"82\" cy=\"64\" rx=\"7\" ry=\"3.6\"/>\n<path class=\"brow\" d=\"M86 41Q90 37 95 39\" stroke=\"#154183\" stroke-width=\"2.3\" fill=\"none\"/>\n<g class=\"eye\">\n<ellipse cx=\"94\" cy=\"53\" rx=\"10.3\" ry=\"10.7\" fill=\"#d3f4ff\"/>\n<g class=\"look\"><circle cx=\"94\" cy=\"53\" r=\"9.7\" fill=\"url(#iris)\"/>\n<ellipse cx=\"96.5\" cy=\"49.2\" rx=\"3.5\" ry=\"3.1\" fill=\"white\"/><circle cx=\"90\" cy=\"55\" r=\"1.5\" fill=\"#e7fdff\"/></g>\n<path class=\"lid\" d=\"M84 53C86 39 102 39 104 53\" fill=\"none\" stroke=\"#163469\" stroke-width=\"1.4\"/>\n</g>\n<path class=\"happy\" d=\"M86 55Q94 45 102 55\" fill=\"none\" stroke=\"#103956\" stroke-width=\"3.1\"/>\n<path d=\"M105 61C108 66 116 67 121 59\" fill=\"none\" stroke=\"#123955\" stroke-width=\"2.6\"/>\n</g>\n<g class=\"jet\" fill=\"#d6ffff\"><path d=\"M80 22Q73 6 65 13M80 22Q82 4 91 9\" fill=\"none\" stroke=\"#a0faff\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"16\" r=\"2.3\"/><circle cx=\"96\" cy=\"13\" r=\"2\"/></g>\n</g><g class=\"front\" opacity=\"0\">\n<path fill=\"url(#flipper)\" d=\"M45 58C19 74 22 99 44 79L94 79C116 99 119 74 93 58Z\"/>\n<ellipse cx=\"69\" cy=\"56\" rx=\"35\" ry=\"36\" fill=\"url(#sea)\"/>\n<path fill=\"url(#cream)\" d=\"M36 68Q69 53 102 68C93 100 45 100 36 68\"/>\n<path fill=\"none\" stroke=\"#143853\" stroke-linecap=\"round\" stroke-width=\"2.6\" d=\"M58 61Q69 71 80 61\"/>\n<path d=\"M53 73Q69 82 85 73M56 79Q69 86 82 79\" stroke=\"#74b8de\" fill=\"none\"/>\n<path class=\"brow\" d=\"M43 42Q47 39 51 41M87 41Q91 39 95 42\" fill=\"none\" stroke=\"#154183\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>\n<g fill=\"url(#iris)\"><circle cx=\"49\" cy=\"54\" r=\"8.2\"/><circle cx=\"89\" cy=\"54\" r=\"8.2\"/></g>\n<g fill=\"white\"><circle cx=\"51\" cy=\"51\" r=\"2.9\"/><circle cx=\"91\" cy=\"51\" r=\"2.9\"/></g>\n<circle cx=\"46\" cy=\"56\" r=\"1.3\" fill=\"white\"/><circle cx=\"86\" cy=\"56\" r=\"1.3\" fill=\"white\"/><g fill=\"#ffb6a8\"><ellipse cx=\"46\" cy=\"64\" rx=\"5\" ry=\"2.7\"/><ellipse cx=\"92\" cy=\"64\" rx=\"5\" ry=\"2.7\"/></g>\n</g>\n</svg>"
const ku=tpl.content.firstElementChild;ku.id='ku';ku.setAttribute('data-stop','');call.prepend(ku)
let text,lang,active=false,on=false,three=false,draw,job,timer,screen=true,seq=0,voice=false
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),low=navigator.hardwareConcurrency<=2||navigator.deviceMemory<=2||navigator.connection?.saveData
const words=[
['小酷導覽','親子餐廳 · A2-01','從「專業審查」進入互動圖面，選 A 棟。圖面標示 PDF 06，115/07/01，比例 1:200。這是設計檢視，施工版本仍待確認。關閉新分頁即可回到這裡。','開啟 A2-01 ↗','十幕導覽','開啟動態','停止動態','朗讀','停止朗讀','返回首頁','關閉','此裝置保留 2D 導覽','請閱讀文字導覽'],
['KŪKŪ guide','Family restaurant · A2-01','In Design Review, open the interactive plans and choose Building A. PDF 06 is dated 2026-07-01 at 1:200. For design review only. The construction issue is unconfirmed. Close the new tab to return here.','Open A2-01 ↗','Ten scenes','Enable motion','Stop motion','Read aloud','Stop reading','Back to home','Close','2D guide available','Use the text guide'],
['小酷ガイド','親子レストラン · A2-01','「設計レビュー」の図面から A 棟を選びます。PDF 06 は 2026年7月1日付、縮尺は 1:200 です。設計確認用で、施工用の確定図ではありません。新しいタブを閉じるとここに戻ります。','A2-01 を開く ↗','全10場面','動きを開始','動きを止める','読み上げ','読み上げを停止','ホームに戻る','閉じる','2D でご案内します','文字でご覧ください'],
['안내','가족 레스토랑 · A2-01','설계 검토의 도면에서 A동을 선택하세요. PDF 06은 2026년 7월 1일자이며 축척은 1:200입니다. 설계 검토용이며 시공 확정 도면이 아닙니다. 새 탭을 닫으면 여기로 돌아옵니다.','A2-01 열기 ↗','10장면 안내','움직임 켜기','움직임 끄기','읽어 주기','읽기 중지','홈으로','닫기','2D 안내를 이용하세요','글로 확인하세요']]
function labels(){
 lang=document.documentElement.lang;const i=Math.max(0,['zh-Hant','en','ja','ko'].indexOf(lang));text=words[i]
 call.title=text[0];call.setAttribute('aria-label','KŪKŪ · '+text[0]);f('#name').textContent='KŪᴬᴵ / KŪKŪ · '+text[0]+' · V'+q('meta[name=kh-version]').content
 f('h2').textContent=text[1];f('p').textContent=text[2]
 f('#sheet').href='/review/?lang='+encodeURIComponent(lang)+'#whale'
 for(let [id,j] of [['sheet',3],['tour',4],['motion',on?6:5],['say',voice?8:7],['back',9],['close',10]])f('#'+id).textContent=text[j]
 f('#motion').hidden=reduce.matches;f('#motion').setAttribute('aria-pressed',on);f('#dim').textContent=three?'2D':'3D';f('#say').setAttribute('aria-pressed',voice)
}
function stop(){if(voice)window.speechSynthesis?.cancel();voice=false;labels()}
function place(){
 let h=hero.getBoundingClientRect(),t=tools.getBoundingClientRect(),c=cta.getBoundingClientRect(),d=deck.getBoundingClientRect()
 const rects=[t,c,d,q('.hero').getBoundingClientRect(),q('#top').getBoundingClientRect(),q('#gaze').getBoundingClientRect()]
 let w=call.offsetWidth||116,l=launch
 const points=[[t.right+11,t.top],[t.left-w-12,t.top],[h.right-w-20,Math.min(c.top,d.top)-65],[h.right-w-20,d.top-76],[h.right-w-20,h.top+128]]
 let pos=points.find(([x,y])=>x>=12&&x+w<=h.right-12&&y>=h.top+10&&y+48<h.bottom-4&&!rects.some(r=>r.width&&x<r.right+6&&x+w>r.left-6&&y<r.bottom+6&&y+48>r.top-6))
 if(pos){if(l.parentElement!==hero)hero.append(l);l.style.cssText='display:block;position:absolute;z-index:2;left:'+(pos[0]-h.left)+'px;top:'+(pos[1]-h.top)+'px;width:max-content'}
 else{if(l.parentElement===hero)hero.after(l);l.style.cssText='display:block;text-align:center;padding:10px'}
 l.style.visibility=hero.classList.contains('picking')?'hidden':'visible'
}
function tick(){
 clearTimeout(job);clearTimeout(timer);let move=active&&on&&!reduce.matches&&screen&&!document.hidden
 ku.toggleAttribute('data-stop',!move||three)
 if(three&&active){const paint=()=>{draw(move?performance.now()/1000:0,.63,false);if(move)job=setTimeout(paint,55)};paint()}
 if(move&&!three){const blink=()=>{if(!ku.animate)return;for(const [sel,frames] of [['.eye',[{transform:'scaleY(1)'},{transform:'scaleY(.08)'},{transform:'scaleY(1)'}]],['.lid',[{strokeWidth:1},{strokeWidth:5},{strokeWidth:1}]]])ku.querySelector(sel).animate(frames,190);timer=setTimeout(blink,2600+Math.random()*3100)};timer=setTimeout(blink,1600+Math.random()*1800)}
 else ku.getAnimations({subtree:true}).forEach(x=>x.cancel())
}
function show(v){
 active=v;seq++;stop();on=false;three=false;ku.style.display='';canvas.hidden=true;panel.hidden=!v;call.setAttribute('aria-expanded',v);f('#status').textContent=''
 if(v){figure.append(ku);f('#close').focus({preventScroll:true});panel.scrollIntoView({block:'start',behavior:'instant'})}
 else{call.prepend(ku);call.focus({preventScroll:true});scrollTo({top:0,behavior:'instant'})}
 labels();tick()
}
call.onclick=()=>show(!active)
f('#close').onclick=f('#back').onclick=()=>show(false)
f('#tour').onclick=()=>{show(false);play.click()}
f('#sheet').onclick=stop
f('#motion').onclick=()=>{on=!on;labels();tick()}
function fallback(){three=false;canvas.hidden=true;ku.style.display='';f('#status').textContent=text[11];f('#dim').disabled=true;labels();tick()}
f('#dim').onclick=async()=>{
 if(low)return fallback()
 const n=++seq
 try{if(!draw){const m=await import('/ku-volume-v9.mjs');if(n!==seq||!active)return;draw=m.createWhale(canvas,fallback)}
 three=!three;canvas.hidden=!three;ku.style.display=three?'none':'';labels();tick()}catch{fallback()}
}
f('#say').onclick=()=>{
 if(voice)return stop()
 const s=window.speechSynthesis,v=s?.getVoices().find(x=>x.localService&&x.lang.split(/[-_]/)[0]===lang.split('-')[0])
 if(!v||!window.SpeechSynthesisUtterance){f('#status').textContent=text[12];return}
 const u=new SpeechSynthesisUtterance(text[1]+'。'+text[2]);u.voice=v;u.lang=v.lang;u.onend=u.onerror=()=>{voice=false;labels()};voice=true;labels();s.speak(u)
}
panel.style.cssText='background:#02293d;scroll-margin-top:0;padding:calc(120px + env(safe-area-inset-top)) 15px 15px'
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();show(false)}})
document.addEventListener('kunhai-language',()=>{stop();requestAnimationFrame(place)})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();tick()})
reduce.addEventListener('change',()=>{on=false;labels();tick()})
new IntersectionObserver(([e])=>{screen=e.isIntersecting;tick()}).observe(panel)
new ResizeObserver(place).observe(hero);for(let node of [tools,cta,deck,call])new ResizeObserver(place).observe(node)
new MutationObserver(place).observe(hero,{attributes:true,attributeFilter:['class']})
addEventListener('resize',place);labels();place()
})()
