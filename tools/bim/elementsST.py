"""Shrine (with both torii and the wash basin) and the kinetic tail, split into elements. Same site metres; origins below."""
import numpy as np
from glbcol import load
from comps import weld,comps
M='/home/claude/kunhai/models/'
def units(f):
    for g in load(M+f+'.glb'):
        P,I,c=g['P'],g['I'],g['C']; col=np.round(c[I[:,0]][:,:3]/255.,2); V,T=weld(P,np.arange(0)) if 0 else (None,None)
        q,inv=np.unique(np.round(P*1000).astype(np.int64),axis=0,return_inverse=True); inv=inv.ravel(); V=q/1000.; T=inv[I]; ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]); T=T[ok]; col=col[ok]; l=comps(V,T)
        for k in np.unique(l):
            t=l==k
            for u in np.unique(col[t],axis=0):
                w=t&(col==u).all(1); ix,iv=np.unique(T[w],return_inverse=True); v=V[ix]; yield g['id'],tuple(float(x) for x in u),v,iv.reshape(-1,3),(v.min(0)+v.max(0))/2,v.max(0)-v.min(0)
def shrine():
    O=np.array([12.95,72.75,0.]); E=[]
    def add(grp,mat,V,T,c): E.append(dict(sys=grp.split('.')[0],item=grp,tag='',mat=mat,V=V-O,T=T,uv=None,rgb=c))
    for id,c,V,T,ctr,s in list(units('shrine'))+list(units('torii')):
        x,y,z=ctr; z1=V[:,2].max(); z0=V[:,2].min(); r=lambda *k:any(max(abs(a-b) for a,b in zip(c,q))<.012 for q in k)
        if id[0]=='G':
            p='G1' if id.startswith('G1') else 'G2'
            if 'gravel' in id: add('G2.path','stone',V,T,c); continue
            if r((.05,.05,.04),(.06,.04,.03),(.02,.02,.02),(.05,.04,.04)): add(p+'.bell','bellbronze',V,T,c); continue
            if r((.13,.2,.24),(.04,.05,.07)): add(p+'.roof','tile',V,T,c); continue
            if z1<.62 : add(p+'.base','granite',V,T,c); continue
            if s[1]>5: add(p+('.kasagi' if z>5.0 else '.nuki'),'granite',V,T,c); continue
            if s[2]>2.5: add(p+'.post','granite',V,T,c); continue
            add(p+('.kasagi' if z>5.0 else '.nuki' if z>4 else '.post' if z>.4 else '.base'),'granite',V,T,c); continue
        wash=(id[0]=='W') or (x>15.2 and y>75.25 and id!='F/gravel')
        if id=='F/gravel' or id.endswith('tree') or (z1<.12): add('F.paving','soil' if r((.13,.09,.05)) else 'stone',V,T,c); continue
        if wash:
            add('W.roof' if z>2.75 else 'W.basin' if z1<1.7 else 'W.post','tile' if r((.13,.2,.24),(.04,.05,.07)) else 'copper' if r((.36,.15,.04)) else 'cream',V,T,c); continue
        if id=='F/glass': add('F.hall','glass',V,T,c); continue
        if id=='F/lamp': add('F.lamp' if z>1.6 else 'F.paving','light',V,T,c); continue
        if id=='F/steel':
            if r((.04,.05,.07)): add('F.ridge' if z>4.6 else 'F.hall' if z>1.7 else 'F.rail' if z>.6 else 'F.paving','iron',V,T,c); continue
            add('F.ridge' if z>4.55 else 'F.beam' if z>3.6 else 'F.rail','copper',V,T,c); continue
        if r((.11,.13,.18),(.08,.11,.16)): add('F.tile','tile',V,T,c); continue
        if r((.38,.09,.34),(.49,.14,.49),(.39,.09,.42),(.47,.32,.56),(.07,.02,.11)): add('F.eave','lacquer',V,T,c); continue
        if r((.47,.1,.05),(.1,.34,.34),(.49,.18,.08),(.77,.34,.16),(.07,.13,.13)): add('F.altar','paint',V,T,c); continue
        if r((.01,.12,.14),(.14,.04,.16)): add('F.hall','iron',V,T,c); continue
        if r((.13,.05,.16)): add('F.sign','paint',V,T,c); continue
        if r((.43,.42,.37),(.24,.23,.21)): add('F.pier','granite',V,T,c); continue
        if r((.25,.08,.03)): add('F.ridge' if z>4.6 else 'F.beam' if z>3.6 else 'F.hall' if z>1.9 else 'F.deck','lacquerwood',V,T,c); continue
        if r((.92,.88,.74)): add('F.post' if s[2]>1.6 else 'F.beam' if z>3.5 else 'F.rail' if z>1.5 else 'F.step','cream',V,T,c); continue
        if r((.75,.71,.59)): add('F.beam' if z>3.4 else 'F.step' if (x>14.9 and z1<1.62) else 'F.rail' if z>1.5 else 'F.pier' if s[2]>.5 else 'F.step','cream',V,T,c); continue
        if r((.73,.74,.72)): add('F.post' if s[2]>1 else 'F.beam' if z>3.5 else 'F.pier','stainless',V,T,c); continue
        add('F.beam' if z>3.4 else 'F.hall' if z>1.9 and s[2]>.9 else 'F.deck','oakdeep',V,T,c)
    return E,O
