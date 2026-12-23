# Pulls the full template list out of this session's log, then downloads the chosen pieces.
import json,glob,os,re,subprocess,sys
L=glob.glob('/Users/saitec/.claude/projects/-Users-saitec-Claude/01aec393*.jsonl')[0]
items={}
def walk(o):
    if isinstance(o,dict):
        if 'templateId' in o and 'outputs' in o: 
            k=o['templateId']; items[k]={**items.get(k,{}),**o}
        for v in o.values(): walk(v)
    elif isinstance(o,list):
        for v in o: walk(v)
    elif isinstance(o,str) and 'templateId' in o:
        i=o.find('{')
        try: walk(json.loads(o[i:]))
        except Exception: pass
for line in open(L):
    if 'templateId' in line: walk(json.loads(line))
json.dump(items,open('tools/templates.json','w'),indent=1)
print(len(items),'templates')
