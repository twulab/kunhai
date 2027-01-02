"""bakeX.pkl -> X.bin.gz + X.json for the page."""
import sys,pickle,json,gzip,struct; sys.path.insert(0,'/home/user/work/b')
import numpy as np
from PIL import Image
OUT='/home/user/work/site/data/'
import os; os.makedirs(OUT,exist_ok=True)
enc=lambda v:np.clip(np.sqrt(np.clip(v,0,None)/2.)*255+.5,0,255).astype(np.uint8)   # 0..2 as the root, 8 bit
def planes(v):
    """differences from one corner to the next, low bytes and high bytes apart: packs to about half"""
    v=np.asarray(v); w=v.dtype.itemsize; out=[]
    for c in range(v.shape[1]):
        x=v[:,c].astype(np.int64); d=np.diff(x,prepend=0)%(1<<(8*w)); out+=[((d>>(8*i))&255).astype(np.uint8).tobytes() for i in range(w)]
    return b''.join(out)
def marks(t):
    """corners are numbered in the order of first use, so most entries say 'the next new one' (0)"""
    t=t.ravel().astype(np.int64); top=np.concatenate([[-1],np.maximum.accumulate(t)[:-1]])+1; d=top-t; assert d.min()>=0; return b''.join(((d>>(8*i))&255).astype(np.uint8).tobytes() for i in range(3))
def joints():
    from elementsT import A,B,V; return {'jt':[[round(float(x),4) for x in v] for v in(A,B,V)]}
def run(k):
    S,R,O=pickle.load(open(f'bake{k}.pkl','rb')); from assets import get; E,off,_,zg,idx=get(k)
    use=sorted({int(e) for s in S.values() for e in np.unique(s['E'])}); new={e:i for i,e in enumerate(use)}
    allP=np.concatenate([s['P'] for s in S.values()]); sc=float(np.abs(allP).max())/32767
    blob=b''; B=[]
    for m,s in S.items():
        if k=='G' and m=='grass':                                        # the low side walls between two lawns only show as dark hairlines: left out (the sheet of grass below closes the gap)
            from elementsG import inside; n3=s['P'].reshape(-1,3,3); fn=np.cross(n3[:,1]-n3[:,0],n3[:,2]-n3[:,0]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12; ok=(np.abs(fn[:,2])>.35)|~inside(n3.mean(1),.985); q=np.repeat(ok,3); print('grass walls out',(~ok).sum())
            s=dict(s,P=s['P'][q],N=s['N'][q],E=s['E'][q],uv=None if s['uv'] is None else s['uv'][q]); R=[{**r,m:r[m][q]} for r in R]
        P=np.round(s['P']/sc).astype(np.int16); N=np.clip(np.round(s['N']*127),-127,127).astype(np.int8); el=np.vectorize(new.get)(s['E']).astype(np.uint16); uv=None if s['uv'] is None else np.round(s['uv']*1024).astype(np.int32)
        key=np.c_[P.astype(np.int32),N.astype(np.int32)//6,el.astype(np.int32)]; 
        if uv is not None: key=np.c_[key,uv]
        u,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); n=len(u); cnt=np.bincount(inv)[:,None]
        bk=[]
        for r in R:
            wt=(r[m].mean(1)+.02)**1.5; bk.append(np.stack([np.bincount(inv,r[m][:,c]*wt) for c in range(3)],1)/np.bincount(inv,wt)[:,None])
        # thin edges between touching parts would show as black hairlines: no corner darker than a third of its part's usual light
        ev=el[first]; 
        for b in bk:
            l=b.mean(1); med=np.zeros(len(use)); o=np.argsort(ev,kind='stable'); sp=np.searchsorted(ev[o],np.arange(len(use)+1))
            for q in range(len(use)):
                if sp[q+1]>sp[q]: med[q]=np.percentile(l[o[sp[q]:sp[q+1]]],60)
            need=med[ev]*.33; k2=l<need; b[k2]=b[k2]*(.35)+(need[k2]*.65)[:,None]
        # order vertices by first use, so that the file packs well and the card reads in order
        tri=inv.reshape(-1,3); seen=np.full(n,-1); order=np.argsort(first); seen[order]=np.arange(n); tri=seen[tri]; f=first[order]
        pos=np.zeros((n,4),np.int16); pos[:,:3]=P[f]; pos[:,3]=el[f].astype(np.int16); nor=np.zeros((n,4),np.int8); nor[:,:3]=N[f]; b0=np.zeros((n,4),np.uint8); b1=b0.copy(); b0[:,:3]=enc(bk[0][order]); b1[:,:3]=enc(bk[1][order])
        parts=dict(pos=planes(pos),nor=planes(nor[:,:3]),b0=planes(b0[:,:3]),b1=planes(((b1[:,:3].astype(np.int16)-b0[:,:3])%256).astype(np.uint8)),idx=marks(tri))
        if uv is not None: uu=s['uv'][f].astype(np.float32).view(np.uint8).reshape(n,8); parts['uv']=b''.join(uu[:,i].tobytes() for i in range(8))
        o={}
        for a,d in parts.items(): o[a]=[len(blob),len(d)]; blob+=d
        B.append(dict(m=m,n=int(n),t=len(tri),w=2 if n<65536 else 4,o=o)); print(k,m,len(tri),n)
    els=[]; mv=[]
    items=sorted({E[e]['item'] for e in use}); tags=sorted({E[e]['tag'] for e in use})
    for e in use:
        q=E[e]; row=[items.index(q['item']),tags.index(q['tag']),*[round(float(x),2) for x in q['c']],*[round(float(x),2) for x in q['s']]]
        if q['mat'] in('leaf','paint','lacquer','foliage'):
            from studio import tint; row.append(int(''.join('%02x'%int(round(255*min(1,x)**(1/2.2))) for x in tint(q)),16))
        if 'mv' in q: mv.append([q.get('g',0),*[round(float(x),3) for x in q['mv']]])
        els.append(row)
    for t in(0,1):
        for nm in ('ground','floor'):
            p=f'{nm}{k}{t}.npy'
            if os.path.exists(p):
                a=np.load(p); 
                if nm+k=='floorG':                                     # hairline gaps between the lawns are not shade: closed over 5 pixels (about .7 m)
                    from scipy.ndimage import maximum_filter,minimum_filter; a=minimum_filter(maximum_filter(a,(5,5,1)),(5,5,1))
                from scipy.ndimage import gaussian_filter
                a=gaussian_filter(a,(1.1 if nm=='ground' else .7 if k=='A' else 1.1,)*2+(0,)); Image.fromarray(enc(a)).save(OUT+f'{nm}{k}{t}.webp',quality=90 if nm+k!='floorG' else 84,method=6)
    gz=gzip.compress(blob,9); open(OUT+k+'.bin.gz','wb').write(gz)
    json.dump(dict(scale=sc,origin=[round(float(x),4) for x in O],items=items,tags=tags,batches=B,els=els,z=zg,**({'mv':mv} if mv else {}),**(joints() if k=='T' else {})),open(OUT+k+'.json','w'),separators=(',',':'),ensure_ascii=False)
    print(k,'raw',len(blob)/1e6,'gz',len(gz)/1e6,'json',os.path.getsize(OUT+k+'.json')/1e3,'elements',len(els))
for k in sys.argv[1:]: run(k)
