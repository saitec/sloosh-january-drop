"""Finds the one to three strong colours in each picture that can be changed without touching skin.
   uv run --with pillow --with numpy python tools/tints.py   (from spaces-remix) -> site/tints.js"""
import glob, json, os
import numpy as np
from PIL import Image
def oklab(p):
    p = p / 255.; l = np.where(p <= .04045, p / 12.92, ((p + .055) / 1.055) ** 2.4)
    m = l @ np.array([[.4122214708, .2119034982, .0883024619], [.5363325363, .6806995451, .2817188376], [.0514459929, .1073969566, .6299787005]])
    m = np.cbrt(m); return m @ np.array([[.2104542553, 1.9779984951, .0259040371], [.7936177850, -2.4285922050, .7827717662], [-.0040720468, .4505937099, -.8086757660]])
out = {}
# Grass, rust and night light: the colour is there, but changing it leaves blotches.
PATCHY = {'horse', 'alpine', 'metro', 'night2', 'parkour', 'montage'}
for f in sorted(glob.glob('site/media/*.webp')):
    k = os.path.basename(f)[:-5]
    if k.endswith(('-strip', '-s')) or k.startswith('m-'): continue
    px = np.asarray(Image.open(f).convert('RGB').resize((120, 120))).reshape(-1, 3).astype(float)
    lab = oklab(px); L = lab[:, 0]; C = np.hypot(lab[:, 1], lab[:, 2]); H = np.degrees(np.arctan2(lab[:, 2], lab[:, 1])) % 360
    skin = (H > 22) & (H < 80) & (C < .125)          # faces, hands, wood, sand: never offered
    ok = (C > .048) & (L > .14) & ~skin; got = []
    h = np.histogram(H[ok], 72, (0, 360), weights=C[ok] ** .5)[0]; s = sum(np.roll(h, i) for i in range(-3, 4))
    while len(got) < 3:
        b = int(s.argmax()); hue = b * 5 + 2.5; d = np.abs((H - hue + 180) % 360 - 180); near = ok & (d < 20)
        if near.mean() < .035: break
        strong = near & (C >= np.percentile(C[near], 45)); med = np.median(px[strong], 0); hue = float(np.median(H[strong])) if abs(hue - 180) < 160 else hue
        got.append(['%02x%02x%02x' % tuple(int(v) for v in med), round(hue), round(float(near.mean()) * 100)])
        for i in range(72): 
            if abs((i * 5 - b * 5 + 180) % 360 - 180) < 50: s[i] = -1
    if got and k not in PATCHY: out[k] = got
open('site/tints.js', 'w').write('/* The strong colours in each picture: [colour, hue, how much of it in %]. Made by tools/tints.py. */\nwindow.TINTS=' + json.dumps(out, separators=(',', ':')) + ';\n')
print(len(out)); print({k: v for k, v in out.items() if '-' not in k})
