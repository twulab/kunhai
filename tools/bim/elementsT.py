"""The kinetic tail, from the design model of the tail (鯨尾_模型.glb, one node for every part). 28 m was decided on 2027-01-02. The model is drawn 24 m wide;
another size: change SPAN, then run bake.py T and web.py T (and bake.py G, web.py G for its shade on the whole site)."""
import sys; sys.path.insert(0,'/home/user/work/b')
import os,re,numpy as np
from glbtree import load
from comps import weld,comps
GLB=os.environ.get('TAIL','/home/user/work/b/tail-24.glb')   # a copy of 鯨尾_模型.glb
AT=np.array([135.8,78.7,.10])              # where the middle of its base stands in the site's metres (the design's own figure)
SPAN=float(os.environ.get('SPAN',28)); K=SPAN/24   # the tail, its base and the fence around it grow from the middle of the base; bicycles and swing stay as they are
A,B=np.array([-.51,.20,5.4])*K,np.array([1.26,-.49,12.4])*K   # the two joints
R=np.array([.766,.643,0]); V=np.array([.366,.930,0])     # to the right in the page's picture; the tail's own sideways direction
MAT={'地坪':'pave','編織管':'steel','金屬灰':'plate','配重鋼':'iron','碳黑':'dark','工程紅':'paint','建築白':'enamel','光點':'led','植栽':'foliage','安全地墊':'asphalt'}
# start, length, then the way it goes
MV={'FLK-L':(0,.34,*(V*3.2+[0,0,13])),'FLK-R':(0,.34,*(V*-3.2+[0,0,13])),'FLK-003':(.02,.34,0,0,9.6),'LED-003':(0,.34,0,0,19),'FLK-004':(.10,.32,0,0,7.2),'JNT-B':(.20,.3,0,0,4.6),'PED-002':(.28,.34,*(R*8.5+[0,0,2.2])),'LED-002':(.28,.34,*(R*12.5+[0,0,2.2])),
    'STR-002':(.38,.3,0,0,2.3),'ROD':(.38,.3,*(R*2.6+[0,0,2.3])),'JNT-A':(.46,.3,0,0,1.1),'DRV':(.46,.3,*(R*2.4+[0,0,1.1])),'SPG':(.46,.3,*(R*-2.2+[0,0,1.1])),'CWT':(.52,.32,*(R*5.4+[0,0,-.9])),'PED-001':(.56,.34,*(R*-9.5+[0,0,1.6])),'LED-001':(.56,.34,*(R*-9.5+[0,0,7.4])),'FND':(.62,.3,*(R*-9.5)),'STR-001':(.64,.2,0,0,0)}
def key(n):
    if n=='FLK-001': return 'FLK-L'
    if n=='FLK-002': return 'FLK-R'
    for k in MV:
        if n.startswith(k): return k
    return None
SIDE=V
def octa(V,T):
    """points of light: every little ball becomes eight triangles"""
    l=comps(V,T); Vs=[];Ts=[];n=0
    for c in np.unique(l):
        q=V[np.unique(T[l==c])]; m=(q.min(0)+q.max(0))/2; r=(q.max(0)-q.min(0)).max()/2; Vs.append(m+r*np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])); Ts.append(n+np.array([[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]])); n+=6
    return np.concatenate(Vs),np.concatenate(Ts)
def tail():
    E=[]
    L=list(load(GLB)); f=np.concatenate([p['P']@SIDE for p in L if 'FLK-00' in p['name']]); own=np.ptp(f); global KM; KM=SPAN/own; print('model span',round(float(own),2))
    for p in L:
        m=re.match(r'KH-(?:T-)?([A-Z]+-[A-Z0-9]+)(?:_預留)?_?(.*)',p['name']); code=m.group(1); rest=m.group(2); mat=p['mat'].replace('KH-T ','')
        if code.startswith('SITE') or 'B4' in code and '線' not in rest and '地墊' not in rest: pass
        V,T=weld(p['P'],p['I'],2e-3); w='led' if mat.startswith('光纜') else MAT[mat]
        if mat=='光點': V,T=octa(V,T)
        if re.search(r'SWG|LED-1S|-S1',p['name']): V=V+[.45,0,0]      # the swing stands .45 m further east than in the design file, as on the site: the restaurant's terrace would touch its frame
        if code.startswith('SAF'): V=V*[KM,KM,1]
        elif not code.startswith(('BIK','SWG','SITE','LED-1B','LED-1S')) and rest not in('地墊','安全線'): V=V*KM
        g=0
        if code.startswith(('PED-002','STR-002','LED-002','JNT-B01','ROD','JNT-A03')): g=1
        if code.startswith(('FLK','LED-003','JNT-B02','JNT-B03','JNT-B04')): g=2
        if code.startswith(('CWT-002','JNT-A02')): g=3
        if code.startswith('CWT-001'): g=1
        item='T.'+('LED-1' if re.match('LED-1[BS]',code) else 'PAD' if rest in('地墊','安全線') else re.sub(r'(BIK|SWG)-.*',r'\1',code)); tag=re.sub(r'.*-(B\d|S\d)$',r'\1',code) if re.search(r'-(B\d|S\d)$',code) else ''
        e=dict(sys='T',item=item,tag=tag,mat=w,V=V,T=T,uv=None,g=g,code=code)
        if w=='paint': e['rgb']=(.60,.012,.018)
        if w=='foliage': e['rgb']=(.10,.15,.11)
        c=(V.min(0)+V.max(0))/2; k=key(code)
        if k: e['mv']=(*MV[k][:2],*[x*K for x in MV[k][2:]])
        elif item in('T.BIK','T.SWG'): n=np.hypot(c[0],c[1]); e['mv']=(.66,.3,c[0]/n*2.5,c[1]/n*2.5,.9)
        elif code.startswith('SAF'): e['mv']=(.70,.3,0,0,0)
        else: e['mv']=(.70,.3,0,0,0)
        u,inv=np.unique(T,return_inverse=True); e['V']=V[u]; e['T']=inv.reshape(-1,3); e['c']=c; e['s']=V.max(0)-V.min(0); E.append(e)
    return E,AT
def smooth(x): x=np.clip(x,0,1); return x*x*x*(x*(x*6-15)+10)
def offT(e,t): s,l,*d=e['mv']; return np.array(d)*(float(smooth((t-s)/l)) if t<1 else 1.)
if __name__=='__main__':
    E,_=tail(); print(len(E),sum(len(e['T']) for e in E)); 
    from collections import Counter
    print(Counter(e['item'] for e in E))
