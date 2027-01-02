# python3 tools/whale-svg.py : draws whale.svg, the one picture of the layout, from the coordinates of the park's model. Needs numpy and shapely.
import json,base64,gzip,glob,os,numpy as np
from shapely.geometry import Polygon,MultiPoint
from shapely.ops import unary_union
dt=np.dtype([('p','<f4',3),('c','u1',4)]); ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); gs=json.loads(gzip.open(glob.glob(ROOT+'/park/mesh-*.bin')[0]).read()); gs=gs if isinstance(gs,list) else gs['groups']; V=lambda g:np.frombuffer(base64.b64decode(g['data']),dt)
eye=np.array([-131.,-282.,214.]);aim=np.array([30.,41.,3.]);f=aim-eye;f/=np.linalg.norm(f);r=np.cross(f,[0,0,1]);r/=np.linalg.norm(r);u=np.cross(r,f);k=.5*1200/np.tan(np.radians(36)/2)
def pj(p): d=np.atleast_2d(np.array(p,float))-eye; z=d@f; return np.c_[600+d@r/z*k,345-d@u/z*k]
n=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def path(P,close=False,d=None): q=pj(P); m=n if d is None else (lambda v:'%.0f'%v); return 'M'+'L'.join(m(x)+' '+m(y) for x,y in q)+('Z' if close else '')
def smooth(P,close=True):
    q=pj(P);m=len(q);o='M'+n(q[0][0])+' '+n(q[0][1])
    for i in range(m if close else m-1):
        a,b,c,d=(q[(i-1)%m],q[i],q[(i+1)%m],q[(i+2)%m]) if close else (q[max(0,i-1)],q[i],q[i+1],q[min(m-1,i+2)]); c1=b+(c-a)/6;c2=c-(d-b)/6; o+='C'+' '.join(n(t) for t in (*c1,*c2,*c))
    return o+('Z' if close else '')
def outline(g,tol,zmax=9):
    t=V(g)['p'].reshape(-1,3,3); P=[Polygon(x[:,:2]) for x in t if abs((x[1,0]-x[0,0])*(x[2,1]-x[0,1])-(x[1,1]-x[0,1])*(x[2,0]-x[0,0]))>.02 and x[:,2].max()<zmax]; U=unary_union([p.buffer(.05) for p in P]); G=[U] if U.geom_type=='Polygon' else sorted(U.geoms,key=lambda a:-a.area); return [np.array(x.simplify(tol).exterior.coords)[:-1] for x in G]
o=[];A=o.append
pond=outline(gs[2],1.2)[0]; print('pond',len(pond))
z=lambda P,h=0:np.c_[P,np.full(len(P),h)]
# whale on the ground, in metres
body=[(-90,40),(-84,6),(-62,-22),(-34,-18),(-14,0),(-2,-34),(14,-46),(18,-20),(20,24),(34,52),(62,61),(98,64),(122,69),(136,75),(136,91),(122,98),(96,104),(60,106),(28,104),(2,104),(-30,100),(-62,86),(-82,64)]
A('<path class="body" d="%s"/>'%smooth(z(np.array(body,float))))
road=[(-130,136),(-60,126),(0,117),(60,107),(120,97),(190,86)]; A('<path class="road" d="%s"/>'%path(z(np.array(road,float)+[0,16])))
hull=lambda zone,kinds=('wall','steel'):[MultiPoint(np.concatenate([V(g)['p'][:,:2] for g in gs if g.get('zone')==zone and g['kind'] in kinds and not g.get('instances')])[::7]).convex_hull.simplify(1).exterior.coords]
d=''.join(path(z(np.array(h[0])[:-1],0),True,0) for h in (hull('B'),hull('C'),hull('D'),hull('J'),hull('E'),hull('H'),hull('I'))); A('<path class="other" d="%s"/>'%d)
g=outline(gs[1],1.1); print('paths',len(g),[len(x) for x in g][:9]); A('<path class="walk" d="%s"/>'%''.join(path(z(x),True,0) for x in g if len(x)>3 and Polygon(x).area>18))
A('<g id="w1"><path class="lake" d="%s"/></g>'%smooth(z(pond)))
T0=np.concatenate([np.frombuffer(base64.b64decode(gs[i]['instances']),'<f4').reshape(-1,5) for i in range(66,72)]); near=[t for t in T0 if -150<t[0]<185 and -75<t[1]<135]; print('trees',len(T0),len(near))
S=''; import random; random.seed(2)
for t in near:
    q=pj((t[0],t[1],2.5))[0]
    if 0<q[0]<1200 and 0<q[1]<675: S+='M%d %dh0'%(q[0],q[1])
