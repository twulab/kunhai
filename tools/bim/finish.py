"""a finished picture -> webp for the page. The tail's lamps get a soft shine, as a camera would see it."""
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
n=sys.argv[1]; import os
p=max((q for q in(f'/home/user/work/stills/{n}.png',f'/home/user/work/stills/{n}.jpg') if os.path.exists(q)),key=os.path.getmtime); a=np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255; W=a.shape[1]/1920
if n=='whale':                                                           # the seams between two lawns are not part of the design: hairlines on grass are closed
    from scipy.ndimage import maximum_filter,minimum_filter
    c=minimum_filter(maximum_filter(a,(9,9,1)),(9,9,1)); H_=a.shape[0]; lawn=np.median(a[int(.84*H_):int(.9*H_),int(.45*a.shape[1]):int(.6*a.shape[1])].reshape(-1,3),0); flat=np.abs(c-lawn).max(2)<.03; grass=minimum_filter(flat,15); m=gaussian_filter((grass&(a.mean(2)<c.mean(2)-.02)).astype(np.float32),.8)[...,None]; a=a*(1-m)+gaussian_filter(c,(2,2,0))*m
if n in('t-closed','t-open','whale'):
    r,g,b=a[...,0],a[...,1],a[...,2]; m=np.clip((g-r-.10)*4,0,1)*np.clip((b-r-.12)*4,0,1)*np.clip((b-.45)*3,0,1); L=a*m[...,None]; k=.5 if n=='whale' else 1.
    glow=sum(gaussian_filter(L,(s*W,s*W,0))*w for s,w in((3,1.1),(9,1.3),(26,1.2)))*k; a=1-(1-a)*(1-np.clip(glow,0,.9))
a=a+np.random.default_rng(1).normal(0,.9/255,a.shape[:2])[...,None]      # a breath of grain, so that the dark background shows no steps
Image.fromarray((a*255+.5).clip(0,255).astype(np.uint8)).save(f'/home/user/work/site/stills/{n}.webp',quality=91,method=6)
if n=='whale': Image.fromarray((a*255+.5).clip(0,255).astype(np.uint8)).resize((1280,720),Image.LANCZOS).save('/home/user/work/site/stills/whale-s.webp',quality=78,method=6)
