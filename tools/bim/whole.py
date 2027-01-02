"""Everything together in Cycles. usage: whole.py spp W H out.jpg ex ey ez ax ay az lens [openA openS openT]   (site metres)"""
import sys; sys.path.insert(0,'/home/user/work/b')
from studio import *; from assets import *
def scene(opens=(0,0,0),use='GAST'):
    sc=reset(); M=materials(); hdri('/home/user/work/b/studio.exr'); world(sc,'/home/user/work/b/studio.exr',.55); sun(sc); O0=np.array([32.,40.,0.])
    for k,t in zip('GAST',(0,)+tuple(opens)):
        if k not in use: continue
        E,off,O,zg,idx=get(k); S=set(idx); build(sc,[e for i,e in enumerate(E) if i in S],M,lambda e:off(e,t)+(O-O0))
    ground(sc,-3.3,fade=(165,520)); return sc,M,O0
if __name__=='__main__':
    a=sys.argv; spp,W,H=int(a[1]),int(a[2]),int(a[3]); v=[float(x) for x in a[5:12]]; op=[float(x) for x in a[12:15]] or [0,0,0]; sc,M,O0=scene(op); camera(sc,tuple(np.array(v[:3])-O0),tuple(np.array(v[3:6])-O0),v[6],W,H); cycles(sc,spp); render(sc,a[4])