A('<path class="trees" d="%s"/>'%S)
# torii
def gate(x,y=72.1): 
    l=[[(x,y-2.3,0),(x,y-2.15,5.1)],[(x,y+2.3,0),(x,y+2.15,5.1)],[(x,y-3.4,4.3),(x,y+3.4,4.3)]]; t=[(x,y-4.1,6.2),(x,y-2,5.75),(x,y+2,5.75),(x,y+4.1,6.2)]
    return '<path class="gate" d="%s"/><path class="gate top" d="%s"/>'%(''.join(path(a) for a in l),smooth(t,False))
A('<g id="w2">%s</g>'%gate(-5.45))
sh=lambda x0,x1,y0,y1,h0,h1,ov:('<path class="wood" d="%s"/>'%(path([(x0,y0,h0),(x0,y1,h0),(x0,y1,h1),(x0,y0,h1)],1)+path([(x0,y0,h0),(x1,y0,h0),(x1,y0,h1),(x0,y0,h1)],1)))+('<path class="tile" d="%s"/>'%(path([(x0-ov,y0-ov,h1),(x1+ov,y0-ov,h1),(x1+ov*.4,(y0+y1)/2,h1+(y1-y0)*.55),(x0-ov*.4,(y0+y1)/2,h1+(y1-y0)*.55)],1)+path([(x0-ov,y0-ov,h1),(x0-ov,y1+ov,h1),(x0-ov*.4,(y0+y1)/2,h1+(y1-y0)*.55)],1)))
A('<g id="w3">%s</g>'%sh(10.5,16,69,76.4,.6,4.4,1)); A('<g id="w5">%s</g>'%sh(17,19.4,76.2,78.4,0,2.3,.7)); A('<g id="w4">%s</g>'%gate(25.5))
# restaurant: slab, glass, shell
base=outline(gs[11],.5,1.2)[0]; 
prof=lambda t:(84+16*t,16.0-6.5*abs(t)**2.15+1)
T=np.linspace(-1,1,13); xs=np.linspace(33.8,127.9,13)
shell=[(33.8,*prof(t)) for t in T]+[(127.9,*prof(t)) for t in T[::-1]]
R='<path class="slab" d="%s"/>'%path(z(base,1),True)
R+='<path class="glass" d="%s"/>'%path([(40.5,72.4,1),(114,72.4,1),(114,72.4,13),(40.5,72.4,13)],True)
R+='<path class="shell" d="%s"/>'%path(shell,True)
R+='<path class="rib" d="%s"/>'%(''.join(smooth([(x,*prof(t)) for t in T[::2]],False) for x in xs)+''.join(path([(33.8,*prof(t)),(127.9,*prof(t))]) for t in T[::2]))
A('<g id="w6">%s</g>'%R)
# tail: the lines of whale.js itself
import subprocess; lines=lambda level:json.loads(subprocess.check_output(['node',os.path.join(ROOT,'tools/tail-lines.js'),str(level)])); TL=lines(0)
sail=path(TL['front']+TL['rear'][::-1],True)+''.join(path(TL['sides'][0]+TL['sides'][1][::-1],True) for _ in (0,))
A('<g id="w7"><path class="floor" d="%s"/><path class="plant" d="%s"/><path class="sail" d="%s"/><path class="net" d="%s"/><path class="edge" d="%s"/><path class="seat" d="%s"/></g>'%(path(TL['plaza'],True),path(TL['ring'],True),sail,''.join(path(l) for l in TL['net']+TL['rings']),smooth(TL['front'],False)+smooth(TL['rear'],False)+smooth(TL['base'],False),''.join('M%s %sh0'%tuple(n(v) for v in pj(b[:3])[0]) for b in TL['bikes']+[TL['swing']+[0]])))
# way of the visit: first torii to the lake
A('<path class="way" d="%s"/>'%smooth([(31,72.1,0),(21,72.1,0),(18.6,68,0),(14,66.2,0),(7,68,0),(3,72.1,0),(-14,72,0)],False))
# a closer look at the small places between the lake and the restaurant, seen from the restaurant's side: the wash basin stands by itself, on the right of the way
CX,CY,CR=1030,498,132; near0=pj
def lens(eye,aim,k2,dx=0,dy=0,c=None):
    CX,CY=c or (1030,498)
    e=np.array(eye,float);f2=np.array(aim,float)-e;f2/=np.linalg.norm(f2);r2=np.cross(f2,[0,0,1]);r2/=np.linalg.norm(r2);u2=np.cross(r2,f2)
    return lambda p:(lambda d:np.c_[CX+dx+d@r2/(d@f2)*k2,CY+dy-d@u2/(d@f2)*k2])(np.atleast_2d(np.array(p,float))-e)
