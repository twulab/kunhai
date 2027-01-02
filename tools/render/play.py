# python3 play.py out.bin prefix : replays the calls on Mesa (software OpenGL ES 3) and saves a picture at each MARK
import os,sys,json,ctypes,time,mmap
os.environ['EGL_PLATFORM']='surfaceless'; os.environ['PYOPENGL_PLATFORM']='egl'; os.environ.setdefault('LIBGL_ALWAYS_SOFTWARE','1')
import OpenGL; OpenGL.ERROR_CHECKING=False; OpenGL.ERROR_LOGGING=False
from OpenGL import EGL; import OpenGL.GLES3 as G
from PIL import Image
f,pre=sys.argv[1:3]; D=json.load(open(f+'.json')); W,H=D['W'],D['H']; B=open(f,'rb').read(); C=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/const.json'))
L=ctypes.CDLL('libEGL.so.1'); L.eglGetPlatformDisplay.restype=ctypes.c_void_p; L.eglGetPlatformDisplay.argtypes=[ctypes.c_uint,ctypes.c_void_p,ctypes.c_void_p]; d=ctypes.cast(L.eglGetPlatformDisplay(0x31DD,None,None),EGL.EGLDisplay); a=ctypes.c_long();b=ctypes.c_long(); EGL.eglInitialize(d,a,b); EGL.eglBindAPI(EGL.EGL_OPENGL_ES_API)
cfg=(EGL.EGLConfig*1)(); num=ctypes.c_long(); EGL.eglChooseConfig(d,(EGL.EGLint*9)(EGL.EGL_SURFACE_TYPE,0,EGL.EGL_RENDERABLE_TYPE,0x40,EGL.EGL_RED_SIZE,8,EGL.EGL_NONE,0,0),cfg,1,num)
ctx=EGL.eglCreateContext(d,cfg[0],EGL.EGL_NO_CONTEXT,(EGL.EGLint*3)(EGL.EGL_CONTEXT_CLIENT_VERSION,3,EGL.EGL_NONE)); EGL.eglMakeCurrent(d,EGL.EGL_NO_SURFACE,EGL.EGL_NO_SURFACE,ctx); print(G.glGetString(G.GL_RENDERER),G.glGetString(G.GL_VERSION))
def rb(fmt): r=G.glGenRenderbuffers(1); G.glBindRenderbuffer(G.GL_RENDERBUFFER,r); G.glRenderbufferStorageMultisample(G.GL_RENDERBUFFER,4,fmt,W,H); return r
def fbo(c,z=None):
    o=G.glGenFramebuffers(1); G.glBindFramebuffer(G.GL_FRAMEBUFFER,o); G.glFramebufferRenderbuffer(G.GL_FRAMEBUFFER,G.GL_COLOR_ATTACHMENT0,G.GL_RENDERBUFFER,c)
    if z: G.glFramebufferRenderbuffer(G.GL_FRAMEBUFFER,G.GL_DEPTH_ATTACHMENT,G.GL_RENDERBUFFER,z)
    return o
c=rb(G.GL_RGBA8); z=rb(G.GL_DEPTH_COMPONENT24); main=fbo(c,z); r1=G.glGenRenderbuffers(1); G.glBindRenderbuffer(G.GL_RENDERBUFFER,r1); G.glRenderbufferStorage(G.GL_RENDERBUFFER,G.GL_RGBA8,W,H); flat=fbo(r1); G.glBindFramebuffer(G.GL_FRAMEBUFFER,main); G.glBindRenderbuffer(G.GL_RENDERBUFFER,0)
h={}; bad=0; t0=time.time(); info={}
def arg(x):
    if isinstance(x,dict):
        if 'h' in x: return h.get(x['h'],0)
        if 'b' in x: return B[x['b']['o']:x['b']['o']+x['b']['n']]
        return None
    return x
