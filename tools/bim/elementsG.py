"""The whole site as a pale model on a cut plate: ground, lake, roads, the other zones as clay, trees as soft shapes. Site metres, origin OG."""
import os, json,sys; sys.path.insert(0,'/home/user/work/b')
import numpy as np, bpy
from glbcol import load
from comps import weld,comps
R='/home/claude/kunhai/models/'
OG=np.array([32.,40.,0.]); HX,HY,NP=150.,113.,4.2
E=[]
def add(item,mat,V,T,rgb=None,tag=''):
    if len(T)==0: return
    u,inv=np.unique(T,return_inverse=True); V=np.asarray(V,float)[u]; T=inv.reshape(-1,3); lo,hi=V.min(0),V.max(0); e=dict(sys=item.split('.')[0],item=item,tag=tag,mat=mat,V=V,T=T,uv=None,c=(lo+hi)/2,s=hi-lo)
    if rgb is not None: e['rgb']=rgb
    E.append(e)
an=np.linspace(0,2*np.pi,72,endpoint=False); ca,sa=np.cos(an),np.sin(an); rr=(np.abs(ca/HX)**NP+np.abs(sa/HY)**NP)**(-1/NP); EDGE=np.c_[rr*ca,rr*sa]
def inside(p,s=1.): return (np.abs(p[...,0]/(HX*s))**NP+np.abs(p[...,1]/(HY*s))**NP)<1
def clip(P):
    """triangles (n,3,3) cut by the plate's outline"""
    for i in range(len(EDGE)):
        a,b=EDGE[i],EDGE[(i+1)%len(EDGE)]; n=np.array([-(b-a)[1],(b-a)[0]]); d=(P[...,:2]-a)@n; neg=d<-1e-9; k=neg.sum(1); out=[P[k==0]]
        for K in(1,2):
            s=k==K
            if not s.any(): continue
            Q,D,M=P[s],d[s],neg[s]; f=M.argmax(1) if K==1 else (~M).argmax(1); r=np.arange(len(Q)); A,B,C=Q[r,f],Q[r,(f+1)%3],Q[r,(f+2)%3]; da,db,dc=D[r,f],D[r,(f+1)%3],D[r,(f+2)%3]; I1=A+(B-A)*(da/(da-db))[:,None]; I2=A+(C-A)*(da/(da-dc))[:,None]
            if K==2: out.append(np.stack([A,I1,I2],1))
            else: out+=[np.stack([I1,B,C],1),np.stack([I1,C,I2],1)]
        P=np.concatenate(out)
    return P
def soupadd(item,mat,P,tol=2e-3,**k):
    if len(P)==0: return
    V,T=weld(P.reshape(-1,3),np.arange(len(P)*3).reshape(-1,3),tol); add(item,mat,V,T,**k)
def decimate(V,T,target):
    if len(T)<=target: return V,T
    me=bpy.data.meshes.new('d'); me.from_pydata(V.tolist(),[],T.tolist()); o=bpy.data.objects.new('d',me); bpy.context.scene.collection.objects.link(o); m=o.modifiers.new('d','DECIMATE'); m.ratio=target/len(T); dg=bpy.context.evaluated_depsgraph_get(); q=o.evaluated_get(dg).to_mesh(); q.calc_loop_triangles()
    v=np.empty(len(q.vertices)*3,np.float32); q.vertices.foreach_get('co',v); t=np.empty(len(q.loop_triangles)*3,np.int32); q.loop_triangles.foreach_get('vertices',t); bpy.data.objects.remove(o); return v.reshape(-1,3).astype(float),t.reshape(-1,3)
def site():
    for q in load(R+'ground.glb'):
        P=q['P'][q['I']]-OG; k=q['mat']
        if k=='steel': continue
        P=P[np.abs(P.mean(1)[:,:2]).max(1)<2000]; P=clip(P)
        if k=='grass':                                                     # side walls between two lawns only show as dark hairlines
            fn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12; P=P[(np.abs(fn[:,2])>.35)|~inside(P.mean(1),.985)]
            if os.environ.get('SEAMS'):                                    # big picture only: the lawn once more, a hand lower and a little to every side, closes the seams between two lawns
                fn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); Q=P[fn[:,2]>0]; P=np.concatenate([P,clip(np.concatenate([Q+np.array([dx*.35,dy*.35,-.03-.006*(dx*3+dy+4)]) for dx in(-1,0,1) for dy in(-1,0,1) if dx or dy]))])
        soupadd({'grass':'S.grass','gravel':'S.path','water':'S.lake','asphalt':'S.road','mark':'S.road','curb':'S.road'}[k],{'gravel':'pave'}.get(k,k),P)
    for q in load(R+'restaurant.glb'):
        P=q['P'][q['I']]-OG; k=q['mat']
        if k not in('gravel','asphalt','curb','mark') or len(P)==1440: continue
        if k=='gravel': c=q['P'][q['I']].mean(1); P=P[~((c[:,0]>33)&(c[:,0]<128.3)&(c[:,1]>67.6)&(c[:,1]<100.4))]
        soupadd('S.road' if k!='gravel' else 'S.plaza',{'gravel':'pave'}.get(k,k),clip(P))
    # the plate's edge
    n=len(EDGE); V=np.concatenate([np.c_[EDGE,np.full(n,-.05)],np.c_[EDGE,np.full(n,-3.2)]]); i=np.arange(n); j=(i+1)%n; add('S.plate','basalt',V,np.concatenate([np.stack([i,i+n,j],1),np.stack([j,i+n,j+n],1)]))
