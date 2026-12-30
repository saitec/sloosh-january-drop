from PIL import Image; import glob,json,os
o={}
for f in sorted(glob.glob('media/*.webp')):
    k=os.path.basename(f)[:-5]; i=Image.open(f).convert('RGB').resize((40,40))
    px=[i.getpixel((x,y)) for y in range(40) for x in (0,1,2,37,38,39)]
    c=[sum(p[j] for p in px)/len(px) for j in range(3)]; m=max(c) or 1; s=min(1,.42*255/m)
    o[k]='%02x%02x%02x'%tuple(round(v*s) for v in c)
open('grounds.js','w').write('/* The flat colour behind each picture when it is open: its own edge, darkened. Made by tools/ground.py. */\nwindow.GROUNDS='+json.dumps(o,separators=(',',':'))+';\n'); print(len(o),o.get('hoodie'))