NULL=ctypes.c_void_p(0)
import numpy as np
for call in D['calls']:
    k,A=call[0],call[1]; i=call[2] if len(call)>2 else None; raw=A; A=[arg(x) for x in A]
    try:
        if k=='MARK':
            print('%-14s %.1f s  error %s'%(A[0],time.time()-t0,G.glGetError()),flush=True)
            if A[0]=='setup': continue
            G.glBindFramebuffer(G.GL_READ_FRAMEBUFFER,main); G.glBindFramebuffer(G.GL_DRAW_FRAMEBUFFER,flat); G.glBlitFramebuffer(0,0,W,H,0,0,W,H,G.GL_COLOR_BUFFER_BIT,G.GL_NEAREST); G.glBindFramebuffer(G.GL_READ_FRAMEBUFFER,flat)
            px=G.glReadPixels(0,0,W,H,G.GL_RGBA,G.GL_UNSIGNED_BYTE); Image.frombytes('RGBA',(W,H),bytes(px)).transpose(Image.FLIP_TOP_BOTTOM).convert('RGB').save(pre+A[0]+'.png'); G.glBindFramebuffer(G.GL_FRAMEBUFFER,main)
        elif k=='createShader': h[i]=G.glCreateShader(A[0]); info[h[i]]=A[0]
        elif k=='createProgram': h[i]=G.glCreateProgram()
        elif k=='createBuffer': h[i]=int(G.glGenBuffers(1))
        elif k=='createTexture': h[i]=int(G.glGenTextures(1))
        elif k=='createFramebuffer': h[i]=int(G.glGenFramebuffers(1))
        elif k=='createRenderbuffer': h[i]=int(G.glGenRenderbuffers(1))
        elif k=='createVertexArray': h[i]=int(G.glGenVertexArrays(1))
        elif k=='createSampler': h[i]=int(G.glGenSamplers(1))
        elif k=='getUniformLocation': h[i]=G.glGetUniformLocation(A[0],A[1].encode())
        elif k=='getAttribLocation': h[i]=G.glGetAttribLocation(A[0],A[1].encode())
        elif k=='shaderSource': G.glShaderSource(A[0],A[1])
        elif k=='compileShader':
            G.glCompileShader(A[0]); 
            if not G.glGetShaderiv(A[0],G.GL_COMPILE_STATUS): bad+=1; print('SHADER',G.glGetShaderInfoLog(A[0])[:1500])
        elif k=='linkProgram':
            G.glLinkProgram(A[0])
            if not G.glGetProgramiv(A[0],G.GL_LINK_STATUS): bad+=1; print('LINK',G.glGetProgramInfoLog(A[0])[:800])
        elif k in('getShaderParameter','getProgramParameter'): pass
        elif k=='bufferData':
            if isinstance(A[1],(bytes,)): G.glBufferData(A[0],len(A[1]),A[1],A[2])
            else: G.glBufferData(A[0],A[1],None,A[2])
        elif k=='bufferSubData': G.glBufferSubData(A[0],A[1],len(A[2]),A[2])
        elif k=='vertexAttribPointer': G.glVertexAttribPointer(A[0],A[1],A[2],bool(A[3]),A[4],ctypes.c_void_p(A[5]))
        elif k=='vertexAttribIPointer': G.glVertexAttribIPointer(A[0],A[1],A[2],A[3],ctypes.c_void_p(A[4]))
        elif k in('drawElements','drawElementsInstanced'): getattr(G,'gl'+k[0].upper()+k[1:])(A[0],A[1],A[2],ctypes.c_void_p(A[3]),*A[4:])
        elif k.startswith('uniform'):
            if A[0] in(-1,0) and raw[0] is None: continue
            if A[0]==-1: continue
            n='gl'+k[0].upper()+k[1:]
            if k.startswith('uniformMatrix'):
                v=np.frombuffer(A[2],'<f4') if isinstance(A[2],bytes) else np.array(A[2],'<f4'); m=int(k[13]); getattr(G,n)(A[0],len(v)//(m*m),bool(A[1]),v)
            elif k.endswith('v'):
                v=np.frombuffer(A[1],'<f4' if 'f' in k else '<i4') if isinstance(A[1],bytes) else np.array(A[1],'<f4' if 'f' in k else '<i4'); getattr(G,n)(A[0],len(v)//int(k[7]),v)
            else: getattr(G,n)(*A)
        elif k=='bindFramebuffer': G.glBindFramebuffer(A[0],main if A[1] is None else A[1])
        elif k.startswith('bind'): getattr(G,'gl'+k[0].upper()+k[1:])(*[0 if x is None else x for x in A])
        elif k=='texImage2D':
            if len(A)==9: G.glTexImage2D(*A[:8],A[8])
            else: print('image texture skipped')
        elif k=='drawBuffers': G.glDrawBuffers(len(A[0]),A[0])
        elif k in('pixelStorei',) and A[0]>0x9000: pass
        elif k.startswith('delete'): pass
        else: getattr(G,'gl'+k[0].upper()+k[1:])(*[0 if x is None else x for x in A])
    except Exception as e: bad+=1; print('!!',k,[x if not isinstance(x,bytes) else len(x) for x in A][:9],repr(e)[:200]) if bad<25 else None
print('problems',bad,'%.1f s'%(time.time()-t0))
