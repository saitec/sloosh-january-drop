"""Builds site/data.js. Real recipes come from recipes.json; every quote used in a lesson or highlight must exist word for word in its recipe."""
import json,re,subprocess
P='/Users/saitec/Claude/sloosh-front/'
R=json.load(open(P+'tools/recipes.json'))
MODEL={'seedance-2.6':'Seedance 2.6','seedance-2.5':'Seedance 2.5','happywan':'HappyWan','muse-image-1.0':'Muse Image 1.0','gemini-nano-banana-2.1':'Nano Banana 2.1','gemini-nano-banana-3':'Nano Banana 3','wan-3.0':'Wan 3.0','gemini-omni-1.1-flash':'Gemini Omni 1.1 Flash','gpt-image-2':'GPT Image 2','gpt-image-2.5-sunburst':'GPT Image 2.5 Sunburst','seedream-5-0-pro':'Seedream 5.0 Pro','gemini-3-pro-image-preview':'Nano Banana Pro','seedream-5.5':'Seedream 5.5'}
# real cut times, measured from each film
CUTS=dict(chalk=[0,1.833,4,6.417,8.25,10.25],dancer=[0,2.042,4.042,6.042,8,10.125],ferry=[0,2.292,3.792,5.875,8.292,9.875],coupe=[0,1.875,3.833,6.25,8.208,9.75],popup=[0,2.667,5.625,8.708],freeze=[0,2.542,5.625,9.083],anime=[0,2,3.917,6.167,8.167,9.625,11.958],moto=[0,2,3.875,5.917,7.917,9.625],staff=[0,1.917,3.9,5.875,7.9,9.9,11.625],clay=[0,3.042,7,11.042])
def size(f):
    o=subprocess.run(['/Users/saitec/.local/bin/ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',f],capture_output=True,text=True).stdout.strip().split(',')
    return round(int(o[0])/int(o[1]),4)
def ratio(m,video):
    return size(P+'site/media/'+m+('.mp4' if video else '.webp'))
def words(s): return s[0].upper()+s[1:]
def shots(k,p):
    out=[]
    parts=re.split(r'^SHOT (\d+) - ([\d.]+)-([\d.]+)s - (.+)$',p,flags=re.M)
    for i in range(1,len(parts),5):
        n,a,b,label,body=parts[i:i+5]
        act=re.search(r'^%s\.2 ACTION (.+)$'%n,body,re.M).group(1)
        act=re.sub(r'^From the first frame( - WORLD|,)\s*','',act)
        cam=re.search(r'CAMERA (.+)$',body,re.M).group(1)
        snd=re.search(r'SOUND (.+)$',body,re.M).group(1)
        for q in (act,cam,snd): assert q in p
        out.append(dict(at=CUTS[k][int(n)-1],label=words(re.sub(r'^cut to ','',label)),act=words(act),cam=cam,snd=snd))
    return out
