/* node tools/tail-lines.js : the tail of whale.js as lines for the drawings (whale-svg.py, tail-svg.py), in metres. One shape, one size (SPAN), one place. */
const fs=require('fs'),path=require('path');
global.window=globalThis;global.document={readyState:'loading',addEventListener(){},documentElement:{lang:'zh-Hant'}};global.addEventListener=()=>{};global.matchMedia=()=>({matches:false});global.location={pathname:'/x/',search:''};
require('vm').runInThisContext(fs.readFileSync(path.join(__dirname,'../whale.js'),'utf8'));
const T=khWhale.TAIL,G=khWhale.GROUND,up=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)),P=2*Math.PI,near=([x,y])=>[T.at[0]+x,T.at[1]+y,.1];
/* level 0: a small tail in the whole view, 1: the closer look, 2: the picture of the tail alone */
const level=+(process.argv[2]||1),fine=level>1,n=[6,11,16][level],rows=[3,6,10][level],ribs=[5,10,16][level],net=[],rings=[];
for(const f of [1,-1])for(let i=0;i<n;i++)net.push(up([3,4,8][level],t=>T.stem(P*(i/n+f*t*.42),.2+11.3*t)));
for(let j=1;j<rows;j++)rings.push(up(level?10:6,t=>T.stem(P*t,.2+11.3*j/rows)));
for(let i=0;i<n;i++){const t=P*(i/n+.42),v=2.15*Math.sin(t);net.push([T.stem(t,11.5),T.pitched(.98,v,-.36*Math.cos(t))]);}
for(const s of [-1,1]){for(let i=0;i<ribs;i++)net.push(up(level?3:2,x=>T.fluke(s*(i+.5)/ribs,x)));for(const x of fine?[.14,.28,.42,.56,.7,.85]:level?[.28,.6]:[.45])net.push(up(level?8:4,e=>T.fluke(s*e,x)));if(level)for(const f of [0,1])for(let i=0;i<(fine?14:8);i++)net.push(up(3,x=>T.fluke(s*Math.min(1,(i+(fine?4:3)*(f?x:1-x))/(fine?17:10.5)),x)));}
const base=up(12,t=>T.stem(P*t,0)),top=up(12,t=>T.stem(P*t,11.6)),joint=z=>up(12,t=>T.stem(P*t,z));
console.log(JSON.stringify({span:T.span,high:T.high,net,rings,base,neck:top,joints:[joint(5.4),joint(12)],front:up(level?16:10,t=>T.fluke(2*t-1,0)),rear:up(level?20:12,t=>T.fluke(2*t-1,1)),spine:up(6,t=>T.stem(0,12.4*t)),back:up(6,t=>T.stem(Math.PI,12.4*t)),sides:[1,-1].map(s=>up(6,t=>T.stem(s*Math.PI/2,12.4*t))),
 plaza:G.plaza.map(near),ring:G.ring.map(near),bikes:G.bikes.map(b=>[...near(b),b[2]]),swing:near(G.swing)}));
