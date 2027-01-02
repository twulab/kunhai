import bpy,math,numpy as np,time,os
from mathutils import Vector
import warnings; warnings.filterwarnings('ignore')
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene
class N:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.b=s.t.nodes['Principled BSDF']; s.o=s.t.nodes['Material Output']
    def n(s,k,**v):
        x=s.t.nodes.new('ShaderNode'+k)
        for a,b in v.items(): setattr(x,a,b)
        return x
    def l(s,a,b): s.t.links.new(a,b)
    def set(s,**v):
        for a,b in v.items():
            i=s.b.inputs[a.replace('_',' ')]; i.default_value=(*b,1) if isinstance(b,tuple) and len(b)==3 and i.type=='RGBA' else b
        return s
def bevel(k,r=.012):
    b=k.n('Bevel'); b.samples=4; b.inputs['Radius'].default_value=r; k.l(b.outputs[0],k.b.inputs['Normal']); return b
def arch_glass(name,tint,refl=1.0,edge=0.0):
    k=N(name); f=k.n('Fresnel'); f.inputs[0].default_value=1.52; tr=k.n('BsdfTransparent'); tr.inputs[0].default_value=(*tint,1); g=k.n('BsdfGlossy' if hasattr(bpy.types,'ShaderNodeBsdfGlossy') else 'BsdfAnisotropic'); g.inputs['Roughness'].default_value=.015; g.inputs['Color'].default_value=(1,1,1,1)
    m=k.n('MixShader'); mu=k.n('Math',operation='MULTIPLY'); mu.inputs[1].default_value=refl; k.l(f.outputs[0],mu.inputs[0]); k.l(mu.outputs[0],m.inputs[0]); k.l(tr.outputs[0],m.inputs[1]); k.l(g.outputs[0],m.inputs[2]); k.l(m.outputs[0],k.o.inputs['Surface']); return k.m
def wood(name,a,b,r=.45,sc=1.0):
    k=N(name); tc=k.n('TexCoord'); mp=k.n('Mapping'); mp.inputs['Scale'].default_value=(.9*sc,14*sc,14*sc); k.l(tc.outputs['Object'],mp.inputs[0])
    no=k.n('TexNoise'); no.inputs['Scale'].default_value=2.2; no.inputs['Detail'].default_value=6; no.inputs['Roughness'].default_value=.62; no.inputs['Distortion'].default_value=.6; k.l(mp.outputs[0],no.inputs['Vector'])
    cr=k.n('ValToRGB'); cr.color_ramp.elements[0].position=.32; cr.color_ramp.elements[1].position=.7; cr.color_ramp.elements[0].color=(*a,1); cr.color_ramp.elements[1].color=(*b,1); k.l(no.outputs[0],cr.inputs[0]); k.l(cr.outputs[0],k.b.inputs['Base Color'])
    bu=k.n('Bump'); bu.inputs['Strength'].default_value=.12; bu.inputs['Distance'].default_value=.01; k.l(no.outputs[0],bu.inputs['Height']); bv=k.n('Bevel'); bv.samples=4; bv.inputs['Radius'].default_value=.008; k.l(bv.outputs[0],bu.inputs['Normal']); k.l(bu.outputs[0],k.b.inputs['Normal']); k.set(Roughness=r,Coat_Weight=.12,Coat_Roughness=.3); return k.m
