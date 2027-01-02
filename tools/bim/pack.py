"""Elements -> web batches with baked light. usage: pack.py <asset> <samples>"""
import sys,json,gzip,struct,importlib; sys.path.insert(0,'/home/user/work/b')
import numpy as np
from studio import *
LONG={'grass':3.,'pave':2.2,'asphalt':4.,'curb':4.,'mark':9.,'water':9.,'clay':2.5,'foliage':9.,'floor':999,'basalt':999,'oak':.9,'oakdeep':.9,'dark':1.0,'walnut':1.0,'enamel':1.5,'stone':1.5,'steel':3.0,'cap':4.0,'frame':3.0,'plate':9,'granite':1.2,'cream':1.2,'lacquer':.5,'lacquerwood':1.0,'tile':.8,'fin':1.5,'gold':2,'soil':1.}
def refine(V,T,L,uv=None):
    for _ in range(9):
        e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1); u,inv=np.unique(e,axis=0,return_inverse=True); inv=inv.ravel(); ln=np.linalg.norm(V[u[:,0]]-V[u[:,1]],axis=1); mk=ln>L
        if not mk.any(): break
        mid=np.full(len(u),-1); mid[mk]=len(V)+np.arange(mk.sum()); V=np.concatenate([V,(V[u[mk,0]]+V[u[mk,1]])/2])
        if uv is not None: uv=np.concatenate([uv,(uv[u[mk,0]]+uv[u[mk,1]])/2])
        n=len(T); m=np.stack([mid[inv[:n]],mid[inv[n:2*n]],mid[inv[2*n:]]],1); c=(m>=0).sum(1); out=[T[c==0]]
        t,q=T[c==3],m[c==3]; out+=[np.stack(x,1) for x in((t[:,0],q[:,0],q[:,2]),(q[:,0],t[:,1],q[:,1]),(q[:,2],q[:,1],t[:,2]),(q[:,0],q[:,1],q[:,2]))]
        for k in range(3):
            s=(c==1)&(m[:,k]>=0); a,b,d,h=T[s,k],T[s,(k+1)%3],T[s,(k+2)%3],m[s,k]; out+=[np.stack((a,h,d),1),np.stack((h,b,d),1)]
            s=(c==2)&(m[:,k]<0); a,b,d=T[s,k],T[s,(k+1)%3],T[s,(k+2)%3]; h1,h2=m[s,(k+1)%3],m[s,(k+2)%3]; out+=[np.stack((a,b,h1),1),np.stack((a,h1,h2),1),np.stack((h2,h1,d),1)]
        T=np.concatenate(out)
    return V,T,uv
def soup(E,idx):
    """Per material: corner arrays (pos, normal, element, uv, tint)."""
    sc=bpy.context.scene; M={}; B={}
    # every corner goes onto the grid the file is stored in, and equal corners become one: no hair cracks between triangles
    u=float(max(np.abs(E[i]['V']).max() for i in idx))/32767
    for i in idx:
        e=dict(E[i]); g=np.round(e['V']/u).astype(np.int64)
        if e['mat']!='pv': g,inv=np.unique(g,axis=0,return_inverse=True); e['T']=inv.ravel()[e['T']]
        e['V']=g*u; t=e['T']; t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])]; q=e['V'][t]; e['T']=t[np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)>1e-9]
        if not len(e['T']): continue
        V,T,uv=refine(e['V'],e['T'],LONG.get(e['mat'],99),e['uv'] if e['mat']=='pv' else None); B.setdefault(e['mat'],[]).append((i,V,T,uv))
    out={}
    dm=bpy.data.materials.new('d')
    for m,es in B.items():
        n=0;Vs=[];Ts=[];el=[];uv=[];tn=[]
        for i,V,T,u in es:
            Vs.append(V);Ts.append(T+n);n+=len(V);el.append(np.full(len(T)*3,i)); 
            if u is not None: uv.append(u[T.ravel()])
            if m in('leaf','paint','lacquer','foliage'): tn.append(np.tile(tint(E[i]),(len(T)*3,1)))
        V=np.concatenate(Vs);T=np.concatenate(Ts); o=mesh(sc,'s',V,T,dm,angle=180 if m=='foliage' else 35); me=o.data; nr=np.empty(len(T)*9,np.float32); me.corner_normals.foreach_get('vector',nr); bpy.data.objects.remove(o)
        out[m]=dict(P=V[T.ravel()],N=nr.reshape(-1,3),E=np.concatenate(el),uv=np.concatenate(uv) if uv else None,tint=np.concatenate(tn) if tn else None)
    return out