def tail():
    O=np.array([141.,82.,0.]); E=[]
    def add(item,mat,V,T,c,tag=''): E.append(dict(sys='T',item=item,tag=tag,mat=mat,V=V-O,T=T,uv=None,rgb=c))
    for id,c,V,T,ctr,s in units('tail'):
        x,y,z=ctr
        if id=='T/floor': add('T.floor','stone',V,T,c); continue
        if id=='T/power' and V[:,2].max()<.5 and np.hypot(x-141,y-82)>8.8: add('T.floor','steel',V,T,c); continue
        if id=='T/power':
            a=np.degrees(np.arctan2(y-82,x-141)); add('T.swing' if V[:,2].max()>2.2 and -130<a<-40 or (-115<a<-55) else 'T.bike','gold' if c[0]>.7 and c[2]<.4 else 'steel',V,T,c,f'{a:.0f}'); continue
        if 'Skin' in id:
            f=V[T].mean(1)
            if id=='T/stemSkin':
                mid=lambda z:141+1.7*np.sin(np.pi*np.clip((z-.2)/21,0,1)*.9); ang=np.degrees(np.arctan2(f[:,1]-82,f[:,0]-mid(f[:,2])))%360; q=(ang//(360/26)).astype(int); q=((q+0)//13)%2; lo=f[:,2]<7.55
                for k in range(2):
                    for b in(0,1):
                        t=(q==k)&(lo==(b==0))
                        if t.any(): add('T.stemSkin','skin',V,T[t],c,f'{"AB"[b]}{k}')
            else:
                n=f[:,1]>82
                for k in(0,1): 
                    if (n==bool(k)).any(): add('T.flukeSkin','skin',V,T[n==bool(k)],c,'SN'[k])
            continue
        if id=='T/flukes': add('T.fluke','fin',V,T,c,'N' if y>82 else 'S'); continue
        gold=c[0]>.9 and c[2]<.3
        if gold: add('T.jointB' if z>15 else 'T.jointA','gold',V,T,c); continue
        if s[2]>9: # long verticals: cut at joint A
            f=V[T].mean(1)[:,2]
            for b in(0,1):
                t=(f>=7.55)==bool(b)
                if t.any(): add('T.stem','fin',V,T[t],c,'AB'[b])
        else: add('T.stem','fin',V,T,c,'B' if z>7.6 else 'A')
    return E,O
def fin(E):
    for e in E:
        u,inv=np.unique(e['T'],return_inverse=True); e['V']=e['V'][u]; e['T']=inv.reshape(-1,3); e['c']=(e['V'].min(0)+e['V'].max(0))/2; e['s']=e['V'].max(0)-e['V'].min(0)
    return E
# dx,dy,dz and radial r (away from the middle of the group), with start and length
RS={'F.paving':(0,0,0,0),'F.pier':(0,0,1.3,0),'F.deck':(0,0,3.0,0),'F.step':(3.0,0,1.2,0),'F.rail':(0,0,3.6,1.3),'F.altar':(0,0,4.0,0),'F.hall':(0,0,4.6,.9),'F.post':(0,0,5.4,0),'F.sign':(1.6,0,8.2,0),'F.lamp':(.8,0,7.2,0),'F.beam':(0,0,8.0,0),'F.eave':(0,0,10.0,0),'F.tile':(0,0,12.6,0),'F.ridge':(0,0,15.2,0),
'W.basin':(0,0,0,0),'W.post':(0,0,1.5,0),'W.roof':(0,0,3.8,0)}
for p in('G1','G2'): RS.update({p+'.path':(0,0,0,0),p+'.base':(0,0,0,0),p+'.post':(0,0,1.0,0),p+'.nuki':(0,0,2.4,0),p+'.bell':(1.4 if p=='G1' else -1.4,0,2.4,0),p+'.kasagi':(0,0,4.0,0),p+'.roof':(0,0,5.6,0)})
TS={'F.ridge':.0,'F.tile':.08,'F.eave':.16,'F.beam':.26,'F.lamp':.30,'F.sign':.30,'F.post':.36,'F.hall':.42,'F.altar':.48,'F.rail':.5,'F.step':.56,'F.deck':.6,'F.pier':.66,'F.paving':.7,'W.roof':.14,'W.post':.3,'W.basin':.5,'G1.roof':.06,'G1.kasagi':.14,'G1.bell':.2,'G1.nuki':.26,'G1.post':.36,'G1.base':.5,'G2.roof':.1,'G2.kasagi':.18,'G2.bell':.24,'G2.nuki':.3,'G2.post':.4,'G2.base':.5,'G2.path':.6}
def smooth(x): x=np.clip(x,0,1); return x*x*x*(x*(x*6-15)+10)
def offS(e,T):
    g=e['item']; dx,dy,dz,r=RS[g]; p=smooth((T-TS[g])/.30) if T<1 else 1.; d=np.array([dx,dy,dz],float)
    if r: v=np.array([e['c'][0],e['c'][1],0]); n=np.linalg.norm(v); d+=v/max(n,.3)*r
    return d*p
RT={'T.flukeSkin':(.0,.34),'T.fluke':(.10,.34),'T.jointB':(.24,.3),'T.stemSkin':(.30,.34),'T.stem':(.40,.34),'T.jointA':(.5,.3),'T.bike':(.56,.34),'T.swing':(.6,.34),'T.floor':(.66,.34)}
def offT(e,T):
    g=e['item']; s,l=RT[g]; p=smooth((T-s)/l) if T<1 else 1.; c=e['c']; d=np.zeros(3); up={'A':0.,'B':4.5}
    if g=='T.flukeSkin': d=np.array([6.5,7.*(1 if e['tag']=='N' else -1),14.])
    elif g=='T.fluke': d=np.array([0,7.*(1 if e['tag']=='N' else -1),11.])
    elif g=='T.jointB': d=np.array([0,0,8.])
    elif g=='T.jointA': d=np.array([0,0,2.2])
    elif g=='T.stem': d=np.array([0,0,up[e['tag']]])
    elif g=='T.stemSkin':
        k=1 if e['tag'][1]=='0' else -1; d=np.array([0,k*(7.5 if e['tag'][0]=='A' else 6.),up[e['tag'][0]]])
    elif g in('T.bike','T.swing'): v=np.array([c[0],c[1],0]); d=v/np.linalg.norm(v)*4.5+np.array([0,0,.9])
    elif g=='T.floor': d=np.array([0,0,-2.])
    return d*p
if __name__=='__main__':
    from collections import Counter
    for f in(shrine,tail):
        E,O=f(); E=fin(E); k=Counter();t=Counter();zz={}
        for e in E: q=(e['item'],e['mat']); k[q]+=1; t[q]+=len(e['T']); a=zz.setdefault(q,[9e9,-9e9]); a[0]=min(a[0],e['V'][:,2].min()); a[1]=max(a[1],e['V'][:,2].max())
        for q in sorted(k): print(q,k[q],t[q],np.round(zz[q],1))
        print(len(E),sum(t.values()))