def materials():
    M={}
    def p(n,c,r,m=0,bv=.012,**x): k=N(n).set(Base_Color=c,Roughness=r,Metallic=m,**x); bv and bevel(k,bv); M[n]=k.m; return k
    p('steel',(.80,.795,.77),.34,Coat_Weight=.25,Coat_Roughness=.2); p('frame',(.76,.755,.735),.38); p('cap',(.82,.82,.80),.3,Coat_Weight=.3,Coat_Roughness=.15); p('plate',(.42,.43,.43),.32,.9)
    p('enamel',(.82,.80,.75),.3,Coat_Weight=.5,Coat_Roughness=.1); p('stainless',(.62,.60,.56),.24,1.); p('bronze',(.36,.22,.115),.3,1.); p('dark',(.016,.030,.034),.5); p('porcelain',(.84,.81,.71),.16,0,.003,Coat_Weight=.6)
    p('glaze',(.075,.245,.235),.14,0,.003,Coat_Weight=.8); p('terracotta',(.33,.085,.042),.7); p('stone',(.56,.48,.37),.62)
    for n,c in(('linen',(.052,.115,.125)),('russet',(.36,.088,.042))):
        k=p(n,c,.85,0,.01,Sheen_Weight=.35,Sheen_Roughness=.5)
    k=N('basalt').set(Base_Color=(.018,.034,.037),Roughness=.42); bevel(k,.03); M['basalt']=k.m
    p('granite',(.50,.49,.46),.6,0,.02); p('cream',(.70,.655,.53),.42,0,.015,Coat_Weight=.2); p('bellbronze',(.060,.046,.032),.36,1.,.006); p('iron',(.022,.028,.036),.42,.6,.006); p('copper',(.50,.215,.085),.3,1.,.008); p('tile',(.030,.052,.072),.27,.25,.008,Coat_Weight=.6,Coat_Roughness=.12); p('soil',(.06,.042,.026),.95,0,0); p('gold',(.72,.47,.17),.22,1.,.01); p('fin',(.62,.74,.76),.3,.1,.02,Coat_Weight=.4); p('lacquerwood',(.21,.062,.026),.3,0,.01,Coat_Weight=.5)
    for n,co in(('paint',.3),('lacquer',.7)):
        k=N(n).set(Roughness=.32,Coat_Weight=co,Coat_Roughness=.1); at=k.n('Attribute',attribute_name='tint'); k.l(at.outputs['Color'],k.b.inputs['Base Color']); bevel(k,.006); M[n]=k.m
    M['skin']=arch_glass('skin',(.50,.86,.90),1.15)
    k=N('leaf').set(Roughness=.45,Subsurface_Weight=.0); at=k.n('Attribute',attribute_name='tint'); k.l(at.outputs['Color'],k.b.inputs['Base Color']); tl=k.n('BsdfTranslucent'); k.l(at.outputs['Color'],tl.inputs[0]); mx=k.n('MixShader'); mx.inputs[0].default_value=.3; k.l(k.b.outputs[0],mx.inputs[1]); k.l(tl.outputs[0],mx.inputs[2]); k.l(mx.outputs[0],k.o.inputs['Surface']); M['leaf']=k.m
    M['oak']=wood('oak',(.30,.155,.066),(.50,.30,.145)); M['oakdeep']=wood('oakdeep',(.225,.098,.036),(.42,.205,.083)); M['walnut']=wood('walnut',(.075,.036,.017),(.17,.085,.042))
    p('clay',(.50,.50,.485),.75,0,0); p('grass',(.072,.112,.088),.95,0,0); p('pave',(.40,.345,.265),.8,0,0); p('asphalt',(.045,.048,.052),.85,0,0); p('mark',(.60,.56,.44),.8,0,0); p('curb',(.42,.41,.37),.8,0,0)
    k=N('water').set(Base_Color=(.008,.030,.036),Roughness=.06,Specular_IOR_Level=.6); tc=k.n('NewGeometry'); wv=k.n('TexNoise'); wv.inputs['Scale'].default_value=.55; wv.inputs['Detail'].default_value=3; k.l(tc.outputs['Position'],wv.inputs['Vector']); bu=k.n('Bump'); bu.inputs['Strength'].default_value=.10; bu.inputs['Distance'].default_value=.25; k.l(wv.outputs[0],bu.inputs['Height']); k.l(bu.outputs[0],k.b.inputs['Normal']); M['water']=k.m
    k=N('foliage').set(Roughness=.8); at=k.n('Attribute',attribute_name='tint'); k.l(at.outputs['Color'],k.b.inputs['Base Color']); M['foliage']=k.m
    k=N('light'); em=k.n('Emission'); em.inputs[0].default_value=(1,.62,.31,1); em.inputs[1].default_value=9; k.l(em.outputs[0],k.o.inputs['Surface']); M['light']=k.m
    k=N('led'); em=k.n('Emission'); em.inputs[0].default_value=(.42,.88,1,1); em.inputs[1].default_value=3.2; k.l(em.outputs[0],k.o.inputs['Surface']); M['led']=k.m
    M['glass']=arch_glass('glass',(.90,.955,.95)); M['carrier']=arch_glass('carrier',(.86,.93,.93))
    # floor: honed limestone, 1.2 m joints (illustrative)
    k=N('floor'); g=k.n('NewGeometry'); br=k.n('TexBrick',offset=.5); br.inputs['Scale'].default_value=1; br.inputs['Mortar Size'].default_value=.006; br.inputs['Brick Width'].default_value=1.2; br.inputs['Row Height'].default_value=.6; br.inputs['Color1'].default_value=(.52,.45,.36,1); br.inputs['Color2'].default_value=(.47,.405,.325,1); br.inputs['Mortar'].default_value=(.20,.17,.135,1); k.l(g.outputs['Position'],br.inputs['Vector'])
    no=k.n('TexNoise'); no.inputs['Scale'].default_value=1.6; no.inputs['Detail'].default_value=8; k.l(g.outputs['Position'],no.inputs['Vector']); mx=k.n('Mix',data_type='RGBA',blend_type='SOFT_LIGHT'); mx.inputs[0].default_value=.55; k.l(br.outputs[0],mx.inputs[6]); k.l(no.outputs[1],mx.inputs[7]); k.l(mx.outputs[2],k.b.inputs['Base Color']); k.set(Roughness=.33); M['floor']=k.m
    # PV: dark cells with fine white lines, partly see-through
    k=N('pv'); uv=k.n('UVMap'); uv.uv_map='UV'; sp=k.n('SeparateXYZ'); k.l(uv.outputs[0],sp.inputs[0])
    def line(src,f,w):
        a=k.n('Math',operation='MULTIPLY'); a.inputs[1].default_value=f; k.l(src,a.inputs[0]); b=k.n('Math',operation='PINGPONG'); b.inputs[1].default_value=.5; k.l(a.outputs[0],b.inputs[0]); c=k.n('Math',operation='LESS_THAN'); c.inputs[1].default_value=w; k.l(b.outputs[0],c.inputs[0]); return c.outputs[0]
    L=[line(sp.outputs[0],5,.018),line(sp.outputs[1],4,.016)]; fine=line(sp.outputs[0],30,.045)
    mx1=k.n('Math',operation='MAXIMUM'); k.l(L[0],mx1.inputs[0]); k.l(L[1],mx1.inputs[1]); mf=k.n('Math',operation='MULTIPLY'); mf.inputs[1].default_value=.45; k.l(fine,mf.inputs[0]); mx2=k.n('Math',operation='MAXIMUM'); k.l(mx1.outputs[0],mx2.inputs[0]); k.l(mf.outputs[0],mx2.inputs[1])
    cm=k.n('Mix',data_type='RGBA'); cm.inputs[6].default_value=(.010,.026,.062,1); cm.inputs[7].default_value=(.50,.55,.58,1); k.l(mx2.outputs[0],cm.inputs[0]); k.l(cm.outputs[2],k.b.inputs['Base Color']); k.set(Roughness=.28,Coat_Weight=1.,Coat_Roughness=.02,Metallic=.15)
    tr=k.n('BsdfTransparent'); tr.inputs[0].default_value=(.62,.78,.86,1); ms=k.n('MixShader'); ms.inputs[0].default_value=.30; k.l(k.b.outputs[0],ms.inputs[1]); k.l(tr.outputs[0],ms.inputs[2]); k.l(ms.outputs[0],k.o.inputs['Surface']); M['pv']=k.m
    return M
