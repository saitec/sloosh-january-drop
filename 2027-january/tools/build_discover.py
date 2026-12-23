"""Builds site/discover.js: the Discover films, the models and what they can do, and the cut points and filmstrips every timeline uses.
Films are Sloosh's own published templates. Model facts come from Sloosh's live model list, read 23 Dec 2026."""
import json,re,colorsys
from PIL import Image
P='/Users/saitec/Claude/sloosh-front/'; M=P+'site/media/'
V=json.load(open('/Users/saitec/.claude/projects/-Users-saitec-Claude/01aec393-df2b-4e02-8594-c00e4aaee380/tool-results/toolu_01N2VQXtpL72HT6SFfa936tD.txt'))['models']['models']
# length, cuts and shape, measured
F={}
for l in open(P+'tools/films.txt'):
    a,c=l.strip().split('|'); k,m=a.split(); w,h,d=m.split(',')[:3]; d=float(d)
    cuts=[0]
    for t in map(float,c.split()):
        if t-cuts[-1]>.45 and d-t>.4: cuts.append(round(t,2))
    F[k]=dict(secs=round(d,2),ratio=round(int(w)/int(h),4),cuts=cuts)
f=lambda k,id,name,line,kinds,day,model='HappyWan',used=0:dict(k=k,id=id,name=name,title=name,line=line,kinds=kinds,by='Tanish',model=model,used=used,published=day,type='recipe',video=True,out=[k],ratio=F[k]['ratio'],secs=round(F[k]['secs']),shape={1.7778:'16:9'}.get(F[k]['ratio'],'9:16' if F[k]['ratio']<.6 else '4:3'))
films=[
f('portal','00ca5e36-39b0-4048-a530-eb18a32c50bd','The red briefcase','One chase runs through a saloon, a space station and an opera.',['Motion'],'2026-12-08'),
f('montage','d170efa9-c4dc-45fb-82d2-3197dd4ca9ee','Six places, one move','Every cut carries the last movement into a new place.',['Motion'],'2026-12-08'),
f('lamp','8884470e-4ef5-4cf9-be0c-60f8e94621d0','The lamplighter','A girl, a bridge and something that eats light.',['Motion','Handmade'],'2026-12-08',used=1),
f('race','0a24749c-046c-4c45-8498-3246d7241e2f','City-wide race','Toy-bright cars, a wrecking ball and a stone giant.',['Motion'],'2026-12-08'),
f('jazz','ad780e3c-6e1a-48d7-8d6f-259fb67ab888','Jazz in flat shapes','A club painted in five colours, in time with the band.',['Motion','Handmade'],'2026-12-08'),
f('noodle','6391086b-c08b-4254-bd11-fbadde3dfbf6','Noodles by bicycle','A summer delivery through a town drawn by hand.',['Motion','Food','Handmade'],'2026-12-08'),
f('puppets','1d7acd98-2e03-4a7f-ba8c-dec62b02e6b3','Two wooden fighters','A workbench duel, with real-looking shavings.',['Motion','Handmade'],'2026-12-08'),
f('granny','021a5397-3bbe-4a10-8275-da31a33d02d0','Tea, then ninjas','She never puts the cup down.',['Motion'],'2026-12-08',used=1),
f('parkour','b650dd49-95bd-47e3-8a58-f7994006e1ea','Pizza by rooftop','The delivery takes the high road.',['Motion','Food'],'2026-12-08'),
f('keeper','69e8faea-1454-4f52-994c-7a7187f5406c','Floor nine needs cleaning','One housekeeper, one hallway, no mess left.',['Motion'],'2026-12-08',used=1),
f('chase','59114fa8-966c-4074-845e-ee18c36e4628','Blue lights downtown','Helicopter, tunnel, bridge jump.',['Motion'],'2026-12-08'),
f('news','aba1577b-b1a9-4fed-9cf6-2b805c35e143','Live at six','An anchor holds it together from the waist up.',['Motion'],'2026-12-08',used=1),
f('pool','0c51124f-5804-43a2-9ea5-7456ca994d98','Sky to swimming pool','One fall, from a plane door to the deep end.',['Motion'],'2026-12-08',used=1),
f('ringsand','2619002b-b5cf-447d-bef6-ddc82ef1cb73','Ring in warm sand','Water light moves over the stone.',['Motion','Product'],'2026-12-07','Seedance 2.5 Flash',1),
f('lisbon','cb5c42fc-6549-4338-b0b4-ef0780d40ec7','Lisbon, instant camera','A tram, a leather jacket and low sun.',['Motion','Fashion'],'2026-12-22','Wan 3.0'),
f('metro','2d021e20-62e2-4191-88a9-48597dc07398','Waiting for the metro','Headphones on, everything else off.',['Motion','Product'],'2026-12-22','Wan 3.0'),
]
D={m['id']:m for m in V}
def model(id,name,line,media,edit=False):
    m=D[id]; s=[int(o['value']) for o in m['fields']['duration']['options'] if str(o['value']).isdigit()]; r=[o['value'] for o in m['fields'].get('resolution',{}).get('options',[])]
    top=[x for x in ['4k','2k','1080p','768p','720p'] if x in r][0]; snd=m['controls'].get('generateAudio',{}).get('state')
    return dict(name=name,id=id,line=line,media=media,max=max(s),min=min(s),res=top.replace('k','K'),sound=snd in('always','optional'),refs=m['constraints'].get('maxReferenceImages') or 0,video=True)