def rules(p): return [dict(n=None,t=t) for t in re.findall(r'^C\d (.+)$',p,re.M)]
# key, short name, kinds, one line, example change, [exact lines that do the work]
W=[
('chalk','Skating into a chalk wave',['Motion','Handmade'],'A skater jumps into a pavement drawing and rides it.','Make it a surfer and a chalk whale',[]),
('dancer','One dance, six materials',['Motion','Fashion'],'Each cut turns the room and the clothes into something new.','Use denim, ice, moss, foil, felt and lava',[]),
('horse','Horse at dusk',['Photo'],'A soft, shaky film photo with every part placed by numbers.','Make it a stag in snow',['its back about 33% from the top and hooves about 55% down','Horizon is a straight line at 25% from the top','like a handheld 35mm snapshot on expired film']),
('popup','Pop-up town',['Motion','Handmade'],'A paper town folds itself up as a tiny boy cycles past.','Make the town a seaside market',[]),
('coupe','Downhill drift',['Motion'],'One car, one hairpin and a lot of smoke.','Make it a motorbike in the rain',[]),
('fisheye','Fisheye in red',['Motion','Fashion'],'Your garment, filmed from the ceiling in a red room.','Use my jacket and a green room',['steep high overhead angle through an ultra-wide circular fisheye lens','saturated crimson red ambient wash','must not turn the fabric green or teal']),
('toy','Vinyl art toy',['Handmade'],'A sleepy toy head with a wet-looking shine.','Make it look like our founder’s dog',['high-shine vinyl finish and bright studio specular highlights','heavy, half-closed drooping eyelids','seamless solid light-grey studio background']),
('clay','A clay cook’s burger',['Motion','Handmade','Food'],'A cook stacks a burger taller than himself, by hand.','Make it a pizza chef and our pizza',[]),
('orbit','Window seat in orbit',['Photo','Fashion'],'A flash snapshot from a very expensive seat.','Put our sunglasses on the passenger',['camera tilted a few degrees clockwise','no black space and no horizon curve visible','Direct on-camera flash']),
('freeze','Stop the city, paint it',['Motion','Fashion'],'She snaps her fingers and the street turns to watercolour.','Turn the street into paper instead',[]),
('alpine','Alpine trail',['Photo','Fashion'],'Trail clothes on a real-looking mountain.','Use our fleece on a snowy ridge',['Captured with a wide-angle perspective in natural, soft daylight','rust orange, matte black, stone grey, and alpine green']),
('ferry','The last ferry',['Motion'],'A sprint through a harbour town, and one good jump.','Make it a night train',[]),
('ribbon','Tied with a red ribbon',['Product'],'Your product, tied to its own gift box.','Use our candle and a green ribbon',['It passes OVER the front of the product','So the vertical band is underneath the product, and the horizontal ribbon with the bow is on top of the product','Real photograph, natural colours, real satin folds and sheen, no glossy CGI look']),
('rings','Big hands, loud rings',['Photo','Fashion','Product'],'A wide lens on the floor makes the jewellery huge.','Use our bracelets',['shot from the ground looking up','Exaggerated wide-angle lens distortion dramatically enlarges her hands','Harsh, direct midday sunlight']),
('rainy','Rainy night, last train',['Motion'],'Eleven quiet shots of someone going home.','Set it in Mumbai in July',['the woman is the only person who appears at any point in all 11 shots','HER FACE IS WITHHELD UNTIL SHOT 8','none of them bleeds into another']),
('stairs','You coming?',['Photo','Fashion'],'Your jacket, caught by a friend’s flash at 1:16 AM.','Use my shirt',['Reproduce the uploaded garment\'s actual category, cut, proportions, color','looking DOWN about 35 degrees through a close 28mm compact-camera lens','abrupt falloff, deep blacks, crisp shadow']),
('pixelfood','Pixel food',['Handmade','Food'],'Sixteen tiny snacks that share one set of rules.','Draw our menu instead',['24x24 pixel sprites scaled up cleanly','one-pixel dark brown outline, two-step shading','every pixel aligned to the grid']),
('sequin','Flash and slow shutter',['Photo','Fashion'],'She stays sharp while the city smears behind her.','Make the dress green',['taken with flash and a slow shutter on 35mm film','The flash freezes her sharply while the streetlights and car headlights behind her smear','Slightly tilted frame, grainy, warm colour']),
]
S=[]
for k,name,kinds,line,eg,keys in W:
    r=R[k];p=r['prompt'];vid=r['secs'] is not None
    for q in keys: assert q in p,(k,q)
    d=dict(k=k,type='recipe',name=name,title=r['title'],id=r['id'],by=r['by'].title() if r['by'].isupper() else r['by'],used=r['used'],model=MODEL[r['model']],published=r['published'][:10],kinds=kinds,line=line,eg=eg,video=vid,ratio=ratio(k,vid),refs=r['refs'],res=r['res'],shape=r['ratio'],secs=r['secs'],audio=bool(r['audio']),prompt=p,keys=keys,out=[k])
    if k in CUTS: d['shots']=shots(k,p); d['rules']=[x['t'] for x in rules(p)]
    S.append(d)
def sp(k,name,id,kinds,line,give,get,out,eg,video=False):
    S.append(dict(k=k,type='space',name=name,title=name,id=id,by='Tanish',kinds=kinds,line=line,give=give,get=get,eg=eg,video=video,ratio=ratio(out[0],video),out=out,ratios=[ratio(o,video) for o in out]))
