"""a finished picture -> webp for the page. The tail's lamps get a soft shine, as a camera would see it."""
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
n=sys.argv[1]; im=Image.open(f'/home/user/work/stills/{n}.jpg').convert('RGB'); a=np.asarray(im).astype(np.float32)/255; W=a.shape[1]/1920
if n in('t-closed','t-open','whale'):
    r,g,b=a[...,0],a[...,1],a[...,2]; m=np.clip((g-r-.10)*4,0,1)*np.clip((b-r-.12)*4,0,1)*np.clip((b-.45)*3,0,1); L=a*m[...,None]; k=.5 if n=='whale' else 1.
    glow=sum(gaussian_filter(L,(s*W,s*W,0))*w for s,w in((3,1.1),(9,1.3),(26,1.2)))*k; a=1-(1-a)*(1-np.clip(glow,0,.9))
Image.fromarray((a*255+.5).clip(0,255).astype(np.uint8)).save(f'/home/user/work/site/stills/{n}.webp',quality=90,method=6)
if n=='whale': Image.fromarray((a*255+.5).clip(0,255).astype(np.uint8)).resize((1280,720),Image.LANCZOS).save('/home/user/work/site/stills/whale-s.webp',quality=78,method=6)
