"""glTF with a node tree -> list of parts in metres, z up."""
import json,struct,numpy as np
def quat(q): x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def load(path):
    b=open(path,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; d=json.loads(b[20:20+n]); off=28+n; T={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; S={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
    def acc(k):
        a=d['accessors'][k]; v=d['bufferViews'][a['bufferView']]; s=S[a['type']]; ty=np.dtype(T[a['componentType']]); st=v.get('byteStride') or s*ty.itemsize; o=off+v.get('byteOffset',0)+a.get('byteOffset',0)
        if st==s*ty.itemsize: x=np.frombuffer(b,ty,a['count']*s,o).reshape(-1,s)
        else: x=np.stack([np.frombuffer(b,ty,s,o+i*st) for i in range(a['count'])])
        return x
    out=[]
    def walk(i,M):
        nd=d['nodes'][i]; L=np.eye(4)
        if 'matrix' in nd: L=np.array(nd['matrix'],float).reshape(4,4).T
        else:
            L[:3,:3]=quat(nd.get('rotation',[0,0,0,1]))*np.array(nd.get('scale',[1,1,1])); L[:3,3]=nd.get('translation',[0,0,0])
        W=M@L
        if 'mesh' in nd:
            for p in d['meshes'][nd['mesh']]['primitives']:
                P=acc(p['attributes']['POSITION']).astype(float); P=P@W[:3,:3].T+W[:3,3]; I=acc(p['indices']).reshape(-1,3).astype(int) if 'indices' in p else np.arange(len(P)).reshape(-1,3); m=d['materials'][p['material']] if 'material' in p else {}; pb=m.get('pbrMetallicRoughness',{})
                out.append(dict(name=nd['name'],P=np.stack([P[:,0],-P[:,2],P[:,1]],1),I=I,mat=m.get('name'),col=pb.get('baseColorFactor'),metal=pb.get('metallicFactor',1),rough=pb.get('roughnessFactor',1),em=m.get('emissiveFactor'),skin='skin' in nd,parent=None))
        elif nd.get('name','').startswith(('A_','B_','B2','ROD','C_','ROOT')): print('pivot',nd['name'],(W[:3,3][0].round(2),-W[:3,3][2].round(2),W[:3,3][1].round(2)))
        for c in nd.get('children',[]): walk(c,W)
    for r in d['scenes'][d.get('scene',0)]['nodes']: walk(r,np.eye(4))
    return out
if __name__=='__main__':
    L=load('/mnt/project-files/kunhai/2027-01-02-鯨尾人力互動/鯨尾_模型.glb'); print(sum(len(x['I']) for x in L))
    for x in L: print(x['name'],len(x['I']),x['mat'],[round(c,2) for c in x['col'] or []],x['metal'],round(x['rough'],2),x['em'],x['P'].min(0).round(1),x['P'].max(0).round(1),x['skin'])
