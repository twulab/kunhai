"""High quality pictures in Cycles. usage: stills.py <name> <samples> <width> <height> [scale]"""
import sys; sys.path.insert(0,'/home/user/work/b')
from studio import *; from assets import *; import bmesh
n,spp,W,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
def sph(az,el,d,aim,lens): a,e=math.radians(az),math.radians(el); return (aim[0]+d*math.cos(e)*math.cos(a),aim[1]+d*math.cos(e)*math.sin(a),aim[2]+d*math.sin(e)),aim,lens
V={'a-closed':('A',0,sph(-118,15,158,(0,0,5.5),50)),'a-open':('A',1,sph(-118,17,236,(0,0,23.5),50)),'a-section':('A',0,sph(-24,12,84,(-17,-.5,5.6),50)),'a-inside':('A',0,((-30.8,4.9,1.7),(18,-3.4,4.7),22)),'a-roof':('A',0,sph(-62,24,26,(-30,-9,12.2),60)),
   's-closed':('S',0,sph(-34,15,54,(-2.6,0,2.6),60)),'s-open':('S',1,sph(-36,15,66,(-2.6,0,8.2),60)),'t-closed':('T',0,sph(-128,8,118,(0,0,17.5),62)),'t-open':('T',1,sph(-128,9,142,(0,0,23.5),62))}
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
    from whole import scene
    sc,M,O0=scene(); v=[float(x) for x in sys.argv[5:12]]; camera(sc,tuple(np.array(v[:3])-O0),tuple(np.array(v[3:6])-O0),v[6],W,H)
else:
    k,T,(eye,aim,lens)=V[n]; E,off,O,zg,idx=get(k); sc=reset(); M=materials(); hdri('/home/user/work/b/studio.exr'); world(sc,'/home/user/work/b/studio.exr',.55); sun(sc); S=set(idx)
    build(sc,[e for i,e in enumerate(E) if i in S],M,lambda e:off(e,T)); ground(sc,zg[1] if T>.5 else zg[0],fade={'A':(60,200),'S':(18,64),'T':(20,98)}[k])
    if n=='a-section': section(-8.3)
    camera(sc,eye,aim,lens,W,H)
    if n=='a-inside': sc.view_settings.exposure=.55
cycles(sc,spp); sc.cycles.adaptive_threshold=.012; sc.render.image_settings.quality=95
if n=='a-inside': sc.view_settings.exposure=.6
render(sc,f'/home/user/work/stills/{n}.jpg')