def bake(E,S,off,zg,spp,M,env,extra=None,skip=()):
    """Sky and lamp light at every corner, without the sun. Glass lets light through."""
    sc=bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    res={}; objs={}
    D=np.array([off(e) for e in E])
    white={}; wm0=bpy.data.materials.get('white') or N('white').set(Base_Color=(.8,.8,.8),Roughness=1,Specular_IOR_Level=0).m
    for m,s in S.items():
        P=s['P']+D[s['E']]; me=bpy.data.meshes.new(m); n=len(P); me.vertices.add(n); me.vertices.foreach_set('co',P.astype(np.float32).ravel()); me.loops.add(n); me.loops.foreach_set('vertex_index',np.arange(n,dtype=np.int32)); me.polygons.add(n//3); me.polygons.foreach_set('loop_start',np.arange(0,n,3,dtype=np.int32)); me.update(calc_edges=True)
        me.polygons.foreach_set('use_smooth',np.ones(n//3,bool)); me.normals_split_custom_set(s['N'].tolist())
        if s['uv'] is not None: me.uv_layers.new(name='UV').data.foreach_set('uv',s['uv'].astype(np.float32).ravel())
        if s['tint'] is not None: a=me.color_attributes.new('tint','FLOAT_COLOR','CORNER'); a.data.foreach_set('color',np.c_[s['tint'],np.ones(n)].astype(np.float32).ravel())
        me.materials.append(M[m]); o=bpy.data.objects.new(m,me); sc.collection.objects.link(o)
        # the light is read on a copy whose corners sit a little inside each triangle and above it, so that touching parts do not blacken the corners
        q=P.reshape(-1,3,3); ce=q.mean(1,keepdims=True); d=ce-q; L=np.linalg.norm(d,axis=2,keepdims=True); q=q+d*np.minimum(.3,.07/np.maximum(L,1e-6)); fn=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]); fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-9); q=q+fn[:,None]*.004; 
        objs[m]=[]
        for sg in(1,-1): # front and back: some faces in the source are turned inside out, the brighter side is the one people see
            w=q.reshape(-1,3) if sg>0 else (q-2*fn[:,None]*.004)[:,::-1].reshape(-1,3); nn=s['N'] if sg>0 else -s['N'].reshape(-1,3,3)[:,::-1].reshape(-1,3)
            mt=me.copy(); mt.name='t_'+m; mt.vertices.foreach_set('co',w.astype(np.float32).ravel()); mt.update(); mt.normals_split_custom_set(nn.tolist()); a=mt.color_attributes.new('bake','FLOAT_COLOR','CORNER'); mt.color_attributes.active_color=a; mt.materials.clear(); mt.materials.append(wm0); to=bpy.data.objects.new('t_'+m,mt); sc.collection.objects.link(to); objs[m].append(to)
            for v in('camera','diffuse','glossy','transmission','shadow','volume_scatter'): setattr(to,'visible_'+v,False)
    g=ground(sc,zg)
    if extra: extra(sc)
    sc.render.engine='CYCLES'; c=sc.cycles; c.samples=spp; c.use_adaptive_sampling=False; c.max_bounces=5; c.diffuse_bounces=4; c.transparent_max_bounces=30; c.sample_clamp_indirect=4; c.sample_clamp_direct=0
    sc.render.bake.target='VERTEX_COLORS'; sc.render.bake.use_pass_direct=True; sc.render.bake.use_pass_indirect=True; sc.render.bake.use_pass_color=False; sc.render.bake.margin=0
    for m,oo in objs.items():
        n=len(S[m]['P'])
        if m in('glass','carrier','light','led','skin') or m in skip: res[m]=np.ones((n,3),np.float32)*.6; continue
        out=[]
        for k,o in enumerate(oo):
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; t=time.time(); bpy.ops.object.bake(type='DIFFUSE'); v=np.empty(n*4,np.float32); o.data.color_attributes['bake'].data.foreach_get('color',v); v=v.reshape(-1,3,4)[:,:,:3]; out.append(v if k==0 else v[:,::-1])
        up=out[0].mean((1,2))>=out[1].mean((1,2))*.8; res[m]=np.where(up[:,None,None],out[0],out[1]).reshape(-1,3).copy(); print('bake',m,n,round(time.time()-t,1),res[m].mean(0).round(3),round(float(up.mean()),2),flush=True)
    return res
