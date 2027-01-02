# python3 tools/tail-svg.py : draws tail.svg, the tail from the bicycles' side. Every line of the tail comes from whale.js (tools/tail-lines.js). Needs numpy and node.
import json,os,subprocess
import numpy as np
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); L=json.loads(subprocess.check_output(['node',ROOT+'/tools/tail-lines.js','2']))
eye=np.array([163.,50.,5.]);aim=np.array([138.2,77.6,9.2]);f=aim-eye;f/=np.linalg.norm(f);r=np.cross(f,[0,0,1]);r/=np.linalg.norm(r);u=np.cross(r,f);k=600/np.tan(np.radians(84)/2)
n=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def pj(P): d=np.atleast_2d(np.array(P,float))-eye;z=d@f;return np.c_[600+d@r/z*k,352-d@u/z*k]
def path(P,close=0): q=pj(P);return 'M'+'L'.join(n(x)+' '+n(y) for x,y in q)+('Z' if close else '')
o=[];A=o.append; many=lambda key:''.join(path(p) for p in L[key])
prof=lambda t:(84+16*t,17.0-6.5*abs(t)**2.15);T=np.linspace(-1,1,13)
A('<path class="land" d="M0 %sH1200V675H0z"/>'%n(pj([(-900,1500,0)])[0][1]))
A('<path class="walk" d="%s"/>'%path(L['plaza'],1))
A('<path class="glass" d="%s"/>'%(path([(99,72.4,1),(114,72.4,1),(114,72.4,12.5),(99,72.4,12.5)],1)+path([(114,72.4,1),(114,98,1),(114,98,12.5),(114,72.4,12.5)],1)))
A('<path class="shell" d="%s"/>'%''.join(path([(70,*prof(T[i])),(127.9,*prof(T[i])),(127.9,*prof(T[i+2])),(70,*prof(T[i+2]))],1) for i in range(0,12,2)))
A('<path class="rib" d="%s"/>'%(''.join(path([(x,*prof(t)) for t in T]) for x in np.linspace(70,127.9,11))+''.join(path([(70,*prof(t)),(127.9,*prof(t))]) for t in T[::2])))
A('<path class="eave" d="%s"/>'%path([(127.9,*prof(t)) for t in T]))
A('<path class="green" d="%s"/>'%path(L['ring'],1))
A('<path class="sail" d="%s"/>'%''.join(path(s,1) for s in L['sides']))
A('<path class="post" d="%s"/>'%(many('spine')+many('back')))
A('<path class="net" d="%s"/>'%many('net')); A('<path class="net" d="%s"/>'%many('rings'))
A('<path class="edge" d="%s"/>'%(path(L['front'])+path(L['rear'])))
A('<path class="joint" d="%s"/>'%''.join(path(j,1) for j in L['joints']))
A('<path class="floor" d="%s"/>'%path(L['base'],1))
def rider(b):
    # a person lying back on a bicycle, about 1.7 m; b = [x, y, heading]
    x,y,a=b[:3]; c,s=np.cos(np.radians(a)),np.sin(np.radians(a)); p=lambda l,h:(x+c*l,y+s*l,h); w=[(x+c*(.62+.3*np.cos(t)),y+s*(.62+.3*np.cos(t)),.5+.3*np.sin(t)) for t in np.linspace(0,2*np.pi,15)]
    return path(w)+path([p(-.55,.25),p(.62,.5)]), path([p(-.62,1.25),p(-.25,.55),p(.3,.85),p(.62,.5)]), pj([p(-.68,1.48)])[0]
by='';bp='';hd=''
for b in L['bikes']: a,c,h=rider(b); by+=a;bp+=c;hd+='<circle class="head" cx="%s" cy="%s" r="5.4"/>'%(n(h[0]),n(h[1]))
A('<path class="bike" d="%s"/><path class="body" d="%s"/>%s'%(by,bp,hd))
A('<path class="bike" d="%s"/>'%many('swing'))
def tag(p,dx,dy,t,e):
    x,y=pj([p])[0];X,Y=x+dx,y+dy;w=max(len(t)*18.5,len(e)*6.3)+36;X0=X if dx>0 else X-w
    A('<g class="tag"><path d="M%s %sL%s %s"/><rect x="%s" y="%s" width="%s" height="46" rx="23"/><text class="t" x="%s" y="%s">%s</text><text class="e" x="%s" y="%s">%s</text></g>'%(n(x),n(y),n(X),n(Y),n(X0),n(Y-23),n(w),n(X0+18),n(Y-2),t,n(X0+18),n(Y+14),e))
at=lambda q:np.mean(np.array(q),axis=0)
tag(at(L['joints'][0]),-190,-30,'關節 A：尾柄彎','Joint A: the stem bends'); tag(at(L['joints'][1]),200,10,'關節 B：尾翼擺','Joint B: the flukes sway'); tag((L['bikes'][0][0],L['bikes'][0][1],1.3),110,-60,'踩單車，點亮鯨尾','People light it up')
A('<g class="tag"><text class="cap" x="40" y="52">鯨尾｜人力互動</text><text class="sub" x="40" y="76">靜止高約 %s 公尺，寬 %s 公尺</text><text class="sub" x="40" y="100">概念設計，結構待技師核算</text></g>'%(L['high'],L['span']))
css='.land{fill:url(#land)}.walk{fill:#f3e7cf30}.glass{fill:#9fdbe44d;stroke:#ffffff66}.shell{fill:#7fb2d861}.eave{fill:none;stroke:#fff;stroke-width:3}.rib{fill:none;stroke:#ffffff66}.green{fill:#3f8f6a66;stroke:#cfeee0;stroke-width:1.5}.sail{fill:#bff7f333}.net{fill:none;stroke:#e9fbff;stroke-width:1;opacity:.8}.edge{fill:none;stroke:#fff;stroke-width:3.4;stroke-linejoin:round;stroke-linecap:round}.post{fill:none;stroke:#26363f;stroke-width:5;stroke-linecap:round;opacity:.8}.joint{fill:#1d2b33;stroke:#1d2b33;stroke-width:9;stroke-linejoin:round}.floor{fill:#e9dcc455;stroke:#fff;stroke-width:2}.bike,.body{fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.bike{stroke:#f2564c}.body{stroke:#fff;stroke-width:5}.head{fill:#fff}.tag path{stroke:#fff;stroke-width:1.5;fill:none}.tag rect{fill:#0a2b3acc;stroke:#ffffff8c}.tag text{font-family:"Noto Sans TC","PingFang TC",system-ui,sans-serif;fill:#fff}.t{font-size:18px;font-weight:600}.e{font-size:12px;opacity:.85}.cap{font-size:30px;font-weight:700}.sub{font-size:17px}'
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" role="img" aria-label="鯨尾"><title>鯨尾：立在餐廳後面，兩處關節會動。概念設計，結構待技師核算</title><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0d3550"/><stop offset="1" stop-color="#3f8fa6"/></linearGradient><linearGradient id="land" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2d7a6c"/><stop offset="1" stop-color="#14463f"/></linearGradient><style>'+css+'</style></defs><rect width="1200" height="675" fill="url(#sky)"/>'+''.join(o)+'</svg>\n'
open(ROOT+'/tail.svg','w',encoding='utf-8').write(svg);print(len(svg.encode()))