pj=lens((29,34,19),(10.6,73.2,2.6),308,0,18)
box=lambda x0,x1,y0,y1,h0,h1,ov,rise=.55:('<path class="wood" d="%s"/>'%(path([(x1,y0,h0),(x1,y1,h0),(x1,y1,h1),(x1,y0,h1)],1)+path([(x0,y0,h0),(x1,y0,h0),(x1,y0,h1),(x0,y0,h1)],1)))+('<path class="tile" d="%s"/>'%(path([(x0-ov,y0-ov,h1),(x1+ov,y0-ov,h1),(x1+ov*.4,(y0+y1)/2,h1+(y1-y0)*rise),(x0-ov*.4,(y0+y1)/2,h1+(y1-y0)*rise)],1)+path([(x1+ov,y0-ov,h1),(x1+ov,y1+ov,h1),(x1+ov*.4,(y0+y1)/2,h1+(y1-y0)*rise)],1)))
basin='<path class="gate thin" d="%s"/>'%''.join(path([(x,y,0),(x,y,2.5)]) for x in(17,19.4) for y in(78.6,76.2))+'<path class="slab" d="%s"/>'%(path([(17.4,76.7,.8),(19,76.7,.8),(19,78.1,.8),(17.4,78.1,.8)],1)+path([(17.4,76.7,0),(19,76.7,0),(19,76.7,.8),(17.4,76.7,.8)],1)+path([(19,76.7,0),(19,78.1,0),(19,78.1,.8),(19,76.7,.8)],1))+'<path class="lake" d="%s"/>'%path([(17.6,76.9,.82),(18.8,76.9,.82),(18.8,77.9,.82),(17.6,77.9,.82)],1)+'<path class="tile b" d="%s"/>'%(path([(16.4,75.6,2.5),(20,75.6,2.5),(19.7,77.4,3.9),(16.7,77.4,3.9)],1)+path([(20,75.6,2.5),(20,79.2,2.5),(19.7,77.4,3.9)],1))
shore=[(-60,20),(-22,46),(-6,60),(3,66),(5.5,71),(5,78),(-4,84),(-30,90),(-80,110)]
def num(i,p,dx,dy):
    x,y=pj(p)[0]; return '<path d="M%s %sL%s %s"/><circle cx="%s" cy="%s" r="12"/><text class="no" font-size="14" x="%s" y="%s">%d</text>'%(n(x),n(y),n(x+dx),n(y+dy),n(x+dx),n(y+dy),n(x+dx),n(y+dy+5),i)