def planar(E,S,off,zg,spp,M,rect,z,size,path,hide=()):
    """Light falling on a flat plane, as a picture (floor and ground)."""
    sc=bpy.context.scene; x0,y0,x1,y1=rect; w,h=size
    me=bpy.data.meshes.new('pl'); me.from_pydata([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[],[(0,1,2,3)]); me.uv_layers.new(name='UV').data.foreach_set('uv',[0,0,1,0,1,1,0,1]); k=N('plm').set(Base_Color=(.8,.8,.8),Roughness=1,Specular_IOR_Level=0); im=bpy.data.images.new('lm',w,h,float_buffer=True); tx=k.n('TexImage'); tx.image=im; k.t.nodes.active=tx; me.materials.append(k.m); o=bpy.data.objects.new('pl',me); sc.collection.objects.link(o)
    vis=[bpy.data.objects[n] for n in hide if n in bpy.data.objects]
    for v in vis: v.hide_render=True
    sc.render.bake.target='IMAGE_TEXTURES'; sc.cycles.samples=spp; sc.cycles.use_denoising=False; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; t=time.time(); bpy.ops.object.bake(type='DIFFUSE'); a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(h,w,4)[::-1,:,:3].copy(); print('planar',path,round(time.time()-t,1),a.mean(),a.max(),flush=True); np.save(path,a); bpy.data.objects.remove(o)
    for v in vis: v.hide_render=False
    return a

def drape(S,mats,rect,cell,size,spp,path,top=1.3):
    """Light on the ground of the whole site as one picture: a fine cloth laid just above the grass, the paths and the roads."""
    from mathutils.bvhtree import BVHTree; from mathutils import Vector
    x0,y0,x1,y1=rect; P=np.concatenate([S[m]['P'] for m in mats]).reshape(-1,3,3); P=P[P[:,:,2].max(1)<top]; n=len(P); bvh=BVHTree.FromPolygons(P.reshape(-1,3).tolist(),np.arange(n*3).reshape(-1,3).tolist()); nx,ny=int((x1-x0)/cell)+1,int((y1-y0)/cell)+1; X,Y=np.linspace(x0,x1,nx),np.linspace(y0,y1,ny); Z=np.zeros((ny,nx))
    for j in range(ny):
        for i in range(nx):
            h=bvh.ray_cast(Vector((X[i],Y[j],5.)),Vector((0,0,-1)))[0]; Z[j,i]=h.z if h else -.05
    gx,gy=np.meshgrid(X,Y); V=np.c_[gx.ravel(),gy.ravel(),Z.ravel()+.02]; i=np.arange(nx-1)[None]+np.arange(ny-1)[:,None]*nx; i=i.ravel(); Q=np.stack([i,i+1,i+1+nx,i+nx],1); sc=bpy.context.scene; w,h=size
    me=bpy.data.meshes.new('cloth'); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype(np.float32).ravel()); me.loops.add(len(Q)*4); me.loops.foreach_set('vertex_index',Q.ravel().astype(np.int32)); me.polygons.add(len(Q)); me.polygons.foreach_set('loop_start',np.arange(0,len(Q)*4,4,dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',np.ones(len(Q),bool))
    uv=np.c_[(V[:,0]-x0)/(x1-x0),(V[:,1]-y0)/(y1-y0)][Q.ravel()]; me.uv_layers.new(name='UV').data.foreach_set('uv',uv.astype(np.float32).ravel()); k=N('clothm').set(Base_Color=(.8,.8,.8),Roughness=1,Specular_IOR_Level=0); im=bpy.data.images.new('cl',w,h,float_buffer=True); tx=k.n('TexImage'); tx.image=im; k.t.nodes.active=tx; me.materials.append(k.m); o=bpy.data.objects.new('cloth',me); sc.collection.objects.link(o)
    for v in('camera','diffuse','glossy','transmission','shadow','volume_scatter'): setattr(o,'visible_'+v,False)
    sc.render.bake.target='IMAGE_TEXTURES'; sc.cycles.samples=spp; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; t=time.time(); bpy.ops.object.bake(type='DIFFUSE'); a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(h,w,4)[::-1,:,:3].copy(); print('drape',path,nx,ny,round(time.time()-t,1),a.mean(),a.max(),flush=True); np.save(path,a); bpy.data.objects.remove(o)
