# an OpenGL ES 3 program without a window or a graphics card (Mesa, EGL surfaceless)
import os,ctypes
os.environ['EGL_PLATFORM']='surfaceless'; os.environ['PYOPENGL_PLATFORM']='egl'; os.environ.setdefault('LIBGL_ALWAYS_SOFTWARE','1')
import OpenGL; OpenGL.ERROR_LOGGING=False
from OpenGL import EGL; import OpenGL.GLES3 as G
L=ctypes.CDLL('libEGL.so.1'); L.eglGetPlatformDisplay.restype=ctypes.c_void_p; L.eglGetPlatformDisplay.argtypes=[ctypes.c_uint,ctypes.c_void_p,ctypes.c_void_p]
d=ctypes.cast(L.eglGetPlatformDisplay(0x31DD,None,None),EGL.EGLDisplay); a=ctypes.c_long();b=ctypes.c_long(); EGL.eglInitialize(d,a,b); EGL.eglBindAPI(EGL.EGL_OPENGL_ES_API)
cfg=(EGL.EGLConfig*1)(); num=ctypes.c_long(); EGL.eglChooseConfig(d,(EGL.EGLint*9)(EGL.EGL_SURFACE_TYPE,0,EGL.EGL_RENDERABLE_TYPE,0x40,EGL.EGL_RED_SIZE,8,EGL.EGL_NONE,0,0),cfg,1,num)
ctx=EGL.eglCreateContext(d,cfg[0],EGL.EGL_NO_CONTEXT,(EGL.EGLint*3)(EGL.EGL_CONTEXT_CLIENT_VERSION,3,EGL.EGL_NONE)); EGL.eglMakeCurrent(d,EGL.EGL_NO_SURFACE,EGL.EGL_NO_SURFACE,ctx)
print(G.glGetString(G.GL_RENDERER).decode())