sp('flash-food','Flash Food Editorial','sp_6d9ec36d-2efe-4ec2-af0a-de5117f57644',['Food','Photo','Product'],'Your dish, shot like a late-night magazine.',['A photo of your food','Hands in the shot, or food only','A scene, if you have one in mind'],'An editorial photo with rich film grain and crisp flash.',['burger','ramen','tacos'],'Shoot our dosa on a steel plate')
sp('hands-at-the-table','Hands-at-the-Table Food Shot','sp_32776267-55be-4cae-945c-e39f41fda1cb',['Food','Photo'],'Your dishes from above, with people reaching in.',['One to three photos of your dishes','A few words about the table'],'A top-down table shot with your exact food.',['paella','biryani','dimsum'],'A Sunday lunch with our thali')
sp('flash-night','Flash Night Snapshot','sp_3ad3c6c3-2a84-40bb-ba82-f9a1d8b7e591',['Photo'],'The photo your friend took on the way home.',['A photo of the people','Where they are','What they are wearing'],'A film-style night photo with direct flash and real grain.',['night3','night1','night2'],'Put us on a beach at 2 AM')
sp('retro-video','Retro Video Filter','sp_54d32567-a475-4680-ab8f-88be4b7c4f39',['Motion'],'Makes a clip look like it came off an old tape.',['A vertical video','The vintage look you like'],'A stylised retro video, ready to post.',['vhsskate','vhshorse'],'Use the blue one on my clip',True)
sp('moodboard-shoot','Moodboard Campaign Shoot','sp_5a80afdd-3978-414d-95c2-96587d71a6fd',['Fashion','Product','Photo'],'Turns a moodboard into a matching set of photos.',['Your product photo','Moodboard pictures','A model photo, if you have one','A short brief'],'Four photos with the same model, styling and mood.',['photog1','trench1'],'Shoot our tote in Lisbon')
# ---- Newer pieces, read straight from Sloosh's template library (tools/pick.py)
T=json.load(open(P+'tools/templates.json'))
W2=[
 ('sax','8acb9404','Acid sax',['Motion'],'A jazz solo printed in two loud inks.','Make it a drummer in red and blue',['every frame is a hard two-tone threshold screenprint','Posterised 12 fps stop-motion choppiness']),
 ('paparazzi','8c479ef4','Red carpet exit',['Motion','Fashion'],'Your friend, chased by a hundred cameras.','Use my photo and my jacket',['Early-2000s celebrity tabloid camcorder look','blown-out xenon flash strobes']),
 ('octopus','01f3cc50','Escorted by octopuses',['Motion'],'One take, one very calm man.','Put our mascot in the middle',['He appears dissociated, emotionally absent, and disconnected from his surroundings','One uninterrupted six-second take.']),
 ('anime','78f51a49','Rooftop sword fight',['Motion'],'Two students, two wooden swords, one storm.','Swap the swords for umbrellas',[]),
 ('street','b3154420','Loud hoodie poster',['Product','Fashion'],'A streetwear drop with stickers and a lollipop.','Use our hoodie and our name',['Letters are tightly tracked, slightly tilted with playful misalignment','simulating a real vinyl sticker edge']),
 ('donuts','4bf493f7','Donuts by the river',['Motion'],'He leans out while the car spins.','Put our founder in the window',['ultra-wide lens with slight barrel distortion','heavy motion blur on the whips, smooth speed ramps']),
 ('park','65342bcb','Fifty people in a park',['Handmade'],'Every person was written down first.','Draw our whole team instead',['There are EXACTLY 50 people in the scene, no more and no fewer.','The 50 people are arranged in 5 depth bands, 10 people per band.']),
 ('moto','ae2d698e','Red clay run',['Motion'],'A dirt bike, a wet forest and a lot of mud.','Make it a mountain bike in snow',[]),
 ('vlog','9ccddc93','Bedroom serum review',['Motion','Product'],'A selfie video for something you sell.','Use our face oil',['Handheld camera micro-motion gives an authentic UGC feel.','The product appears exactly once in the scene']),
 ('balm','771ba7bf','Big type, small tube',['Product'],'Your product, tangled in giant letters.','Use our hand cream',['The typography is the composition, not a caption beside a product.','selected products cross in front of portions of giant letters']),
 ('dish','15d68935','Last Signal',['Photo'],'A poster for a film nobody made.','Make a poster for our launch',["An original cinematic movie poster in tall vertical portrait orientation","small tagline 'Someone answered.' at the top"]),
 ('library','2eaefe66','Library, 256 colours',['Handmade'],'A room from a game you half remember.','Draw our shop like this',['a 1990s point-and-click adventure game in 256-colour VGA pixel art','visible dithering in the shadows']),
 ('ginger','c0f380f9','Gingerbread hug',['Product','Photo'],'A biscuit who really likes your product.','Use our candle',['The gingerbread man hugs the product','His arms overlap the product only at its edges so the label and logo stay fully visible.']),
 ('staff','43622967','Underpass fight',['Motion'],'Seven shots, one stick, ankle-deep water.','Set it on a rooftop',[]),
 ('serum','8c7e3283','Meet the serum',['Motion','Product'],'A clean ten-second ad with a real script.','Use our bottle and our line',['The dropper releases a single translucent, luminous droplet','Smooth rack-focus cut']),
 ('kurta','f52da05d','Blue kurta',['Photo','Fashion'],'A soft studio portrait with silver thread.','Use our green saree',['resting her cheek on one hand, with a gentle smile','Soft warm studio lighting, neutral background']),
 ('family','f215dd76','Look closer at dinner',['Photo'],'The whole prompt is one sentence.','Try an office party',['the more you look at it the weirder things get']),
 ('actor','ce3d7fbe','The audition',['Motion'],'A house painter gets his first part.','Make her a singer',['the truth comes out of him without acting','one hard white spotlight from above, dust in the beam, darkness all round']),
 ('teal','299bb5bd','Same photo, new angle',['Photo','Fashion'],'Moves the camera to the floor.','Try it on our lookbook',['Move the camera, not the objects.','put the actual camera only 10–20 cm above its supporting surface']),
]
for k,i,name,kinds,line,eg,keys in W2:
    t=next(v for q,v in T.items() if q.startswith(i)); r=t['recipe']; m=r['modelConfig']; p=r['prompt'].strip(); vid=r['mode']=='video_gen'
    for q in keys: assert q in p,(k,q)
    by=t['creator']['name']; ra=ratio(k,vid)
    d=dict(k=k,type='recipe',name=name,title=t['title'] or name,id=t['templateId'],by=by.title() if by=='TANISH' else by,used=t['recreates'],model=MODEL[m['modelName']],published=t['publishedAt'][:10],kinds=kinds,line=line,eg=eg,video=vid,ratio=ra,refs=len(r.get('references') or []),res=m.get('resolution'),shape=m.get('aspectRatio') if m.get('aspectRatio')!='auto' else None,secs=m.get('duration'),audio=vid,prompt=p,keys=keys,out=[k],tags=' '.join(t['tags']))
    if k in CUTS: d['shots']=shots(k,p); d['rules']=[x['t'] for x in rules(p)]
    S.append(d)
