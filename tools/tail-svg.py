# python3 tools/tail-svg.py : draws tail.svg, the kinetic tail from near by. Same curves as TAIL in whale.js. Needs numpy.
import numpy as np,os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
eye=np.array([86.,8.,13.]);aim=np.array([137.,80.,17.5]);f=aim-eye;f/=np.linalg.norm(f);r=np.cross(f,[0,0,1]);r/=np.linalg.norm(r);u=np.cross(r,f);k=600/np.tan(np.radians(52)/2)
n=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def pj(P): d=np.atleast_2d(np.array(P,float))-eye;z=d@f;return np.c_[600+d@r/z*k,352-d@u/z*k]
def path(P,close=0): q=pj(P);return 'M'+'L'.join(n(x)+' '+n(y) for x,y in q)+('Z' if close else '')
def smooth(P,close=0):
    q=pj(P);m=len(q);o='M'+n(q[0][0])+' '+n(q[0][1])
    for i in range(m if close else m-1):
        a,b,c,d=(q[(i-1)%m],q[i],q[(i+1)%m],q[(i+2)%m]) if close else (q[max(0,i-1)],q[i],q[i+1],q[min(m-1,i+2)]);c1=b+(c-a)/6;c2=c-(d-b)/6
        o+='C'+' '.join(n(t) for t in (*c1,*c2,*c))
    return o+('Z' if close else '')
def stem(i,s,N=14): t=i/N*2*np.pi;x=1.7*np.sin(np.pi*s*.9);return (141+x+(1.5+3*(1-s)**3-.3*s)*np.cos(t),82+(1.9+2.6*(1-s)**3+2.8*s**4)*np.sin(t),.2+21*s)
def fin(sd,a,v): low=19.6+16*a-8.5*a**2.4;w=(4+5.6*np.sin(np.pi*a**.62))*max(0,1-a**2.6)**.8;return (141+.53+.9*np.sin(np.pi*v)*(1-.7*a)+4*a*a,82+sd*(.5+19.5*a+2.8*v*a*(1-a))*1.2,.2+low+w*v)
U=np.linspace(0,1,9);o=[];A=o.append
ring=lambda R,z=0,c=(141,82):[(c[0]+R*np.cos(t),c[1]+R*np.sin(t),z) for t in np.linspace(0,2*np.pi,13)[:-1]]
prof=lambda t:(84+16*t,17.0-6.5*abs(t)**2.15);T=np.linspace(-1,1,13)
A('<path class="land" d="M0 %sH1200V675H0z"/>'%n(pj([(900,1000,0)])[0][1]))
A('<path class="walk" d="%s"/>'%path([(60,62,0),(118,66,0),(128,74,0),(128,100,0),(60,104,0)],1))
A('<path class="glass" d="%s"/><path class="post" d="%s"/>'%(path([(99,72.4,1),(114,72.4,1),(114,72.4,12.5),(99,72.4,12.5)],1)+path([(114,72.4,1),(114,98,1),(114,98,12.5),(114,72.4,12.5)],1),''.join(path([(x,72.4,1),(x,72.4,12.6)]) for x in np.arange(101.5,115,4.3))+''.join(path([(x,69,1),(x,69,9)])+path([(x,69,8),(x-2.5,70,11.6)])+path([(x,69,8),(x+2.5,70,11.6)]) for x in (108,122))))
A('<path class="shell" d="%s"/><path class="eave" d="%s"/>'%(''.join(path([(99,*prof(T[i])),(127.9,*prof(T[i])),(127.9,*prof(T[i+2])),(99,*prof(T[i+2]))],1) for i in range(0,12,2)),smooth([(127.9,*prof(t)) for t in T])+path([(99,*prof(-1)),(127.9,*prof(-1))])))
A('<path class="rib" d="%s"/>'%(''.join(smooth([(x,*prof(t)) for t in T[::2]]) for x in np.linspace(99,127.9,6))+''.join(path([(99,*prof(t)),(127.9,*prof(t))]) for t in T[::2])))
A('<path class="floor" d="%s"/><path class="floor in" d="%s"/>'%(smooth(ring(9.6),1),smooth(ring(5.3),1)))
# person, 1.7 m, swing, bicycles
post='';sy=74.9
for x in (-1.7,1.7):
    for d in (-.9,.9): post+=path([(141+x,sy+d,.2),(141+x,sy,3.5)])
