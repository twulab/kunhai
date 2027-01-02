import sys; sys.path.insert(0,'/home/user/work/b')
from pack import *; from assets import *; import pickle
k,spp=sys.argv[1],int(sys.argv[2]); E,off,O,zg,idx=get(k); sc=reset(); M=materials(); hdri('/home/user/work/b/studio.exr'); world(sc,'/home/user/work/b/studio.exr',.55)
FLAT=('grass','pave','asphalt','mark') if k=='G' else ()
for m in FLAT: LONG[m]=999
S=soup(E,idx); print({m:len(s['P'])//3 for m,s in S.items()},sum(len(s['P']) for s in S.values())//3,flush=True)
R=[]; G={'A':((-110,-80,110,80),(704,512)),'S':((-36,-27,36,27),(512,384)),'T':((-40,-40,40,40),(512,512)),'G':((-260,-210,260,210),(640,512))}[k]
def others(sc):   # the whale stands on the site: it shades the ground and its lamps light it
    for q in 'AST':
        e,f,o,z,ix=get(q); s=set(ix); build(sc,[x for i,x in enumerate(e) if i in s],M,lambda x:f(x,0)+(o-O))
for t in((0,) if k=='G' else (0,1)):
    R.append(bake(E,S,lambda e:off(e,t),zg[t],spp,M,None,others if k=='G' else None,FLAT))
    if k=='G': drape(S,FLAT,(-151,-114,151,114),.25,(2560,1936),max(48,spp*3//2),f'/home/user/work/b/floorG{t}')
    if k=='A': planar(E,S,None,0,spp,M,(-48.5,-24,52.5,16),.003,(2048,816),f'/home/user/work/b/floorA{t}',('floor',))
    planar(E,S,None,0,spp,M,G[0],zg[t]+.005,G[1],f'/home/user/work/b/ground{k}{t}',('ground',))
if k=='G': R=R*2
pickle.dump((S,R,O),open(f'/home/user/work/b/bake{k}.pkl','wb')); print('DONE',k)