for d in S:   # older entries: borrow tags, dates and models from the same library
    t=T.get(d['id'])
    if t and 'tags' not in d: d['tags']=' '.join(t['tags'])
    if d['type']=='space':
        ts=[x for x in T.values() if x.get('spaceId')==d['id']]
        if ts:
            d['published']=max(x['publishedAt'] for x in ts)[:10]; d['tags']=' '.join(sorted({g for x in ts for g in x['tags']}))
            if ts[0].get('model') in MODEL: d['model']=MODEL[ts[0]['model']]
# five colours per piece, by k-means on a tiny copy
import random,colorsys
def colours(f):
    b=subprocess.run(['/Users/saitec/.local/bin/ffmpeg','-v','error','-i',f,'-vf','scale=40:40','-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    px=[tuple(b[i:i+3]) for i in range(0,len(b),3)]; random.seed(4); c=random.sample(px,8)
    for _ in range(12):
        g=[[] for _ in c]
        for x in px: g[min(range(len(c)),key=lambda j:sum((x[n]-c[j][n])**2 for n in range(3)))].append(x)
        c=[tuple(sum(v)/len(q) for v in zip(*q)) if q else c[j] for j,q in enumerate(g)]
    o=sorted(range(len(c)),key=lambda j:-len(g[j])*(1+2*(max(c[j])-min(c[j]))/255)); keep=[]
    for j in o:
        if all(sum((c[j][n]-c[q][n])**2 for n in range(3))>1100 for q in keep): keep.append(j)
    return ['#%02X%02X%02X'%tuple(round(v) for v in c[j]) for j in keep[:5]]
for d in S: d['colours']=colours(P+'site/media/%s.webp'%d['out'][0])
order=['dancer','sax','rings','coupe','street','popup','horse','flash-food','chalk','paparazzi','toy','orbit','octopus','clay','ribbon','fisheye','anime','retro-video','alpine','park','freeze','hands-at-the-table','stairs','moto','flash-night','balm','ferry','ginger','rainy','moodboard-shoot','dish','library','donuts','sequin','pixelfood','vlog','staff','kurta','family','serum','actor','teal']
S.sort(key=lambda d:order.index(d['k']))

# ---- Learn. q = [piece, exact quote, still]
L=[
dict(k='rules-first',name='Write the rules before the shots',line='Decide what can’t change. Then let everything else move.',space='dancer',cover='dancer-3',steps=[
 dict(h='Say who stays the same',p='The room changes six times here. The dancer never does, because the recipe says so first.',q=['dancer','Her face, skin, braids and eyebrow ring stay real and the same in every shot; only her jumpsuit, the floor and the room change material.','dancer-6']),
 dict(h='Pick one direction',p='If he always goes left to right, every cut makes sense.',q=['chalk','RUDY always travels from screen-left to screen-right.','chalk-4']),
 dict(h='Give people weight',p='Models love to float. Tell them how a jump really lands.',q=['ferry','Jumps are short, fast and low, with no hang time and no floating; landings are hard and cost him balance.','ferry-5']),
 dict(h='Choose one light',p='One sun, in one place, for the whole film.',q=['coupe','golden hour on a mountain pass, low sun from screen-right, long shadows, thin mist in the valley below.','coupe-1'])]),
dict(k='moving-cuts',name='Cut while it’s still moving',line='The trick that makes six short shots feel like one film.',space='ferry',cover='ferry-3',steps=[
 dict(h='Start in the middle',p='Nobody waits for the action. The first frame is already late.',q=['ferry','The first frame is already inside the run.','ferry-1']),
 dict(h='Never let a shot settle',p='Each shot opens moving and leaves moving. That hides the join.',q=['chalk','every shot begins with him already moving and ends while he is still moving; the camera moves in every shot.','chalk-1']),
 dict(h='Hand the body over',p='The next shot picks up the same arm, in the same place.',q=['dancer','Every shot picks up her body exactly where the last shot left it.','dancer-2']),
 dict(h='Put the big moment on a clock',p='Give it a second, not a feeling.',q=['freeze','The first snap is at second 1.5; the second snap is at second 10.','freeze-4'])]),
dict(k='flash',name='Use flash to make it feel real',line='Perfect light looks fake. A cheap flash looks like last night.',space='sequin',cover='sequin-s',steps=[
 dict(h='Freeze one thing, smear the rest',p='A flash and a slow shutter do two jobs at once.',q=['sequin','The flash freezes her sharply while the streetlights and car headlights behind her smear into long yellow and white streaks across a black sky.','sequin-s']),
 dict(h='Tilt the camera a little',p='Friends don’t hold cameras level.',q=['orbit','A grainy, flash-lit 35mm film snapshot, camera tilted a few degrees clockwise','orbit-s']),
 dict(h='Let the dark stay dark',p='The flash should die quickly behind them.',q=['stairs','Small hard on-camera white flash freezes his face and garment; abrupt falloff, deep blacks, crisp shadow','stairs-s'])]),
dict(k='by-numbers',name='Tell it where things sit',line='“On the left” is a guess. “33% from the top” is a place.',space='horse',cover='horse-s',steps=[
 dict(h='Set the horizon',p='One number fixes the whole photo.',q=['horse','Horizon is a straight line at 25% from the top','horse-s']),
 dict(h='Give the subject a size',p='Say how much of the frame it fills.',q=['horse','its body spans about half the image width, centred slightly right','horse-s']),
 dict(h='Place the face',p='Top to bottom, then left to right.',q=['orbit','his head at about 33-50% from the top and 55-75% from the left','orbit-s'])]),
dict(k='touched-by-hand',name='Make clay look touched',line='Handmade things have thumbprints. Ask for them.',space='clay',cover='clay-3',steps=[
 dict(h='Ask for the mistakes',p='Smooth clay reads as plastic.',q=['clay','modelling clay with visible thumbprints and tool marks, slightly uneven surfaces, animated on twos so motion steps a little.','clay-2']),
 dict(h='Lock the camera',p='Real sets are small. The camera hardly moves.',q=['clay','The camera is locked on one axis, straight-on to the counter.','clay-1']),
 dict(h='Name how paper behaves',p='Same idea, different material.',q=['popup','visible folds, torn fibre edges, glue tabs, slight paper shine.','popup-2'])]),
dict(k='ribbon',name='Describe how it’s built',line='A bow goes wrong when the model has to guess what’s underneath.',space='ribbon',cover='ribbon-s',steps=[
 dict(h='Go from the bottom up',p='First the band, then the product.',q=['ribbon','The product lies on top of this band.','ribbon-s']),
 dict(h='Say what crosses what',p='Over and under are the whole trick.',q=['ribbon','It passes OVER the front of the product, holding the product down against the box lid','ribbon-s']),
 dict(h='Then say it again, shorter',p='One plain sentence to check the model’s work.',q=['ribbon','So the vertical band is underneath the product, and the horizontal ribbon with the bow is on top of the product, strapping it to the box.','ribbon-s'])]),
dict(k='exact-product',name='Keep the product exactly right',line='Change the room, the light and the mood. Leave the product alone.',space='stairs',cover='stairs-s',steps=[
 dict(h='List what must match',p='“Same jacket” is too vague. Name the parts.',q=['stairs','Reproduce the uploaded garment\'s actual category, cut, proportions, color, material, pattern, seams, collar/neckline, sleeves, pockets, closures and visible branding.','stairs-s']),
 dict(h='Protect the colour from the light',p='A red room will happily dye your hoodie.',q=['fisheye','the red ambient light may tint highlights but must not turn the fabric green or teal.','fisheye']),
 dict(h='Give each picture one job',p='Say what to take from it, and what to ignore.',q=['clay','each reference gives only what its line names.','clay-4'])]),
dict(k='pixel-grid',name='Keep pixels on the grid',line='Pixel art falls apart when the rules are loose.',space='pixelfood',cover='pixelfood-s',steps=[
 dict(h='Fix the size of a drawing',p='A real sprite has a real size.',q=['pixelfood','24x24 pixel sprites scaled up cleanly','pixelfood-s']),
 dict(h='Limit the shading',p='Two steps is plenty.',q=['pixelfood','one-pixel dark brown outline, two-step shading','pixelfood-s']),
 dict(h='Ban the soft edges',p='Say the thing you don’t want.',q=['pixelfood','no anti-aliasing, no gradients','pixelfood-s'])]),
]
import os
for l in L:
    assert os.path.exists(P+'site/media/%s.webp'%l['cover']),l['cover']
    for s in l['steps']:
        assert s['q'][1] in R[s['q'][0]]['prompt'],s['q']
        assert os.path.exists(P+'site/media/%s.webp'%s['q'][2]),s['q'][2]
# the shared skeleton of the six Seedance 2.6 films
heads=['Sound:','CHARACTER -','CRITICAL -','SCENE -','FORMAT -','SHOT 1 -','STYLE -','LOCATION -','AUDIO -','CONSTRAINTS']
for k in ['popup','chalk','dancer','freeze','ferry','coupe']:
    for h in heads: assert h in R[k]['prompt'],(k,h)
SHEET="""Sound: only [the noises we should hear]. No music, no speech.

CHARACTER - [NAME]: [age, hair, clothes, one odd detail].

CRITICAL - what holds through the whole clip.
C1 Exactly one [NAME].
C2 [What never changes.]
C3 [Which way they move, always.]
C4 [How heavy things are. No slow motion.]
C5 Every shot begins already moving and ends still moving.
C6 One light all clip: [where it comes from].

SCENE - [The whole story in two sentences.]

FORMAT - Exactly [4] shots of [3] seconds each, hard cuts. [The big moment] is at second [n].

SHOT 1 - 0-3s - [where the camera is]
1.1 START [First frame.]
1.2 ACTION From the first frame, [what happens].
1.3 CAMERA [How it moves.]
1.4 SOUND [What we hear.]
1.5 END [Last frame.]

STYLE - [What it should look like it was made with.]
LOCATION - Near: [ ]. Far: [ ].
CONSTRAINTS - No text, no logos."""

N=[
dict(d='2026-12-16',kind='Models',h='Seedance 2.6 is out',p='ByteDance showed two versions in Shanghai, a flagship and a faster one. It says movement is steadier and people stay the same between shots.',src='TechNode',url='https://technode.com/2026/12/16/bytedance-launches-seedance-2-6-with-improved-video-editing-and-extension/',piece='dancer',pt='See one made with it',lead=1),
dict(d='2026-12-16',kind='Models',h='Meta has new image and video models',p='Muse Video 2 and Muse Image 2 are here. Meta plans to put both in its ad tools, but hasn’t said when.',src='PPC Land',url='https://ppc.land/thirty-seconds-sound-included-metas-new-video-model-heads-for-ad-tools/',piece='horse',pt='See one from the older model'),
dict(d='2026-12-18',kind='Spaces',h='Six short films, six open recipes',p='Tanish published a chalk wave, a pop-up town and four more. Every one shares the same shot sheet.',piece='chalk',pt='Open the chalk wave',lesson='rules-first'),
dict(d='2026-12-15',kind='Models',h='PixVerse says V7 is top of the charts',p='The claim comes from the company, so test it on your own work. A 60-second mode is in beta.',src='PixVerse, via Yahoo Finance',url='https://finance.yahoo.com/technology/ai/articles/pixverse-unveils-v7-frontier-ai-033100967.html'),
dict(d='2026-12-09',kind='Models',h='Ideogram opened its 4.6 weights',p='You can download the Dev version. Read the licence first, since business use has limits.',src='Kombitz',url='https://www.kombitz.com/2026/12/12/ai-image-video-model-news-roundup-december-12-2026/'),
dict(d='2026-12-09',kind='Techniques',h='One flash, one slow shutter',p='The red sequin photo is a single short paragraph. It’s a good first recipe to change.',piece='sequin',pt='Open the recipe',lesson='flash'),
dict(d='2026-12-09',kind='Tools',h='ComfyUI 0.48 landed',p='It adds built-in support for several new models, including one that makes 3D shapes.',src='Kombitz',url='https://www.kombitz.com/2026/12/12/ai-image-video-model-news-roundup-december-12-2026/'),
dict(d='2026-12-03',kind='Techniques',h='A bow that doesn’t melt',p='Ribbons are easy to get wrong where they cross. This recipe explains the knot, layer by layer.',piece='ribbon',pt='Open the ribbon',lesson='ribbon'),
dict(d='2026-11-10',kind='Tools',h='Adobe lets your chatbot use its apps',p='A new connection lets Claude, ChatGPT or Gemini use Creative Cloud features.',src='TechCrunch',url='https://techcrunch.com/2026/11/10/adobe-adds-more-ai-to-its-products-and-launches-an-mcp/'),
dict(d='2026-11-10',kind='Tools',h='Firefly can now retouch and relight',p='Both are open to everyone. Several bigger features are still in beta.',src='Adobe',url='https://news.adobe.com/news/2026/11/adobe-firefly-expands'),
]
D=[
dict(k='first-rule',topic='Technique',piece='dancer',h='What’s the first rule you write?',p='This film keeps one dancer the same through six rooms. The rule about her face comes before any shot. What do you lock down first?'),
dict(k='keep-the-product',topic='Product',piece='ribbon',h='How do you keep a label readable?',p='The bow crosses the bottle, but the label still has to make sense. What wording has worked for you, and what never does?'),
dict(k='which-shot',topic='Feedback',piece='ferry',h='Which shot would you cut?',p='Six shots in twelve seconds is a lot. Watch it twice and tell us which one it could lose.'),
dict(k='honest-flash',topic='Taste',piece='sequin',h='Is flash getting old?',p='It made pictures feel honest for a while. Now it’s everywhere. What are you using instead?'),
dict(k='seedance-26',topic='Models',piece='coupe',h='What changed for you in Seedance 2.6?',p='ByteDance says movement is steadier. This drift was made with it. Share what broke, too.'),
dict(k='next-space',topic='Ideas',piece='pixelfood',h='What should become a Space next?',p='If you’ve typed the same prompt ten times, it’s probably a Space. Tell us what it does.'),
]
for x in N+D:
    if x.get('piece'): assert any(s['k']==x['piece'] for s in S),x['piece']
out='/* Generated by tools/build_data.py. Recipes are the real published ones. */\nwindow.SLOOSH_DATA='+json.dumps(dict(spaces=S,lessons=L,sheet=SHEET,news=N,threads=D),ensure_ascii=False,indent=1)+';\n'
open(P+'site/data.js','w').write(out);print(len(out),len(S),'spaces',len(L),'lessons',sum(len(l['steps']) for l in L),'quotes checked')