post+=path([(139.1,sy,3.5),(142.9,sy,3.5)])+path([(140.55,sy,3.5),(140.55,sy+.5,.8),(141.45,sy+.5,.8),(141.45,sy,3.5)])
for a in (3.6,4.1,5.6):
    c=(141+7.3*np.cos(a),82+7.3*np.sin(a));dx,dy=-np.sin(a),np.cos(a);p=lambda l,h:(c[0]+dx*l,c[1]+dy*l,.2+h)
    for l in(-.52,.52): post+=smooth([p(l+.36*np.cos(t),.36+.36*np.sin(t)) for t in np.linspace(0,2*np.pi,7)[:-1]],1)
    post+=path([p(-.52,.36),p(-.12,.36),p(.34,.9),p(-.24,.85),p(-.52,.36)])+path([p(.52,.36),p(.34,1.1)])
net=''.join(smooth([stem(i,s) for s in U]) for i in range(14))+''.join(smooth([stem(i,s) for i in range(0,14,2)],1) for s in np.linspace(.06,1,13))
for sd in(-1,1): net+=''.join(smooth([fin(sd,a,v) for a in U]) for v in np.linspace(0,1,9)[1:-1])+''.join(smooth([fin(sd,a,v) for v in(0,.25,.5,.75,1)]) for a in np.linspace(0,.96,16))
fill=''.join(path([fin(sd,a,0) for a in U]+[fin(sd,a,1) for a in U[::-1]],1) for sd in(-1,1));edge=''.join(smooth([fin(sd,a,v) for a in U]) for sd in(-1,1) for v in(0,1))
s=lambda h:smooth([stem(i,h/21) for i in range(0,14,2)],1)
A('<path class="sail" d="%s"/><path class="sail" d="%s"/><path class="net" d="%s"/><path class="edge" d="%s"/><path class="joint" d="%s"/><path class="post y" d="%s"/>'%(path([stem(7,x) for x in U]+[stem(0,x) for x in U[::-1]],1),fill,net,edge,s(7.5)+s(19.6),post))
def tag(p,dx,dy,t,e):
    x,y=pj([p])[0];X,Y=x+dx,y+dy;w=max(len(t)*18.5,len(e)*6.3)+36;X0=X if dx>0 else X-w
    A('<g class="tag"><path d="M%s %sL%s %s"/><rect x="%s" y="%s" width="%s" height="46" rx="23"/><text class="t" x="%s" y="%s">%s</text><text class="e" x="%s" y="%s">%s</text></g>'%(n(x),n(y),n(X),n(Y),n(X0),n(Y-23),n(w),n(X0+18),n(Y+1),t,n(X0+18),n(Y+16),e))
tag(stem(11,.35),150,10,'關節 A：下彎','Joint A bends');tag(stem(11,.93),170,-20,'關節 B：尾鰭擺動','Joint B tips the flukes');tag((142,75,2),170,44,'踩腳踏車、盪鞦韆發電','People power')
a,b=pj([(141,57.9,0)])[0],pj([fin(-1,.5,1)])[0]
A('<g class="tag"><text class="cap" x="40" y="52">鯨尾，會動、會發光</text><text class="sub" x="40" y="76">高約 34 公尺，寬約 48 公尺。示意，尺寸待確認</text></g>')
css='.land{fill:url(#land)}.walk{fill:#f3e7cf2e}.glass{fill:#9fdbe44d;stroke:#ffffff66}.shell{fill:#7fb2d861}.eave{fill:none;stroke:#fff;stroke-width:3}.rib{fill:none;stroke:#ffffff80}.floor{fill:#e9dfcb40}.in{fill:#04303f66}.sail{fill:#8be9ec30}.net{fill:none;stroke:#b9f6f5d9;stroke-width:1.1}.edge{fill:none;stroke:#fff;stroke-width:3.4;stroke-linecap:round}.joint{fill:none;stroke:#ffd27a;stroke-width:4.5}.post{fill:none;stroke:#ffffffa6;stroke-width:1.6}.y{stroke:#ffd27a}.tag path{fill:none;stroke:#d8fbff8c}.tag rect{fill:#04303fcc;stroke:#d8fbff80}.tag text{font-family:system-ui,"PingFang TC","Noto Sans TC",sans-serif;fill:#f2fdfc}.t{font-size:18px;font-weight:600}.e{font-size:11px;fill:#a9dfe2!important}.cap{font-size:21px;font-weight:600;letter-spacing:.06em}.sub{font-size:13px;fill:#b9dfe3!important}@media(max-width:620px){.tag{display:none}}'
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" role="img" aria-label="鯨尾"><title>鯨尾：立在餐廳後面，兩處關節會動。示意，尺寸待確認</title><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#06283a"/><stop offset=".72" stop-color="#0e5a6c"/><stop offset="1" stop-color="#1b7a86"/></linearGradient><linearGradient id="land" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0c4a58"/><stop offset="1" stop-color="#052b3a"/></linearGradient></defs><style>'+css+'</style><path fill="url(#sky)" d="M0 0H1200V675H0z"/>'+''.join(o)+'</svg>'
open(ROOT+'/tail.svg','w',encoding='utf-8').write(svg);print(len(svg.encode()))
