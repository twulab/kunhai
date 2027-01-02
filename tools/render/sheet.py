import sys
from PIL import Image
out,cols,*L=sys.argv[1:]; cols=int(cols); I=[Image.open(f) for f in L]; w,h=I[0].size; W=Image.new('RGB',(w*cols,h*((len(I)+cols-1)//cols)))
for i,a in enumerate(I): W.paste(a,(i%cols*w,i//cols*h))
if W.width>1900: W=W.resize((1900,int(W.height*1900/W.width)))
W.save(out,quality=88)
