"""High quality pictures in Cycles. usage: stills.py <name> <samples> <width> <height> [scale]"""
import sys; sys.path.insert(0,'/home/user/work/b')
from studio import *; from assets import *; import bmesh
n,spp,W,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
def sph(az,el,d,aim,lens): a,e=math.radians(az),math.radians(el); return (aim[0]+d*math.cos(e)*math.cos(a),aim[1]+d*math.cos(e)*math.sin(a),aim[2]+d*math.sin(e)),aim,lens
def fit(P,az,el,lens,mx=.085,mt=.10,mb=.10):
    """the camera on this side that shows every point with the same free edge around"""
    a,e=math.radians(az),math.radians(el); f=-np.array([math.cos(e)*math.cos(a),math.cos(e)*math.sin(a),math.sin(e)]); r=np.cross(f,[0,0,1]); r/=np.linalg.norm(r); u=np.cross(r,f); tx=18/lens; ty=tx*H/W
    X,Y,Z=P@r,P@u,P@f; cx,cy=(X.max()+X.min())/2,(Y.max()+Y.min())/2; d=None
    for _ in range(60):
        need=max((np.abs(X-cx)/(tx*(1-2*mx))-Z).max(),((np.abs(Y-cy))/(ty*(1-mt-mb))-Z).max()); d=need if d is None else d+(need-d)*.6
        sx=(X-cx)/(Z+d); sy=(Y-cy)/(Z+d); m=(sx.max()+sx.min())/2; n=(sy.max()+sy.min())/2-(mb-mt)*ty; cx+=m*(Z.mean()+d)*.7; cy+=n*(Z.mean()+d)*.7
    eye=r*cx+u*cy-f*d; return tuple(eye),tuple(eye+f*d),lens
def pts(E,S,off,T,add=0): return np.concatenate([np.asarray(e['V'],float)[::max(1,len(e['V'])//400)]+off(e,T)+add for i,e in enumerate(E) if i in S])
V={'a-closed':('A',0,sph(-118,15,158,(0,0,5.5),50)),'a-open':('A',1,sph(-118,17,236,(0,0,23.5),50)),'a-section':('A',0,sph(-24,12,84,(-17,-.5,5.6),50)),'a-inside':('A',0,((-30.8,4.9,1.7),(18,-3.4,4.7),22)),'a-roof':('A',0,sph(-62,24,26,(-30,-9,12.2),60)),
   's-closed':('S',0,sph(-34,15,54,(-2.6,0,2.6),60)),'s-open':('S',1,sph(-36,15,66,(-2.6,0,8.2),60)),'t-closed':('T',0,sph(-50,5,74,(0,0,10),50)),'t-open':('T',1,sph(-50,8,130,(1,1,21.5),50))}
def red():
    k=N('cutred').set(Base_Color=(.52,.012,.016),Roughness=.6); return k.m
def section(x):
    """everything east of x away; the cut faces of solid parts red"""
    m=red()
    for o in list(bpy.data.objects):
        if o.type!='MESH' or o.name.startswith('Plane'): continue
        me=o.data; nm=me.materials[0].name if me.materials else ''; bm=bmesh.new(); bm.from_mesh(me); r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(x,0,0),plane_no=(1,0,0),clear_outer=True)
        if nm.split('.')[0] in('steel','frame','cap','plate','basalt','floor','enamel','oakdeep','cream','fin'):
            ed=[g for g in r['geom_cut'] if isinstance(g,bmesh.types.BMEdge)]
            if ed:
                me.materials.append(m); f=bmesh.ops.triangle_fill(bm,use_beauty=True,use_dissolve=False,edges=ed,normal=(1,0,0))
                for q in f['geom']:
                    if isinstance(q,bmesh.types.BMFace): q.material_index=len(me.materials)-1; q.smooth=False
        bm.to_mesh(me); bm.free()
if n=='whale' or n.startswith('whale'):
    import os; os.environ['SEAMS']='1'
    from whole import scene
    sc,M,O0=scene(); P=[]
    for k in 'GAST':                                                     # the whale: lake, both torii and shrine, restaurant, tail
        E,off,O,zg,idx=get(k); P.append(pts(E,{i for i in idx if k!='G' or E[i]['item'] in('S.lake','Z.B')},off,0,O-O0))
    camera(sc,*fit(np.concatenate(P),-41,24,50,.045,.27,.05),W,H)
else:
    k,T,(eye,aim,lens)=V[n]; E,off,O,zg,idx=get(k); sc=reset(); M=materials(); hdri('/home/user/work/b/studio.exr'); world(sc,'/home/user/work/b/studio.exr',.55); sun(sc); S=set(idx)
    build(sc,[e for i,e in enumerate(E) if i in S],M,lambda e:off(e,T)); ground(sc,zg[1] if T>.5 else zg[0],fade={'A':(60,200),'S':(18,64),'T':(20,98)}[k])
    if n=='a-section': section(-8.3)
    F={'a-closed':(-118,15,50),'a-open':(-118,17,50),'s-closed':(-34,15,60),'s-open':(-36,15,60),'t-closed':(-50,7,50),'t-open':(-50,9,50)}.get(n)
    if F: eye,aim,lens=fit(pts(E,S,off,T),*F,**({'mt':.06,'mb':.075} if T else {'mt':.13,'mb':.15}))
    camera(sc,eye,aim,lens,W,H)
    if n=='a-inside': sc.view_settings.exposure=.55
cycles(sc,spp); sc.cycles.adaptive_threshold=.012; sc.render.image_settings.quality=95
if n=='a-inside': sc.view_settings.exposure=.6
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_depth='8'; sc.render.dither_intensity=1.5; render(sc,f'/home/user/work/stills/{n}.png')
