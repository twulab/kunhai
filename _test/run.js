(async()=>{const q=new URLSearchParams(location.search);if(!q.get('d'))return main();
document.body.textContent='waiting';await new Promise(r=>setTimeout(r,3000));let o='';
for(const f of q.get('d').split('~')){const [A,B]=await Promise.all(['https://raw.githubusercontent.com/twulab/kunhai/dcc10c8/'+f,'https://kunhai.pages.dev/'+f+'?n='+Date.now()].map(u=>fetch(u).then(r=>r.text())));
const cut=t=>t.split(/(?<=[}>\n])/);let a=cut(A),b=cut(B),i=0;while(i<a.length&&a[i]===b[i])i++;let j=0;while(j<a.length-i&&j<b.length-i&&a[a.length-1-j]===b[b.length-1-j])j++;
const S=new Set(a),T=new Set(b);o+='\n## '+f+' '+A.length+' -> '+B.length+' first '+i+' last '+j+' of '+b.length+'\n';
const mid=b.slice(i,b.length-j),old=a.slice(i,a.length-j);o+='-- removed\n'+old.filter(x=>!T.has(x)).join('\n')+'\n-- added\n'+mid.map((x,n)=>S.has(x)?'':'@'+(i+n)+' '+x).filter(Boolean).join('\n')+'\n'}
document.body.innerHTML='<pre></pre>';document.querySelector('pre').textContent=o;document.title='ready'})();
async function main(){const q=new URLSearchParams(location.search),paths=(q.get('p')||'/').split('~'),wait=+q.get('w')||5000,act=q.get('a');
document.body.style.cssText='margin:0;background:#444;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start;font:12px monospace;color:#fff';
const out=document.createElement('pre');out.style.cssText='width:100%;order:9;margin:0;white-space:pre-wrap';const fr=[];document.title='wait';out.textContent='waiting';document.body.append(out);await new Promise(r=>setTimeout(r,5000));out.textContent='';
for(const p of paths)for(const v of q.get('v').split(',')){const [w,h,s]=v.split('x').map(Number),box=document.createElement('div');box.style.cssText=`width:${w*(s||1)}px;height:${h*(s||1)}px;overflow:hidden`;
const f=document.createElement('iframe');f.style.cssText=`width:${w}px;height:${h}px;border:0;transform:scale(${s||1});transform-origin:0 0`;f.src=p;box.append(f);box.inert=true;document.body.append(box);fr.push([p,v,f])}
document.body.append(out);await new Promise(r=>setTimeout(r,wait));
for(const [p,v,f] of fr){const d=f.contentDocument,W=f.contentWindow,say=[];
 try{if(act){W.eval(act);await new Promise(r=>setTimeout(r,800))}
 const host=d.querySelector('#kh-frame'),root=host?.shadowRoot;if(!host){say.push('NO FRAME')}
 const R=e=>e.getBoundingClientRect(),hit=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
 const mine=root?[...root.querySelectorAll('.kh-nav button,.dir,.name'),...host.querySelectorAll('select')]:[];
 for(const e of mine){const r=R(e);if(e.className!=='name'){const x=r.left+r.width/2,y=r.top+r.height/2,t=d.elementFromPoint(x,y);if(!(t===host||host.contains(t)))say.push('COVERED '+(e.dataset.nav||e.className||e.tagName)+' by '+(t&&(t.id||t.className||t.tagName)))}if(r.left<-1||r.right>W.innerWidth+1)say.push('OUT '+(e.dataset.nav||e.className||e.tagName))}
 const vis=e=>{const r=R(e),c=W.getComputedStyle(e);return r.width>4&&r.height>4&&c.visibility!=='hidden'&&+c.opacity>.05&&r.top<W.innerHeight&&r.bottom>0};
 for(const e of d.querySelectorAll('a,button,select,input,summary,h1,header b,header strong')){if(host?.contains(e)||!vis(e))continue;const r=R(e);
  for(const m of mine)if(hit(r,R(m))){const t=d.elementFromPoint(Math.max(r.left,0)+Math.min(r.width,W.innerWidth)/2,r.top+r.height/2);say.push('HIT '+e.tagName+(e.id?'#'+e.id:'')+'"'+(e.textContent||e.ariaLabel||'').trim().slice(0,18)+'" x '+(m.dataset.nav||m.className||m.tagName)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));break}
  const href=e.getAttribute('href')||'';if(/^\/(\?[^#]*)?$|^\/directory\/(\?.*)?$/.test(href)&&!/tour=/.test(href))say.push('OLD '+(e.id||'')+' "'+e.textContent.trim().slice(0,20)+'" '+href)}
 if(d.documentElement.scrollWidth>W.innerWidth+2)say.push('WIDE '+d.documentElement.scrollWidth);
 const mk=[...d.querySelectorAll('.kh-mark')].filter(vis).map(m=>{const r=R(m);return m.dataset.k+'>'+m.dataset.place+'@'+[r.left,r.top,r.width,r.height].map(Math.round)});if(mk.length)say.push('MARKS '+mk.join(' '));
 if(root)say.push('name='+root.querySelector('.name').textContent+(host.hasAttribute('data-light')?' light':' dark')+' lang='+(host.querySelector('select')?1:0))
 }catch(e){say.push('ERR '+e.message)}
 out.textContent+=p+' '+v+' | '+say.join(' ; ')+'\n'}
document.title='ready'}