def single(V,T,d=.03):
    """of sheets that lie on each other only one stays"""
    c=V[T].mean(1); n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); a=np.linalg.norm(n,axis=1); n/=np.maximum(a,1e-12)[:,None]; n*=np.where(np.abs(n).argmax(1)[:,None]>=0,np.sign(n[np.arange(len(n)),np.abs(n).argmax(1)])[:,None],1); k=np.c_[np.round(c/d),np.round(n*4),np.round(np.sqrt(a)/d)].astype(np.int64); u,i=np.unique(k,axis=0,return_index=True); return V,T[np.sort(i)]
def zones():
    byz={}
    for q in load(R+'others.glb'):
        z=q['id'][0]; k=q['mat']; byz.setdefault(z,{}).setdefault('ground' if k=='gravel' else 'foliage' if k=='tree' else 'water' if k=='water' else 'glass' if k=='glass' else 'body',[]).append(q['P'][q['I']]-OG)
    for z,d in byz.items():
        for k,L in d.items():
            P=np.concatenate(L)
            if k=='ground': soupadd('Z.'+z,'pave',clip(P)); continue
            if k=='water': soupadd('Z.'+z,'water',P); continue
            if k=='glass': continue
            V,T=weld(P.reshape(-1,3),np.arange(len(P)*3).reshape(-1,3),8e-3); V,T=single(V,T); l=comps(V,T); n=l.max()+1; u,inv=np.unique(l,return_inverse=True); lo=np.full((len(u),3),1e9); hi=-lo
            for c in range(3): np.minimum.at(lo[:,c],inv,V[T].min(1)[:,c]); np.maximum.at(hi[:,c],inv,V[T].max(1)[:,c])
            big=(hi-lo).max(1)>(.75 if k=='body' else .3); T=T[big[inv]]; n0=len(P); V,T=decimate(V,T,({'H':7000,'I':7000}.get(z,17000)) if k=='body' else 2000); print(z,k,n0,'->',len(T)); 
            if k=='body': add('Z.'+z,'clay',V,T)
            else: add('Z.'+z,'foliage',V,T,rgb=(.13,.18,.13))
def ico(sub):
    t=(1+5**.5)/2; V=np.array([(-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1)],float); V/=np.linalg.norm(V[0]); T=np.array([(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)])
    for _ in range(sub):
        e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1); u,inv=np.unique(e,axis=0,return_inverse=True); inv=inv.ravel(); m=V[u].mean(1); m/=np.linalg.norm(m,axis=1,keepdims=True); k=len(T); a=inv+len(V); V=np.concatenate([V,m]); A,B,C=a[:k],a[k:2*k],a[2*k:]; T=np.concatenate([np.stack(x,1) for x in((T[:,0],A,C),(A,T[:,1],B),(C,B,T[:,2]),(A,B,C))])
    return V,T
def trees():
    rng=np.random.default_rng(3); D=json.load(open('/home/user/work/b/trees.json')); big=[]; sph,st=ico(1); sm,smt=ico(0)
    for q in D:
        h=q['hi'][2]; w=(q['hi'][0]-q['lo'][0])/2
        for x,y,z,a,s in q['at']:
            p=np.array([x,y,z])-OG
            if not inside(p[None],.965)[0]: continue
            if q['k']<6:
                H,W=h*s,w*s*.82; V=[];T=[];n=0; c=[(0,0,.64*H,W*.80,.33*H),(W*.42,.1*W,.50*H,W*.55,.24*H),(-W*.36,W*.30,.47*H,W*.56,.23*H),(-.05*W,-W*.44,.45*H,W*.52,.21*H)]
                for cx,cy,cz,r,rz in c:
                    d=1+.16*np.sin(sph@rng.normal(size=3)*3.1+rng.random()*6)+.07*rng.normal(size=len(sph)); v=sph*d[:,None]*[r,r,rz]; ca,sa_=np.cos(a),np.sin(a); o=np.array([cx*ca-cy*sa_,cx*sa_+cy*ca,cz]); V.append(v+p+o); T.append(st+n); n+=len(v)
                k=5; an=np.arange(k)*2*np.pi/k; rt=.045*H*.6+.06; V.append(np.concatenate([np.c_[rt*np.cos(an),rt*np.sin(an),np.zeros(k)],np.c_[rt*.6*np.cos(an),rt*.6*np.sin(an),np.full(k,.5*H)]])+p); i=np.arange(k); j=(i+1)%k; T.append(np.concatenate([np.stack([i,j,i+k],1),np.stack([j,j+k,i+k],1)])+n)
                g=rng.random(); add('S.tree','foliage',np.concatenate(V),np.concatenate(T),rgb=tuple(np.array([.095,.150,.112])*(.75+.55*g)+np.array([.03,.012,0])*rng.random())); big.append(p)
            else:
                v=sm*(1+.2*rng.normal(size=len(sm)))[:,None]*[1.0*s,1.0*s,.62*s]+p+[0,0,.35*s]; add('S.reed','foliage',v,smt,rgb=(.12,.175,.12))
    print('trees',len(big))
def under():
    """one plain sheet of grass below everything, so that no dark slit shows between the pieces of lawn. Always the last element."""
    n=len(EDGE); V=np.concatenate([[[0,0,-.47]],np.c_[EDGE*.9985,np.full(n,-.47)]]); i=np.arange(n); add('S.grass','grass',V,np.stack([np.zeros(n,int),i+1,(i+1)%n+1],1))
def build():
    E.clear(); site(); zones(); trees(); under(); return E,OG
if __name__=='__main__':
    build(); from collections import Counter; c=Counter()
    for e in E: c[(e['item'],e['mat'])]+=len(e['T'])
    for k,v in sorted(c.items()): print(k,v)
    print(sum(c.values()),len(E)); import pickle; pickle.dump((E,OG),open('G.pkl','wb'))