def hdri(path,w=1024):
    """Studio light as a picture, also used by the page: a wide soft overhead panel, a long side strip, a dim blue horizon."""
    if os.path.exists(path): return   # several renders can run at once
    h=w//2; v,u=np.mgrid[0:h,0:w]; el=(.5-(v+.5)/h)*np.pi; az=((u+.5)/w)*2*np.pi; d=np.stack([np.cos(el)*np.cos(az),np.cos(el)*np.sin(az),np.sin(el)],-1)
    up=np.clip(d[...,2],-1,1)[...,None]; base=np.array([.16,.20,.235])*(.55+.45*np.clip(up,0,1))+np.array([.05,.055,.06])*np.clip(-up,0,1)
    def soft(c,a,b,col,roll=0):
        c=np.array(c,float); c/=np.linalg.norm(c); x=np.cross([0,0,1],c); x/=np.linalg.norm(x); y=np.cross(c,x); z=d@c; px=(d@x)/np.maximum(z,1e-3); py=(d@y)/np.maximum(z,1e-3)
        s=lambda t,e:1/(1+np.exp((abs(t)-e)*26)); return (s(px,a)*s(py,b)*(z>0))[...,None]*np.array(col)
    img=base+soft((-.35,-.55,.9),.62,.42,(4.6,4.5,4.3))+soft((-.2,1,.42),1.1,.16,(1.9,2.15,2.4))+soft((1,-.1,.35),.5,.20,(1.5,1.7,2.0))+soft((-1,-.25,.25),.35,.3,(1.5,1.35,1.15))
    rgba=np.ones((h,w,4),np.float32); rgba[...,:3]=img; im=bpy.data.images.new('studio',w,h,float_buffer=True); im.pixels.foreach_set(rgba[::-1].ravel()); im.filepath_raw=path; im.file_format='OPEN_EXR'; im.save(); return img