I='<path class="ground" d="M%d %dh%dv%dh-%dZ"/>'%(CX-CR,CY-CR,2*CR,2*CR,2*CR)+'<path class="lake" d="%s"/>'%smooth(z(np.array(shore,float)))+'<path class="walk" d="%s"/>'%path([(4,70.6,0),(46,70.6,0),(46,73.6,0),(4,73.6,0)],1)+gate(-5.45)+box(10.5,16,69.6,75.8,.6,4.2,1)+'<path class="way" d="%s"/>'%smooth([(33,72.1,0),(23,72.1,0),(20.8,74.6,0)],False)+basin+gate(25.5)
I+='<g class="tag in">'+num(2,(-5.45,72,6),4,-32)+num(3,(13,72.5,7.4),-4,-30)+num(5,(18.3,77.4,3.9),8,-42)+num(4,(25.5,72,6),6,-32)+'</g>'
pj=near0; c=pj((12,73.5,2))[0]
A('<defs><clipPath id="in"><circle cx="%d" cy="%d" r="%d"/></clipPath></defs><path class="ray" d="M%s %sL%d %d"/><circle class="ring" cx="%s" cy="%s" r="62"/><g clip-path="url(#in)">%s</g><circle class="ring" cx="%d" cy="%d" r="%d"/>'%(CX,CY,CR,n(c[0]+60),n(c[1]+16),CX-CR+6,CY-38,n(c[0]),n(c[1]),I,CX,CY,CR))
# and the tail from the side of the bicycles, where its shape can be seen
TX,TY,TR=1072,166,122; pj=lens((162,53,3.2),(137.4,77.2,10.2),196,0,0,(TX,TY)); x0=127.9; TL=lines(1)
east='<path class="shell" d="%s"/><path class="rib" d="%s"/>'%(path([(x0,*prof(t)) for t in T]+[(100,*prof(t)) for t in T[::-1]],True),''.join(smooth([(x,*prof(t)) for t in T[::2]],False) for x in(100,107,114,121,127.9))+''.join(path([(100,*prof(t)),(x0,*prof(t))]) for t in T[::2])+''.join(path([(114,y,1),(114,y,13)]) for y in(72.4,78,84,90,96)))
at=lambda b,l,h:(b[0]+l*np.cos(np.radians(b[2])),b[1]+l*np.sin(np.radians(b[2])),h)
people=''.join(path([at(b,.9,.4),at(b,-.4,.7),at(b,-.8,1.3)]) for b in TL['bikes']); heads=''.join('M%s %sh0'%tuple(n(v) for v in pj(at(b,-.85,1.7))[0]) for b in TL['bikes'])
J='<path class="ground" d="M%d %sh%dv%dh-%dZ"/>'%(TX-TR,n(pj((60,160,0))[0][1]),2*TR,2*TR,2*TR)+'<path class="floor" d="%s"/>'%path(TL['plaza'],True)+'<path class="plant" d="%s"/>'%path(TL['ring'],True)+east+'<path class="sail" d="%s"/><path class="net" d="%s"/><path class="edge" d="%s"/><path class="seat" d="%s"/><path class="seat b" d="%s"/>'%(path(TL['front']+TL['rear'][::-1],True),''.join(path(l) for l in TL['net']+TL['rings']),smooth(TL['front'],False)+smooth(TL['rear'],False),people,heads)
pj=near0; c=pj((136,78,9))[0]
A('<defs><clipPath id="in2"><circle cx="%d" cy="%d" r="%d"/></clipPath></defs><path class="ray" d="M%s %sL%d %d"/><circle class="ring" cx="%s" cy="%s" r="46"/><g clip-path="url(#in2)"><path class="sky" d="M%d %dh%dv%dh-%dZ"/>%s</g><circle class="ring" cx="%d" cy="%d" r="%d"/>'%(TX,TY,TR,n(c[0]+44),n(c[1]-10),TX-TR+2,TY+14,n(c[0]),n(c[1]),TX-TR,TY-TR,2*TR,2*TR,2*TR,J,TX,TY,TR))
L=[(1,(-40,30,0),'湖・鯨頭','Lake',(0,0)),(2,(-5.4,74,6.5),'第二座鳥居','Second torii',(-96,-84)),(3,(13,73,7.5),'神社','Shrine',(-62,-142)),(4,(25.5,70,1),'第一座鳥居','First torii',(40,92)),(5,(18.2,77.3,3.4),'洗手台','Wash basin',(20,-196)),(6,(82,84,17),'親子餐廳','Restaurant',(-52,-74)),(7,(138,79,TL['high']-3),'鯨尾','Kinetic tail',(-92,-76))]
ID='lake gate2 shrine gate1 wash rest tail'.split()
for i,p,a,b,(dx,dy) in L:
    x,y=pj(p)[0]; X,Y=x+dx,y+dy; w=max(len(a)*18.6,len(b)*7.3)+62
    A('<g class="tag" data-i="%s" style="--d:%spx">%s<rect x="%s" y="%s" width="%s" height="48" rx="24"/><circle cx="%s" cy="%s" r="13"/><text class="no" font-size="14" x="%s" y="%s">%d</text><text class="t" font-size="18" x="%s" y="%s">%s</text><text class="e" font-size="13" x="%s" y="%s">%s</text></g>'%(ID[i-1],n(w/2-22),'<path d="M%s %sL%s %s"/>'%(n(x),n(y),n(X),n(Y)) if dx or dy else '',n(X-w/2),n(Y-24),n(w),n(X-w/2+22),n(Y),n(X-w/2+22),n(Y+5),i,n(X-w/2+42),n(Y),a,n(X-w/2+42),n(Y+16),b))
