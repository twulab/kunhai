"""Restaurant A split into elements. Metres, Z up, x along the building (west = entrance, east = tail side), y north."""
import numpy as np
from parts import *
from comps import weld,comps
E=[]
def add(sys,item,tag,mat,V,T,uv=None,name=None,light=None):
    u,inv=np.unique(T,return_inverse=True); E.append(dict(sys=sys,item=item,tag=tag,mat=mat,V=V[u],T=inv.reshape(-1,3),uv=None if uv is None else uv[u],name=name))
def frame(x): return int(np.clip(round((x+42.2)/8.44),0,10))+1
def side(y): return 'N' if y>0 else 'S'
def each(V,T):
    l=comps(V,T)
    for c in np.unique(l):
        t=T[l==c]; p=V[t].reshape(-1,3); yield t,(p.min(0)+p.max(0))/2,p.max(0)-p.min(0)
def shell():
    B=glb(R+'meeting/v3/base.glb')
    for k,(P,N,I,uv) in B.items():
        k0=k.split('/')[0]; sys=k0[5:8]
        if k0=='KH-A-PV-001':
            # keep the uv: each plate is 4 triangles; 2 x 2 plates make one module of 2.14 x 2.00 m
            T=I.astype(np.int64); cx=P[T][:,:,0].mean(1); cy=P[T][:,:,1].mean(1)
            a=np.clip(((cx+46.8)/(94.2/44)).astype(int),0,43); b=np.clip(((cy+16)/2).astype(int),0,15)
            for i in range(44):
                for j in range(16):
                    t=T[(a==i)&(b==j)]
                    if len(t): add(sys,k0,f'M{i+1:02d}-{j+1:02d}','pv',P,t,uv)
            continue
        V,T=weld(P,I)
        if k0=='KH-A-PV-002':
            c=V[T].mean(1); a=np.clip(((c[:,0]+46.8)/(94.2/44)).astype(int),0,43); b=np.clip(((c[:,1]+16)/2).astype(int),0,15)
            for i in range(44):
                for j in range(16):
                    t=T[(a==i)&(b==j)]
                    if len(t): add(sys,k0,f'M{i+1:02d}-{j+1:02d}','carrier',V,t)
            continue
        if k0=='KH-A-GLS-001':
            n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); c=V[T].mean(1)
            d=np.stack([abs(c[:,0]+36),abs(c[:,0]-43.4),abs(c[:,1]+11.6),abs(c[:,1]-11.6)],1).argmin(1)
            for i,w in enumerate('WESN'): add(sys,k0,w,'glass',V,T[d==i])
            continue
        for t,c,s in each(V,T):
            if k0=='KH-A-GLS-002':
                d=[abs(c[0]+36),abs(c[0]-43.4),abs(c[1]+11.6),abs(c[1]-11.6)]; w='WESN'[int(np.argmin(d))]; add(sys,k0,w,'frame',V,t)
            elif k0=='KH-A-PV-003': add(sys,k0,'X' if s[0]>50 else 'Y','cap',V,t)
            elif k0=='KH-A-PV-004': add(sys,k0,'W' if c[0]<0 else 'E','cap',V,t)
            elif k0=='KH-A-SEC-001': add(sys,k0,('L' if s[0]>50 else f'F{frame(c[0]):02d}')+('/'+side(c[1])),'steel',V,t)
            elif k0=='KH-A-SEC-002': add(sys,k0,'','cap',V,t)
            elif k0=='KH-A-STR-001': add(sys,k0,('L/'+side(c[1])) if s[0]>50 else f'F{frame(c[0]):02d}','steel',V,t)
            elif k0=='KH-A-STR-002': add(sys,k0,f'F{frame(c[0]):02d}/{side(c[1])}','steel',V,t)
            elif k0=='KH-A-STR-003': add(sys,k0,f'F{frame(c[0]):02d}/{side(c[1])}','steel',V,t)
            elif k0=='KH-A-STR-004': add(sys,k0,f'F{frame(c[0]):02d}/{side(c[1])}','plate',V,t)
            elif k0=='KH-A-TUB-001': add(sys,k0,'','steel',V,t)