def world(sc,path,strength=1.,bg=((.0105,.0150,.0185),(.030,.042,.050))):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; t=w.node_tree; B=t.nodes['Background']; e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(path); t.links.new(e.outputs[0],B.inputs[0]); B.inputs[1].default_value=strength
    # what the camera sees: a quiet vertical gradient
    lp=t.nodes.new('ShaderNodeLightPath'); mx=t.nodes.new('ShaderNodeMixShader'); b2=t.nodes.new('ShaderNodeBackground'); cr=t.nodes.new('ShaderNodeValToRGB'); tc=t.nodes.new('ShaderNodeTexCoord'); sp=t.nodes.new('ShaderNodeSeparateXYZ')
    t.links.new(tc.outputs['Window'],sp.inputs[0]); t.links.new(sp.outputs[1],cr.inputs[0]); cr.color_ramp.elements[0].color=(*bg[0],1); cr.color_ramp.elements[1].color=(*bg[1],1); t.links.new(cr.outputs[0],b2.inputs[0]); t.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); t.links.new(B.outputs[0],mx.inputs[1]); t.links.new(b2.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],t.nodes['World Output'].inputs[0])
def sun(sc,el=46,az=238,power=2.6,ang=3.0,col=(1,.955,.89)):
    l=bpy.data.lights.new('sun','SUN'); l.energy=power; l.angle=math.radians(ang); l.color=col; o=bpy.data.objects.new('sun',l); sc.collection.objects.link(o)
    a,e=math.radians(az),math.radians(el); d=Vector((math.cos(e)*math.cos(a),math.cos(e)*math.sin(a),math.sin(e))); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); return o
