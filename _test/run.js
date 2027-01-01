(async()=>{const q=new URLSearchParams(location.search),path=q.get('p')||'/',o=q.get('o'),wait=+q.get('w')||2500;
document.body.style.cssText='margin:0;background:#444;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;font:12px monospace;color:#fff';
const out=document.createElement('pre');out.style.cssText='width:100%;order:9;margin:0';
const fr=[];for(const v of q.get('v').split(',')){const [w,h,s]=v.split('x').map(Number),box=document.createElement('div');box.style.cssText=`width:${w*(s||1)}px;height:${h*(s||1)}px;overflow:hidden`;
const f=document.createElement('iframe');f.style.cssText=`width:${w}px;height:${h}px;border:0;transform:scale(${s||1});transform-origin:0 0`;f.src=path;box.append(f);box.setAttribute('aria-hidden','true');document.body.append(box);fr.push([v,f])}
document.body.append(out);
await new Promise(r=>setTimeout(r,wait));
for(const [v,f] of fr){const d=f.contentDocument,W=f.contentWindow;
 if(o!=null){const i=+(o[fr.findIndex(x=>x[1]===f)]??o[0]);if(i<2)d.querySelector('#t'+i).click()}
 await new Promise(r=>setTimeout(r,500));
 const p=d.querySelector('#pelagic')?.getBoundingClientRect(),P=W.innerHeight>W.innerWidth,wh=p&&(P?[.02,.98,.28,.69]:[.139,.983,.2295,.857]),H=p&&{l:p.x+wh[0]*p.width,r:p.x+wh[1]*p.width,t:p.y+wh[2]*p.height,b:p.y+wh[3]*p.height};
 const hit=[];if(H)for(const e of d.querySelectorAll('#top>*,.hero>*,.cta>*,.fold,.tools>*')){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.right>W.innerWidth+1||r.x<-1||r.bottom>W.innerHeight+1)hit.push('OUT '+(e.id||e.className||e.tagName));if(r.y+1<H.b&&r.bottom>H.t&&r.x<H.r&&r.right>H.l)hit.push((e.id||e.className||e.tagName)+'@'+Math.round(r.x)+'-'+Math.round(r.right)+','+Math.round(r.y)+'-'+Math.round(r.bottom))}
 out.textContent+=v+' inner '+Math.round(W.innerWidth)+'x'+Math.round(W.innerHeight)+' whale '+(H?Object.values(H).map(Math.round).join(' '):'-')+' scrollW '+d.documentElement.scrollWidth+' | in whale box: '+hit.join('; ')+'\n'}
document.title='ready'})()
