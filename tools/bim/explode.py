"""One explode rule for Blender and for the web page. T in 0..1. Keep in step with explode() in the page."""
import numpy as np
H=47.1
#            start  len   dz    out  fan    (dz metres up, out metres away from the wall, fan = widening of the roof in y)
RULE={
'KH-A-PV-003':(0.00,.34, 50.0, 0, .10),'KH-A-PV-004':(0.02,.34, 50.0, 0, .10),'KH-A-SEC-002':(0.00,.30, 52.5, 0, 0),
'KH-A-PV-001':(0.10,.34, 43.0, 0, .10),'KH-A-PV-002':(0.18,.34, 37.0, 0, .08),
'KH-A-TUB-001':(0.24,.30,33.5, 0, 0),
'KH-A-STR-001':(0.28,.32, 30.0, 0, .05),'KH-A-SEC-001':(0.36,.32, 24.0, 0, .05),'KH-A-STR-003':(0.44,.32, 15.5, 0, 0),
'KH-A-GLS-001':(0.52,.34, 0.0, 13.5, 0),'KH-A-GLS-002':(0.50,.34, 0.0, 10.5, 0),
'GAL':(0.60,.30, 9.0, 0, 0),'KH-A-STR-002':(0.66,.28, 4.0, 0, 0),'KH-A-STR-004':(0.68,.26, 1.6, 0, 0),
'ENT':(0.68,.30, 0.0, 0, 0),'INT':(0.70,.28, 0.0, 0, 0),'KH-A-BAS-001':(0.72,.28, 0.0, 0, 0),'KH-A-BAS-002':(0.72,.28,-5.0, 0, 0)}
def rule(e): return RULE.get(e['item']) or RULE[e['sys']]
def smooth(x): x=np.clip(x,0,1); return x*x*x*(x*(x*6-15)+10)
def offset(e,T):
    s,l,dz,out,fan=rule(e); c=e['c']; d=.07*(np.clip(c[0],-H,H)+H)/(2*H) if e['sys'] in('PV','SEC','STR') else 0
    p=float(smooth((T*1.0-s-d)/(l-.07 if l>.1 else l))) if T<1 else 1.
    o=np.array([0,c[1]*fan,dz],float)
    if out:
        w=e['tag']; o+=out*np.array({'W':(-1,0,0),'E':(1,0,0),'S':(0,-1,0),'N':(0,1,0)}[w])
    if e['sys']=='ENT': o+=np.array([-12.,0,0])
    return o*p
