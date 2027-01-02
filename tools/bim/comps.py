import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from parts import *
def weld(P,I,tol=1e-3):
    q,inv=np.unique(np.round(P/tol).astype(np.int64),axis=0,return_inverse=True); inv=inv.ravel(); V=np.zeros((len(q),3)); c=np.bincount(inv)
    for k in range(3): V[:,k]=np.bincount(inv,P[:,k])/c
    T=inv[I]; ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]); return V,T[ok]
def comps(V,T):
    n=len(V); e=np.concatenate([T[:,[0,1]],T[:,[1,2]]]); k,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),False); return l[T[:,0]]
if __name__=='__main__':
    for k,(P,N,I,uv) in glb(R+'meeting/v3/base.glb').items():
        V,T=weld(P,I); l=comps(V,T); u=np.unique(l)
        bb=np.array([[V[T[l==c]].reshape(-1,3).min(0),V[T[l==c]].reshape(-1,3).max(0)] for c in u]); 
        cx=(bb[:,0]+bb[:,1])/2; sz=bb[:,1]-bb[:,0]
        print('##',k,'comps',len(u),'tris',len(T)); 
        for i in list(range(min(6,len(u)))): print('   c',cx[i].round(2),'s',sz[i].round(2))
        xs=np.unique(cx[:,0].round(1)); print('   xs',len(xs),xs[:30]); ys=np.unique(cx[:,1].round(1)); print('   ys',len(ys),ys[:40])
