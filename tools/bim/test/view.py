# raw picture + the names drawn over it -> png
import sys,json,re,numpy as np
from PIL import Image,ImageDraw,ImageFont
font=ImageFont.truetype("/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",13)
for n in sys.argv[1:]:
    d=json.load(open(n+'.tags.json')); W,H=d['W'],d['H']; s=d.get('SS',1); a=np.fromfile(n+'.raw',np.uint8).reshape(H*s,W*s,4)[::-1].astype(float); a=a.reshape(H,s,W,s,4).mean((1,3)); al=a[...,3:]/255; y,x=np.mgrid[0:H,0:W]; r=np.hypot((x/W-.62)/1.2,(y/H-.3)/.7)[...,None]; c=[np.array(v,float) for v in((56,72,80),(38,51,58),(22,33,39),(12,21,26))]; bg=np.where(r<.34,c[0]+(c[1]-c[0])*r/.34,np.where(r<.66,c[1]+(c[2]-c[1])*(r-.34)/.32,c[2]+(c[3]-c[2])*np.clip((r-.66)/.34,0,1)))
    im=Image.fromarray((a[...,:3]+bg*(1-al)).clip(0,255).astype(np.uint8)); g=ImageDraw.Draw(im)
    for p,o in d['lines']:
        if float(o or 1)>.3:
            q=re.findall(r'[-\d.]+',p); pts=[(float(q[0]),float(q[1]))]; 
            if 'h' in p: pts.append((pts[0][0]+float(q[2]),pts[0][1])); q=q[1:]
            pts.append((float(q[2]),float(q[3]))); g.line(pts,fill=(220,235,236))
    for m in d['marks']:
        t=re.findall(r'translate\(([-\d.]+)px, ?([-\d.]+)px\)',m['s']); 
        if not t or 'off' in m['c'] or (m['o'] and float(m['o'])<.3): continue
        X,Y=map(float,t[0])
        if 'stem' in m['c']: h=float((m['h'] or '0').replace('px','')); g.line([(X,Y),(X,Y-h)],fill='white'); g.ellipse([X-4,Y-4,X+4,Y+4],fill='white'); continue
        w=g.textlength(m['t'],font=font)+18; 
        if 'pin' in m['c'] or 'dim' in m['c']: X-=w/2; Y-=12
        else: Y+=6
        g.rounded_rectangle([X,Y,X+w,Y+24],12,fill=(20,40,48),outline=(150,170,175)); g.text((X+9,Y+4),m['t'],font=font,fill='white')
    im.save(n+'.png')
