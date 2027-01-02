# step 2 of 2, see replay.cjs: python3 replay.py calls.json out.png cols sea.png veil.png|- : plays the written-down calls on a real OpenGL ES 3 program and checks for an error after each one
import sys,json,base64,ctypes,numpy as np
from eglctx import G; from PIL import Image,ImageDraw
calls=json.load(open(sys.argv[1])); cols=int(sys.argv[3]); sea=Image.open(sys.argv[4]).convert('RGBA'); veil=Image.open(sys.argv[5]).convert('RGBA') if sys.argv[5]!='-' else None
obj={}; flip=False; unit=0; size=None; ims=[]; errs=0; stats={}
T={'Float32Array':'<f4','Uint16Array':'<u2','Uint8Array':'u1','Int32Array':'<i4'}
def dec(v):
    if isinstance(v,dict):
        if 'b' in v: return np.frombuffer(base64.b64decode(v['d']),T[v['b']]).copy()
        if 'g' in v: return obj[v['g']]
    return v
def target(w,h):
    fb=G.glGenFramebuffers(2); r=G.glGenRenderbuffers(3)
    for i,(fm,n) in enumerate([(G.GL_RGBA8,4),(G.GL_DEPTH_COMPONENT24,4),(G.GL_RGBA8,0)]):
        G.glBindRenderbuffer(G.GL_RENDERBUFFER,r[i]); G.glRenderbufferStorageMultisample(G.GL_RENDERBUFFER,n,fm,w,h) if n else G.glRenderbufferStorage(G.GL_RENDERBUFFER,fm,w,h)
    G.glBindFramebuffer(G.GL_FRAMEBUFFER,fb[1]); G.glFramebufferRenderbuffer(G.GL_FRAMEBUFFER,G.GL_COLOR_ATTACHMENT0,G.GL_RENDERBUFFER,r[2])
    G.glBindFramebuffer(G.GL_FRAMEBUFFER,fb[0]); G.glFramebufferRenderbuffer(G.GL_FRAMEBUFFER,G.GL_COLOR_ATTACHMENT0,G.GL_RENDERBUFFER,r[0]); G.glFramebufferRenderbuffer(G.GL_FRAMEBUFFER,G.GL_DEPTH_ATTACHMENT,G.GL_RENDERBUFFER,r[1]); return fb
snaps=sum(c[0]=='SNAP' for c in calls); ci=[i for i,c in enumerate(calls)]
# draw only the last picture before each snap, but run everything else
keep=set(); last=None
for i,c in enumerate(calls):
    if c[0]=='viewport': last=i
    if c[0]=='SNAP': keep.add(last)
skip=False
for i,(n,r,a) in enumerate(calls):
    stats[n]=stats.get(n,0)+1
    if n=='viewport': skip=i not in keep
    if n=='SNAP':
        w,h=size; G.glBindFramebuffer(G.GL_READ_FRAMEBUFFER,fb[0]); G.glBindFramebuffer(G.GL_DRAW_FRAMEBUFFER,fb[1]); G.glBlitFramebuffer(0,0,w,h,0,0,w,h,G.GL_COLOR_BUFFER_BIT,G.GL_NEAREST); G.glBindFramebuffer(G.GL_READ_FRAMEBUFFER,fb[1]); px=np.frombuffer(G.glReadPixels(0,0,w,h,G.GL_RGBA,G.GL_UNSIGNED_BYTE),np.uint8).reshape(h,w,4)[::-1].astype(float); G.glBindFramebuffer(G.GL_FRAMEBUFFER,fb[0])
        al=px[:,:,3:]/255; base=np.array(sea.resize((w,h)))[:,:,:3].astype(float); im=Image.fromarray(np.clip(px[:,:,:3]+base*(1-al),0,255).astype('uint8')); ImageDraw.Draw(im).text((6,6),f'{a[0]} {w}x{h}',fill='white'); ims.append(im); continue
    if skip and n in('drawElements','drawArrays','clear'): continue
    A=[dec(v) for v in a]; f=getattr(G,'gl'+n[0].upper()+n[1:],None)
    if n=='createBuffer': obj[r]=G.glGenBuffers(1)
    elif n=='createTexture': obj[r]=G.glGenTextures(1)
    elif n=='createVertexArray': obj[r]=G.glGenVertexArrays(1)
    elif n in('createProgram','createShader'): obj[r]=f(*A)
    elif n=='compileShader':
        f(*A)
        if not G.glGetShaderiv(A[0],G.GL_COMPILE_STATUS): print('SHADER',G.glGetShaderInfoLog(A[0]).decode()); sys.exit(1)
    elif n=='linkProgram':
        f(*A)
        if not G.glGetProgramiv(A[0],G.GL_LINK_STATUS): print('LINK',G.glGetProgramInfoLog(A[0]).decode()); sys.exit(1)
    elif n in('getProgramParameter','getExtension'): pass
    elif n=='getUniformLocation':
        obj[r]=G.glGetUniformLocation(*A)
        if obj[r]<0: print('unused uniform',A[1])
    elif n=='bufferData': G.glBufferData(A[0],A[1].nbytes,A[1],A[2])
    elif n=='vertexAttribPointer': G.glVertexAttribPointer(*A[:5],ctypes.c_void_p(A[5]))
    elif n=='drawElements': G.glDrawElements(*A[:3],ctypes.c_void_p(A[3]))
    elif n=='pixelStorei': flip=A[1]
    elif n=='activeTexture': unit=A[0]-G.GL_TEXTURE0; f(*A)
    elif n=='texImage2D':
        if len(A)==6:
            w,h=A[5]['c']; src=veil if unit==2 else sea; im=np.array(src.resize((w,h),Image.LANCZOS)) if src else np.zeros((h,w,4),np.uint8); im=im[::-1].copy() if flip else im; G.glTexImage2D(A[0],A[1],A[2],w,h,0,A[3],A[4],im.tobytes()); print('texture',unit,w,h,'flip',flip)
        else: G.glTexImage2D(*A[:8],A[8].tobytes()); print('texture',unit,A[3],A[4])
    elif n.startswith('uniformMatrix'): f(A[0],1,A[1],A[2])
    elif n=='uniform4fv': f(A[0],len(A[1])//4,A[1])
    elif n=='viewport':
        if size!=(A[2],A[3]): size=(A[2],A[3]); fb=target(*size)
        f(*A)
    else: f(*A)
    e=G.glGetError()
    if e: errs+=1; print('ERROR',hex(e),n,i); 
    if errs>8: break
print('errors',errs,'|',' '.join(f'{k}:{v}' for k,v in stats.items()))
if ims:
    W=max(i.size[0] for i in ims); H=max(i.size[1] for i in ims); s=Image.new('RGB',(W*cols,H*-(-len(ims)//cols)))
    for i,m in enumerate(ims): s.paste(m,((i%cols)*W,(i//cols)*H))
    s.save(sys.argv[2]); print(s.size)