def mesh(sc,name,V,T,mat,uv=None,tint=None,angle=35):
    me=bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype(np.float32).ravel()); me.loops.add(len(T)*3); me.loops.foreach_set('vertex_index',T.astype(np.int32).ravel()); me.polygons.add(len(T)); me.polygons.foreach_set('loop_start',np.arange(0,len(T)*3,3,dtype=np.int32)); me.update(calc_edges=True); me.materials.append(mat)
    me.polygons.foreach_set('use_smooth',np.ones(len(T),bool)); me.set_sharp_from_angle(angle=math.radians(angle))
    if uv is not None: me.uv_layers.new(name='UV').data.foreach_set('uv',uv[T.ravel()].astype(np.float32).ravel())
    if tint is not None: a=me.color_attributes.new('tint','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[tint,np.ones(len(tint))].astype(np.float32).ravel())
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); return o
LIN=lambda c:(np.array(c)/255.)**2.2
tint=lambda e:LIN(e['col']) if 'col' in e else np.array(e['rgb'],float)
def build(sc,E,M,off,keep=lambda e:True):
    """One object for each material, all elements moved by off(e)."""
    G={}
    for e in E:
        if keep(e): G.setdefault(e['mat'],[]).append(e)
    for m,es in G.items():
        Vs=[];Ts=[];n=0;uv=[];tn=[]
        for e in es:
            o=off(e); Vs.append(e['V']+o); Ts.append(e['T']+n); n+=len(e['V'])
            if m=='pv': uv.append(e['uv'])
            if m in('leaf','paint','lacquer','foliage'): tn.append(np.tile(tint(e),(len(e['V']),1)))
        mesh(sc,m,np.concatenate(Vs),np.concatenate(Ts),M[m],np.concatenate(uv) if uv else None,np.concatenate(tn) if tn else None,180 if m=='foliage' else 35)
def ground(sc,z,col=(.020,.027,.031),r=.38,size=6000,fade=None):
    """Dark honed floor. With fade=(r0,r1) the camera sees it melt into the backdrop, so there is no horizon line."""
    k=N('ground').set(Base_Color=col,Roughness=r,Specular_IOR_Level=.28); bpy.ops.mesh.primitive_plane_add(size=size,location=(0,0,z)); o=bpy.context.object; o.data.materials.append(k.m)
    if fade:
        g=k.n('NewGeometry'); ln=k.n('VectorMath',operation='LENGTH'); k.l(g.outputs['Position'],ln.inputs[0]); mr=k.n('MapRange',interpolation_type='SMOOTHERSTEP'); mr.inputs[1].default_value,mr.inputs[2].default_value=fade; k.l(ln.outputs['Value'],mr.inputs[0]); lp=k.n('LightPath'); mu=k.n('Math',operation='MULTIPLY'); k.l(mr.outputs[0],mu.inputs[0]); k.l(lp.outputs['Is Camera Ray'],mu.inputs[1]); tr=k.n('BsdfTransparent'); mx=k.n('MixShader'); k.l(mu.outputs[0],mx.inputs[0]); k.l(k.b.outputs[0],mx.inputs[1]); k.l(tr.outputs[0],mx.inputs[2]); k.l(mx.outputs[0],k.o.inputs['Surface'])
    return o
def camera(sc,eye,aim,lens,w,h,shift=(0,0)):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; o.location=eye; o.rotation_euler=(Vector(aim)-Vector(eye)).to_track_quat('-Z','Y').to_euler(); c.lens=lens; c.sensor_fit='HORIZONTAL'; c.shift_x,c.shift_y=shift; c.clip_end=5000; sc.render.resolution_x,sc.render.resolution_y=w,h; return o
def cycles(sc,spp,bounces=10):
    sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=bounces; c.transparent_max_bounces=40; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=6
    sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=92
def render(sc,path): sc.render.filepath=path; t=time.time(); bpy.ops.render.render(write_still=True); print(os.path.basename(path),round(time.time()-t,1),'s',flush=True)
