"""only the light on the ground again (after the tail or the restaurant changed); the rest of the site keeps its light"""
import sys; sys.path.insert(0,'/home/user/work/b')
from pack import *; from assets import *; import pickle
S,R,O=pickle.load(open('/home/user/work/b/bakeG.pkl','rb')); E,off,O,zg,idx=get('G'); sc=reset(); M=materials(); hdri('/home/user/work/b/studio.exr'); world(sc,'/home/user/work/b/studio.exr',.55)
def others(sc):
    for q in 'AST':
        e,f,o,z,ix=get(q); s=set(ix); build(sc,[x for i,x in enumerate(e) if i in s],M,lambda x:f(x,0)+(o-O))
FLAT=('grass','pave','asphalt','mark'); 
for m in FLAT: LONG[m]=999
S2=soup(E,idx)
for m in S2:
    if m in FLAT:
        for r in R: r[m]=np.ones((len(S2[m]['P']),3),np.float32)*.5
    else: assert len(S2[m]['P'])==len(S[m]['P']) and np.abs(S2[m]['P']-S[m]['P']).max()<.02,m
S=S2; pickle.dump((S,R,O),open('/home/user/work/b/bakeG.pkl','wb'))
bake(E,S,lambda e:off(e,0),zg[0],1,M,None,others,tuple(S)); drape(S,FLAT,(-151,-114,151,114),.25,(2048,1548),48,'/home/user/work/b/floorG0'); print('DONE')
