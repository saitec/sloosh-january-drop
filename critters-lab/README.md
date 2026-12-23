# Critters lab

**Status, 23 December 2026:** we said no to the drawn characters. Next try is three basic pets in Blender, with Madhur. The two-sided coin stays.

An experiment. Can shapes drawn live in 3D replace the clay critters inside Sloosh? Nothing here is in the product.

Open `site/index.html`, or serve the folder: `python3 -m http.server 4706 -d site`

## The idea

Four thick shapes with heavy eyelids. The body goes wild and the face does not care.

| Shape | Stands for |
|---|---|
| Dot | you |
| Star | your agent |
| Box | a Space |
| Tri | a video |

There is no shading. The depth is a real black side with yellow stripes. There are no mouths and no eyebrows. The eyes do the talking: they pop out on springs, slide down the face, swap places and go round.

## Use a critter somewhere else

Copy `zdog.js` and `critters.js`. Add `coin.js` too if you use the mood `paid`, so the pupils become coins.

```html
<canvas data-critter="star" data-mood="think" style="width:160px;height:160px"></canvas>
<script src="zdog.js"></script><script src="critters.js"></script>
<script>Critter.mount()</script>
```

```js
const c = Critter(canvas, { who: 'dot', mood: 'idle', grab: true });
c.set('happy', 2);    // for two seconds, then back
c.be('box');          // turn into another shape
c.look(-1, 0);        // look left. c.look() lets go
c.set('fill').fill(.6); // a progress bar
```

- `data-tiny`: for 16 to 48 px. Bigger face, simpler sides.
- `data-skin="ink"`: the black one, for yellow or light backgrounds.
- `data-box`: how much room there is round the shape. 200 is normal. Smaller is closer.
- `data-follow="off"`: do not look at the pointer.

**Moods:** idle, hello, happy, wow, love, paid, curious, think, wait, sly, cross, oops, sad, dizzy, asleep.
**Loaders:** shift (no idea how long), fill (we know how long), orbit (in the background), wobble (a second or two).

Only what is on screen is drawn, on one shared clock. It stops when the tab is hidden. With reduced motion on, each mood is one still picture.

## Use the coin

S on one side, sparkle on the other.

```js
const coin = Coin(div); coin.spin(1); coin.toss(); coin.show('sparkle');
const pile = Coin.pile(canvas); pile.set(12);
el.innerHTML = Coin.icon(20, 's');   // small, next to a number
```

## Numbers

| | |
|---|---|
| Zdog and all four shapes, zipped | 19 KB |
| The coin, zipped | 5 KB |
| 17 clay stills | 386 KB |
| Laptop size, headless Chrome | 60 frames a second |
| Phone size, processor slowed 4 times, 4 on screen | 53 to 59 frames a second |
| Phone size, processor slowed 4 times, 8 on screen | about 29 frames a second |

Not yet tried on a real phone.

## Drawn or clay

**Drawn wins** inside the product: it reacts, it can be the loader, and one small file covers every mood and size.
**Clay wins** for posters, posts and big still pictures. It is warmer, and few other brands have it. Many have shapes with eyes.

## Still weak

- At 16 px you see a shape with eyes, not a mood.
- Eight big ones at once is too many for a slow phone. Keep it to four.
- The coin still has its gold edge. The shapes have a black striped one. They are not yet one family.
- `creator-coins/README.md` says coins are not credits. The S and the sparkle are now used for both. Someone needs to decide.

## Tried and dropped

Fourteen animals with props. Three plain animals. Flat shapes with a brown side. Shiny shapes with big amber eyes and eyebrows.

Zdog is MIT, by Dave DeSandro (zzz.dog). Outfit is under the Open Font Licence, in `site/fonts`.
