"""Restaurant A as named parts, metres, Z up, origin = P0 (80.5, 83.964, 1.0) of the A1-02 site model."""
import json,base64,struct,numpy as np
R='/home/claude/kunhai/'
O=np.array([80.5,83.9642,1.0])
def glb(path):
    b=open(path,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; d=json.loads(b[20:20+n]); off=28+n
    T={5123:np.uint16,5125:np.uint32,5126:np.float32,5121:np.uint8}; S={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def acc(k):
        a=d['accessors'][k]; v=d['bufferViews'][a['bufferView']]; s=S[a['type']]
        x=np.frombuffer(b,T[a['componentType']],a['count']*s,off+v.get('byteOffset',0)+a.get('byteOffset',0)); return x.reshape(-1,s) if s>1 else x
    out={}
    for nd in d['nodes']:
        if 'mesh' not in nd: continue
        t=np.array(nd.get('translation',[0,0,0]),np.float32)
        for p in d['meshes'][nd['mesh']]['primitives']:
            P=acc(p['attributes']['POSITION'])+t
            N=acc(p['attributes']['NORMAL']); uv=acc(p['attributes']['TEXCOORD_0']) if 'TEXCOORD_0' in p['attributes'] else None
            I=acc(p['indices']).reshape(-1,3).astype(np.int64)
            conv=lambda v:np.stack([v[:,0],-v[:,2],v[:,1]],1)
            out[nd['name']]=(conv(P),conv(N),I,uv)
    return out
def zoneA():
    g=json.load(open('/home/user/work/A.json')); out=[]
    for gi,x in enumerate(g):
        b=np.frombuffer(base64.b64decode(x['data']),np.uint8).reshape(-1,16)
        P=b[:,:12].copy().view(np.float32).reshape(-1,3)-O; C=b[:,12:15].reshape(-1,3,3)[:,0]
        for u in np.unique(C,axis=0):
            t=(C==u).all(1); out.append((gi,x['kind'],x['layer'],tuple(int(v) for v in u),P.reshape(-1,3,3)[t].reshape(-1,3).copy()))
    return out
