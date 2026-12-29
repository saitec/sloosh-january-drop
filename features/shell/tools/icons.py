"""Adds Lucide icons (ISC) to shell/icons.js:  python3 tools/icons.py name=lucide-name ..."""
import json,re,sys,urllib.request,pathlib
f=pathlib.Path(__file__).parent.parent/'site/shell/icons.js'; t=f.read_text()
for a in sys.argv[1:]:
    n,l=a.split('=')
    if f'"{n}":' in t: continue
    s=urllib.request.urlopen(f'https://unpkg.com/lucide-static@0.468.0/icons/{l}.svg').read().decode()
    inner=' '.join(re.search(r'<svg[^>]*>(.*)</svg>',s,re.S).group(1).split()).replace(' />','/>')
    t=t.replace('\n};',f',\n "{n}": {json.dumps(inner)}\n}};',1).replace('",,','",').replace(',\n,',',\n')
    print(n)
f.write_text(t)
