"""python sheet.py out.jpg cols width files..."""
import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]; rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]
s=Image.new('RGB',(cols*(w+8),sum(max(i.height for i in r)+8 for r in rows)),'#888'); y=0
for r in rows:
    for x,i in enumerate(r): s.paste(i,(x*(w+8),y))
    y+=max(i.height for i in r)+8
s.save(out)