css='.bg{fill:url(#sea)}.body{fill:#bff3f21a;stroke:#c9fbff80;stroke-width:1.6;stroke-dasharray:2 7;stroke-linecap:round}.road{fill:none;stroke:#cfe3e62e;stroke-width:11}.walk{fill:#f3e7cf3d}.trees{fill:none;stroke:#5fb99a66;stroke-width:7;stroke-linecap:round}.cap{font-size:21px;font-weight:600;letter-spacing:.06em}.sub{font-size:13px;fill:#b9dfe3!important}@media(max-width:620px){.tag rect,.tag .t,.tag .e,.far{display:none}.tag circle{r:27px;transform:translateX(var(--d))}.tag .no{font-size:30px;transform:translate(var(--d),6px)}.cap{font-size:38px}.sub{font-size:25px;transform:translateY(12px)}.in circle{r:20px}.in .no{font-size:23px;transform:translateY(3px)}}.other{fill:#d9f6f214;stroke:#d9f6f229}.lake{fill:url(#lake);stroke:#a6eef0;stroke-width:1.5}.gate{fill:none;stroke:#f4f1e6;stroke-width:3.2;stroke-linecap:round}.top{stroke:#ff8f6b;stroke-width:4.6}.wood{fill:#c98a55;stroke:#5a3118;stroke-width:.7}.tile{fill:#8a5bb0;stroke:#f3e6ff99;stroke-width:.8}#w5 .tile,.tile.b{fill:#4a6f84}.thin{stroke-width:2.2}.ground{fill:#123f47}.ring{fill:none;stroke:#d8fbffb3;stroke-width:1.6}.ray{stroke:#d8fbff66;stroke-width:1.4}.slab{fill:#efe7d6}.glass{fill:#9fdbe466;stroke:#ffffff80}.shell{fill:#7fb2d8b3;stroke:#fff;stroke-width:2.4;stroke-linejoin:round}.rib{fill:none;stroke:#ffffffa6;stroke-width:1}.floor{fill:#e9dfcb55}.sail{fill:#8be9ec24}.plant{fill:#5fb99a66}.seat{fill:none;stroke:#ffc98a;stroke-width:4;stroke-linecap:round}.b{stroke-width:6}.sky{fill:#0c5266}.net{fill:none;stroke:#b9f6f5cc;stroke-width:.9}.edge{fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round}.way{fill:none;stroke:#ffc98a;stroke-width:2.6;stroke-dasharray:1 7;stroke-linecap:round;marker-end:url(#go)}.tag path{fill:none;stroke:#d8fbff8c}.tag rect{fill:#04303fcc;stroke:#d8fbff80}.tag circle{fill:#eafcfb}.tag text{font-family:system-ui,"PingFang TC","Noto Sans TC",sans-serif;fill:#f2fdfc}.t{font-weight:600}.e{fill:#a9dfe2!important}.no{font-weight:700;fill:#04303f!important;text-anchor:middle}'
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" role="img" aria-label="鯤海園區的鯨魚構圖"><title>鯤海園區的鯨魚構圖：湖是鯨頭，鳥居、神社和餐廳是鯨身，最遠處是鯨尾。示意，不是比例圖</title><defs><linearGradient id="sea" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#0b4f60"/><stop offset=".55" stop-color="#07384a"/><stop offset="1" stop-color="#052636"/></linearGradient><linearGradient id="lake" x1="0" y1="1" x2=".6" y2="0"><stop stop-color="#0f6f93"/><stop offset="1" stop-color="#4fc4d2"/></linearGradient><marker id="go" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M1 1 6 4 1 7" fill="none" stroke="#ffc98a" stroke-width="1.6"/></marker></defs><style>'+css+'</style><rect class="bg" width="1200" height="675"/>'+''.join(o)+'<g class="tag"><text class="cap" x="40" y="52">整座園區是一隻鯨魚</text><text class="sub" x="40" y="76"><tspan class="far">湖是鯨頭，往東到鯨尾。</tspan>示意圖，不是比例圖</text></g></svg>'
open(ROOT+'/whale.svg','w',encoding='utf-8').write(svg); print(len(svg.encode()))
