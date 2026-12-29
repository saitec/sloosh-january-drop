"""Shrinks the Warehouse demo pictures and critters for the Shell. python3 assets.py <demo dir> <critter dir> <site dir>"""
import sys,os
from PIL import Image
demo,crit,site=sys.argv[1:]
use="ad-carry ad-fill ad-going ad-hang ad-hat ad-muddy ad-tee ad-weather blanket bottle cap chair coast-walk flatlay harbor-sofa jacket jug juniper-boots kidcaps kidrain kidtees kitlay launch launch-parcel launchpack linen-light pack packing rain ridge-coffee shell shoe shop-window sun tee tent-lake tote turntable valley wool-stack".split()
for n in use:
    im=Image.open(f'{demo}/{n}.jpg').convert('RGB')
    im.thumbnail((1600,1600) if n=='valley' else (720,900)); im.save(f'{site}/img/{n}.jpg',quality=80,optimize=True,progressive=True)
for n in "snail snail-flag turtle crab hedgehog-swatches squirrel-box octopus-tools owl-search penguin-envelope raccoon".split():
    im=Image.open(f'{crit}/{n}.webp').convert('RGBA'); im=im.crop(im.getbbox()); im.thumbnail((560,560)); im.save(f'{site}/critters/{n}.webp',quality=84)