video=[
model('happywan','HappyWan','Long films with sound, from Alibaba.','montage'),
model('seedance-2.6','Seedance 2.6','The newest Seedance, from ByteDance.','coupe'),
model('kling-4.5-preview','Kling 4.5 Preview','Long takes from a line or a first frame.',None),
model('wan-3.0','Wan 3.0','From words, a frame or a few pictures.','lisbon'),
model('seedance-2.5','Seedance 2.5','Long stories, guided by your own files.','rainy'),
model('kling-4.0','Kling 4.0','Guide it with pictures and clips.',None),
model('muse-video-2','Muse Video 2','Sound and dialogue, from Meta.',None),
model('magi-2','MAGI-2','Films with sound, from Sand AI.',None),
model('flux-3.1','FLUX 3.1','Films with sound, up to 4K.',None),
model('gemini-omni-1.2-flash','Gemini Omni 1.2 Flash','Make a clip, then talk to it to change it.',None),
model('gemini-omni-1.1-flash','Gemini Omni 1.1 Flash','Make and edit short clips by talking.','serum'),
model('seedance-2.5-flash','Seedance 2.5 Flash','Quicker, and costs less than 2.5.','ringsand'),
]
img=lambda name,line,media,res,refs:dict(name=name,line=line,media=media,res=res,refs=refs,video=False)
pictures=[
img('Nano Banana 3','Clean text and sharp detail, from Google.','toy','4K',14),
img('Seedream 5.5','Changes one thing and leaves the rest alone.','pixelfood','2K',10),
img('GPT Image 2.5 Sunburst','Careful edits, from OpenAI.',None,'4K',16),
img('Muse Image 1.0','Real-feeling scenes, from Meta.','horse','1K',10),
img('Nano Banana 2.1','Realistic and quick, from Google.','rings','4K',14),
img('GPT Image 2','Good with long, fussy instructions.',None,'4K',16),
]
S=open(P+'site/data.js').read(); S=json.loads(S[S.index('{'):S.rindex('}')+1])['spaces']
for m in video+pictures:
    if not m['media']:
        s=next((s for s in S if s.get('model')==m['name']),None)
        if s: m['media']=s['out'][0]
def tone(k):
    """The film's own colour, dark enough for white text. Skin and wood win only when nothing else is there."""
    im=Image.open(M+k+'.webp').convert('RGB').resize((48,48)); b=im.tobytes(); hues=[0]*18
    for i in range(0,len(b),3):
        h,s,v=colorsys.rgb_to_hsv(*[c/255 for c in b[i:i+3]]); hues[int(h*18)%18]+=s*v*(.35 if .02<h<.12 else 1)
    n=max(range(18),key=lambda i:hues[i]); return '#%02X%02X%02X'%tuple(round(c*255) for c in colorsys.hsv_to_rgb((n+.5)/18,.62,.30))
for m in video+pictures:
    if m['media']: m['tone']=tone(m['media'])
slides=[dict(k='portal',h='One film, up to 45 seconds'),dict(k='coupe',h='The newest Seedance, up to 4K'),dict(k='lamp',h='Draw a whole world'),dict(k='staff',h='Direct every shot'),dict(k='montage',h='Let one cut carry the next')]
can=[dict(k='jazz',h='Get the sound with the picture'),dict(k='puppets',h='Look handmade'),dict(k='pool',h='Move the camera anywhere'),dict(k='granny',h='Tell a joke'),dict(k='ringsand',h='Film your product'),dict(k='noodle',h='Pick a drawing style'),dict(k='keeper',h='Keep one person the same'),dict(k='dancer',h='Change the whole room')]
for c in can: c['tone']=tone(c['k'])
strips={k:v for k,v in F.items()}
open(P+'site/discover.js','w').write('/* Generated by tools/build_discover.py. */\nwindow.SLOOSH_DISCOVER='+json.dumps(dict(films=films,video=video,pictures=pictures,slides=slides,can=can,strips=strips,count=dict(video=len(V),picture=32)),ensure_ascii=False)+';\n')
print(len(films),'films',[(m['name'],m['media'],m.get('tone')) for m in video+pictures]); print({k:len(v['cuts']) for k,v in F.items()})
