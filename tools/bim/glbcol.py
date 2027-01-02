import json,struct,numpy as np
def load(path):
    b=open(path,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; d=json.loads(b[20:20+n]); off=28+n
    T={5123:np.uint16,5125:np.uint32,5126:np.float32,5121:np.uint8}; S={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def acc(k):
        a=d['accessors'][k]; v=d['bufferViews'][a['bufferView']]; s=S[a['type']]; ty=T[a['componentType']]; st=v.get('byteStride') or s*ty().nbytes; o=off+v.get('byteOffset',0)+a.get('byteOffset',0)
        raw=np.frombuffer(b,np.uint8,a['count']*st-(st-s*ty().nbytes),o)
        if st==s*ty().nbytes: x=raw.view(ty).reshape(-1,s)
        else: x=np.lib.stride_tricks.as_strided(raw,(a['count'],s*ty().nbytes),(st,1)).copy().view(ty).reshape(-1,s)
        return x if s>1 else x.ravel()
    out=[]; par={}
    for i,nd in enumerate(d['nodes']):
        for c in nd.get('children',[]): par[c]=i
    for i,nd in enumerate(d['nodes']):
        if 'mesh' not in nd: continue
        for p in d['meshes'][nd['mesh']]['primitives']:
            A=p['attributes']; P=acc(A['POSITION']).astype(float); C=acc(A['COLOR_0']) if 'COLOR_0' in A else None; I=acc(p['indices']).reshape(-1,3).astype(int) if 'indices' in p else np.arange(len(P)).reshape(-1,3)
            out.append(dict(id=nd['extras']['id'],name=nd['name'],P=P,C=C,I=I,mat=d['materials'][p['material']]['name'],root=d['nodes'][par[i]] if i in par else None))
    return out
