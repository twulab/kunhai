import sys; sys.path.insert(0,'/home/user/work/b')
import numpy as np
def get(k):
    if k=='A':
        from elements import E; from explode import offset; return E,offset,np.array([80.5,83.9642,1.0]),(-1.02,-9.),[i for i,e in enumerate(E) if e['item']!='KH-A-TUB-001']
    if k=='G':
        import elementsG as g; E,O=g.build(); return E,(lambda e,T:np.zeros(3)),O,(-3.3,-3.3),list(range(len(E)))
    if k=='T':
        import elementsT as t; E,O=t.tail(); return E,t.offT,O,(-.35,-.35),list(range(len(E)))
    import elementsST as s
    E,O=(s.shrine if k=='S' else s.tail)(); E=s.fin(E); return E,(s.offS if k=='S' else s.offT),O,((-.12,-.12) if k=='S' else (-.03,-2.1)),list(range(len(E)))
VIEW={'A':lambda T:((-118,17),150+62*T,(0,0,6+20*T),50),'S':lambda T:((-32,17-2*T),54+10*T,(-2.6,0,2.8+6.5*T),60),'T':lambda T:((-128,9),118+18*T,(0,0,17.5+7.5*T),62)}