COL={(2,28,49,53):('BAS','KH-A-BAS-002','basalt'),(2,200,184,163):('BAS','KH-A-BAS-001','floor'),
(3,189,144,106):('GAL','KH-A-GAL-020','oak'),(3,178,120,75):('GAL','KH-A-GAL-024','oakdeep'),
(4,178,168,150):('GAL','KH-A-GAL-004','stainless'),(4,242,237,228):('GAL','GALCOL','enamel'),
(5,82,133,146):('GAL','KH-A-GAL-007','glass'),(6,255,209,148):('GAL','KH-A-GAL-021','light'),(6,29,58,61):('GAL','KH-A-GAL-019','dark'),(6,188,133,89):('GAL','KH-A-GAL-008','oakdeep'),
(7,255,209,148):('GAL','KH-A-GAL-022','light'),
(8,189,144,106):('ENT','KH-A-ENT','oak'),(8,114,85,59):('ENT','KH-A-ENT-002','walnut'),(8,188,133,89):('ENT','KH-A-ENT-001','oakdeep'),
(9,255,209,148):('ENT','KH-A-ENT-024','light'),(9,252,208,121):('ENT','KH-A-ENT-027','light'),
(10,114,85,59):('ENT','KH-A-ENT-006','walnut'),(10,111,88,69):('ENT','KH-A-ENT','walnut'),
(11,188,133,89):('INT','KH-A-INT-004','oakdeep'),(11,114,85,59):('INT','KH-A-INT-005','bronze'),(11,29,58,61):('INT','KH-A-INT-001','dark'),
(12,178,120,75):('INT','KH-A-INT-009','oakdeep'),(12,189,144,106):('INT','KH-A-INT-002','oak'),(13,255,209,148):('INT','KH-A-INT-006','light'),
(19,197,184,161):('ENT','KH-A-ENT-029','stone'),(19,221,209,186):('ENT','KH-A-ENT-029','stone'),(19,101,94,81):('ENT','KH-A-ENT-029','basalt'),
(20,166,171,171):('ENT','KH-A-ENT-035','stainless'),(20,73,69,64):('ENT','KH-A-ENT','dark'),
(26,156,119,85):('INT','KH-A-INT-008','bronze'),(27,66,96,99):('INT','KH-A-INT-010','linen'),(27,171,90,64):('INT','KH-A-INT-016','russet'),
(28,245,239,218):('INT','KH-A-INT-012','porcelain'),(28,92,146,143):('INT','KH-A-INT-011','glaze'),
(30,155,87,65):('INT','KH-A-INT-017','terracotta'),(30,207,195,177):('INT','KH-A-INT-018','stone'),(32,155,87,65):('GAL','KH-A-GAL-023','terracotta')}
def rest():
    for gi,kind,L,c,P in zoneA():
        if gi in(21,29,33): it={21:('ENT','KH-A-ENT-030'),29:('INT','KH-A-INT-013'),33:('GAL','KH-A-GAL-025')}[gi]+('leaf',)
        elif (gi,*c) in COL: it=COL[(gi,*c)]
        else: continue
        V,T=weld(P,np.arange(len(P)).reshape(-1,3)); col=c
        if it[1]=='GALCOL':
            for t,ctr,s in each(V,T):
                add('GAL','KH-A-GAL-009' if s[2]>3 and s[0]<2 else 'KH-A-GAL-002','','enamel',V,t)
        else: add(*it[:2],'',it[2],V,T); E[-1]['col']=col
shell(); rest()
for i,e in enumerate(E):
    e['c']=(e['V'].min(0)+e['V'].max(0))/2; e['s']=e['V'].max(0)-e['V'].min(0)
if __name__=='__main__':
    from collections import Counter
    k=Counter(); t=Counter()
    for e in E: k[(e['item'],e['mat'])]+=1; t[(e['item'],e['mat'])]+=len(e['T'])
    for a in k: print(a,k[a],t[a])
    print(len(E),sum(t.values()))
