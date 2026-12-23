import json,re,sys,glob
T='/Users/saitec/.claude/projects/-Users-saitec-Claude/01aec393-df2b-4e02-8594-c00e4aaee380.jsonl'
ids=dict(popup='817bc7c9',chalk='ed3886d2',dancer='a9e31379',freeze='e733e571',ferry='fbafafff',coupe='bacd58b5',clay='caa28ba2',fisheye='dcb3f1d1',rainy='69f9b598',horse='5a47ee72',orbit='31ba65e2',toy='9a3787cf',rings='ba351412',alpine='970065e4',pixelfood='0693b84e',ribbon='a5feb6fd',stairs='2a658bd5',sequin='4b9e702f')
texts=[]
for l in open(T):
    try:d=json.loads(l)
    except: continue
    m=d.get('message') or {}
    if isinstance(m.get('content'),list):
        for b in m['content']:
            if b.get('type')=='tool_result':
                c=b.get('content')
                if isinstance(c,str): texts.append(c)
                elif isinstance(c,list): texts+= [x['text'] for x in c if isinstance(x,dict) and x.get('type')=='text']
for f in glob.glob(T[:-6]+'/tool-results/*.txt'): texts.append(open(f).read())
out={}
for t in texts:
    if '"recipe"' not in t: continue
    try:j=json.loads(t)['template']
    except Exception: continue
    for k,i in ids.items():
        if j['templateId'].startswith(i):
            r=j['recipe'];c=r.get('modelConfig',{})
            out[k]=dict(id=j['templateId'],title=j['title'],model=j['model'],by=j['creator']['name'],used=j['recreates'],published=j.get('publishedAt'),prompt=r['prompt'],secs=c.get('duration'),res=c.get('resolution'),ratio=c.get('aspectRatio'),audio=c.get('generateAudio'),refs=len(r.get('references') or []))
json.dump(out,open(sys.argv[1],'w'),indent=1,ensure_ascii=False)
print('missing',[k for k in ids if k not in out])
for k,v in out.items(): print(k,v['title'],v['model'],v['used'],v['published'],v['secs'],v['res'],v['ratio'],v['refs'],len(v['prompt']), len(re.findall(r'^SHOT \d+',v['prompt'],re.M)))
# space descriptions
for sid in ['sp_6d9ec36d','sp_32776267','sp_3ad3c6c3','sp_5a80afdd','sp_54d32567']:
    best=None
    for t in texts:
        for m in re.finditer(sid,t):
            seg=t[max(0,m.start()-200):m.start()+900]
            if 'escription' in seg: best=seg;break
        if best:break
    print('\n##',sid,best)
