// Only the experimental park pages load this module. Leave shared models and cameras intact.
(() => {
 const t=setInterval(()=>{
  const root=document.getElementById('kh-places')?.shadowRoot
  if(!root||!window.khWhale)return
  clearInterval(t)
  const card=root.querySelector('.card'), row=card.querySelector('.row')
  const extra=document.createElement('a')
  extra.className='glass square'
  row.append(extra)
  const ledger=document.createElement('details')
  ledger.innerHTML='<summary style="cursor:pointer;line-height:44px;margin-top:8px"></summary><div>WT02.2 · KT-01<br>0.00 W → LED 0.00 / 30 W<br>LED Δ 0.500 Wh · EXT 0.000 Wh<br>31 TBD · AR TBD · HOLD</div>'
  card.append(ledger)
  const style=document.createElement('style')
  style.textContent='.card{max-height:calc(100% - 40px);overflow:auto;overscroll-behavior:contain}.row>*{min-height:44px}.square{background:#cbf5de;color:#0c3638}.square[hidden]{display:none}'
  root.append(style)
  const codes=['zh-Hant','en','ja','ko']
  const desc=['28 m 鯨尾概念。人力供 LED，踩踏只提出動作請求。致動器由獨立外電驅動，須通過安全互鎖。結構及電力待核。','28 m tail concept. People power LEDs. Pedalling requests motion only. An independent supply powers the actuator subject to safety interlocks. Structural and electrical review pending.','幅28 mの尾の構想。人力はLED用で、ペダルは動作を要求するだけです。駆動部は安全インターロックを介して独立した外部電源で動きます。構造と電気は要確認。','폭 28 m 꼬리 구상. 인력은 LED에 쓰이며 페달은 동작을 요청합니다. 구동기는 안전 인터록과 독립 외부 전원을 사용합니다. 구조와 전기 검토 전입니다.']
  function update(){
   const n=khWhale.li(),id=khWhale.PLACES.find(p=>p.n[n]===card.querySelector('h3').textContent)?.id
   extra.hidden=id!=='lake'&&id!=='tail'
   ledger.hidden=id!=='tail'
   ledger.querySelector('summary').textContent=['試算初值 · 無人參與','Initial estimate · idle','試算初期値・待機','초기 추정치 · 대기'][n]
   if(extra.hidden)return
   const tail=id==='tail'
   if(tail)card.querySelector('p').textContent=desc[n]
   extra.textContent=(tail?['能源收支 ↗','Energy ledger ↗','エネルギー収支 ↗','에너지 수지 ↗']:['湖中四方 · 3D','Four pavilions · 3D','水上の四棟 · 3D','수상 정자 네 동 · 3D'])[n]
   extra.href=tail?'https://00f70a2a.kunhai-kinetic-tail.pages.dev/wt02/?panel=energy':'/park/square.html?lang='+codes[n]
   extra.onclick=tail?null:e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return
    e.preventDefault()
    const d=document.createElement('dialog')
    d.style.cssText='border:0;padding:0;max-height:none;max-width:none;width:100%;height:100%;background:#092d33;color:white'
    d.innerHTML='<style>dialog.evo{grid-template-columns:1fr 1fr}dialog.evo[open]{display:grid}.evo iframe{border:0;width:100%;height:100%;min-width:0}.evo button{position:absolute;top:6px;right:8px;border-radius:50%;background:#093736;color:white;border:1px solid #fff8;font-size:22px;width:44px;height:44px}.evo aside{position:relative;overflow:hidden}.evo strong{position:absolute;left:14px;top:14px;padding:10px 15px;border-radius:24px;background:#062731eb;font:16px system-ui}@media(max-width:1000px){dialog.evo{grid-template-columns:1fr}.evo aside{display:none}}</style><aside><canvas style="width:100%;height:100%;object-fit:contain"></canvas><strong>Original 3.10.1</strong></aside><iframe></iframe><button>×</button>'
    d.className='evo';d.setAttribute('aria-label',extra.textContent)
    const btn=d.querySelector('button')
    btn.setAttribute('aria-label',['返回原景','Return to original','元の景色に戻る','원래 장면으로'][n])
    btn.title=btn.getAttribute('aria-label');btn.onclick=()=>d.close()
    d.onclose=()=>{d.remove();extra.focus()}
    const frame=d.querySelector('iframe')
    frame.title=extra.textContent;frame.src=extra.href
    frame.onload=()=>frame.contentWindow.document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!frame.contentDocument.querySelector('dialog[open]'))d.close()})
    document.body.append(d);d.showModal()
    const src=document.querySelector('#scene'),copy=d.querySelector('canvas')
    copy.width=src.width;copy.height=src.height
    window.kunhai.refresh?.()
    requestAnimationFrame(()=>{copy.getContext('2d').drawImage(src,0,0)})
   }
  }
  new MutationObserver(update).observe(card.querySelector('h3'),{childList:true})
  update()
 },250)
 setTimeout(()=>clearInterval(t),120000)
})()
