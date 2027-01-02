(async()=>{const q=new URLSearchParams(location.search),path=q.get('p')||'/',a=(q.get('a')||'').split(','),wait=+q.get('w')||3000;
document.body.style.cssText='margin:0;background:#444;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start';
const fr=[];for(const v of q.get('v').split(',')){const [w,h,s]=v.split('x').map(Number),box=document.createElement('div');box.style.cssText=`width:${w*(s||1)}px;height:${h*(s||1)}px;overflow:hidden`;box.setAttribute('aria-hidden','true');
const f=document.createElement('iframe');f.style.cssText=`width:${w}px;height:${h}px;border:0;transform:scale(${s||1});transform-origin:0 0`;f.src=path+(q.get('l')?'?lang='+q.get('l'):'');box.append(f);document.body.append(box);fr.push([v,f])}
const out=document.createElement('pre');out.style.cssText='width:100%;margin:0;font:11px/1.3 monospace;color:#fff;white-space:pre-wrap';document.body.append(out);
await new Promise(r=>setTimeout(r,wait));
let i=0;for(const [v,f] of fr){const d=f.contentDocument,W=f.contentWindow,act=a[i]??a[0];i++;
 if(/^t\d/.test(act))d.querySelector('#'+act).click();else if(act==='g')d.querySelector('#kukuCall').click();else if(/^g\d/.test(act)){d.querySelector('#kukuCall').click();W.KUKU.home.show(+act.slice(1))}else if(act==='n')d.querySelector('.cta').classList.add('near');else if(/^s\d/.test(act))W.scrollTo(0,+act.slice(1));
 await new Promise(r=>setTimeout(r,900));
 const R=e=>{const r=e.getBoundingClientRect();return r},vis=e=>{const r=R(e),s=W.getComputedStyle(e);return r.width>1&&s.visibility!=='hidden'&&+s.opacity>.05};
 const els=[...d.querySelectorAll('#top .kh-nav,#top .mark,#dir,#kh-language,h1,.swell .near,.swell .far,#play,.cta .glass,#t0,#t1,.dive,#swim,#kukuCall,.kukuDot,#kukuGuide,.group.open')].filter(vis),n=e=>e.id||e.className.toString().split(' ')[0]||e.tagName,hit=[];
 for(const e of els){const r=R(e);if(r.x<-1||r.right>W.innerWidth+1||r.bottom>W.innerHeight+1)hit.push('OUT '+n(e)+' '+[r.x,r.y,r.right,r.bottom].map(Math.round))}
 for(let x=0;x<els.length;x++)for(let y=x+1;y<els.length;y++){const A=R(els[x]),B=R(els[y]);if(A.x+1<B.right&&B.x+1<A.right&&A.y+1<B.bottom&&B.y+1<A.bottom&&!els[x].contains(els[y]))hit.push(n(els[x])+'×'+n(els[y]))}
 const p=R(d.querySelector('#pelagic')),P=W.innerHeight>W.innerWidth,w=P?[.02,.98,.28,.69]:[.139,.983,.2295,.857];
 out.textContent+=v+' '+(act||'')+' whale '+[p.x+w[0]*p.width,p.x+w[1]*p.width,p.y+w[2]*p.height,p.y+w[3]*p.height].map(Math.round)+' scrollW '+d.documentElement.scrollWidth+' gl '+!!(W.KUKU&&W.KUKU.home&&W.KUKU.home.kuku)+' | '+els.filter(e=>/H1|near|far|play|t0|kukuGuide|mark/.test(n(e))).map(e=>n(e)+' '+Math.round(R(e).y)+'-'+Math.round(R(e).bottom)).join(' ')+' || '+(hit.join('; ')||'no overlap')+'\n'}
document.title='ready'})()
