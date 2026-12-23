# Makes the sample colourways: the same product photo in other colours, for the batches of products.
# Run: uv run --with pillow --with numpy python make-colours.py
from PIL import Image
import numpy as np
D = "site/img/"
# photo: (hue of the product, how wide, least colour strength, {name: (new hue, colour strength, brightness)})
SETS = {
  "pack": (12, 24, 70, {"moss": (95, .55, .72), "navy": (218, .8, .6), "plum": (325, .62, .66)}),
  "shoe": (42, 17, 105, {"rust": (14, .9, .9), "sky": (205, .7, .95), "berry": (338, .75, .8)}),
  "bottle": (12, 20, 90, {"sea": (190, .7, .8), "sun": (43, 1, 1.12), "plum": (318, .6, .72)}),
  "cap": (322, 34, 60, {"navy": (220, 1, 1.1), "moss": (100, .9, 1.25), "rust": (14, 1.25, 1.6)}),
  "tee": (204, 24, 90, {"rust": (14, .85, 1.12), "moss": (100, .5, .9), "sun": (44, .85, 1.35)}),
  "turntable": (11, 16, 95, {"sea": (188, .7, .85), "sun": (42, 1, 1.18), "navy": (222, .85, .68)}),
  "tote": (38, 13, 118, {"moss": (95, .6, .82), "rust": (13, .9, .92), "navy": (218, .75, .62)}),
  "launchpack": (38, 16, 95, {"sea": (190, .75, .85), "rust": (12, .95, .9), "moss": (95, .65, .8)}),
  "jug": (326, 34, 60, {"navy": (220, .9, 1.15), "moss": (105, .7, 1.25), "rust": (14, 1.1, 1.6)}),
  "harbor-sofa": (222, 26, 80, {"moss": (100, .55, 1.1), "rust": (14, .85, 1.35), "plum": (322, .6, 1.05)}),
  "linen-light": (13, 13, 120, {"moss": (95, .6, .8), "navy": (218, .75, .65), "sun": (42, .95, 1.12)}),
}
for name, (hue, wide, sat, colours) in SETS.items():
  im = Image.open(f"{D}{name}.jpg").convert("RGB"); im.thumbnail((480, 640))
  im.save(f"{D}c/{name}.jpg", quality=80)
  h, s, v = [x.astype(float) for x in np.moveaxis(np.array(im.convert("HSV")), -1, 0)]
  off = np.abs((h * 360 / 255 - hue + 180) % 360 - 180)
  m = np.clip((wide + 8 - off) / 8, 0, 1) * np.clip((s - sat + 25) / 25, 0, 1)
  rgb = np.array(im).astype(float)
  for c, (nh, ns, nv) in colours.items():
    drift = ((h * 360 / 255 - hue + 180) % 360 - 180) * .4
    t = np.stack([((nh + drift) % 360) * 255 / 360, np.clip(s * ns, 0, 255), np.clip(v * nv, 0, 255)], -1).astype("uint8")
    new = np.array(Image.fromarray(t, "HSV").convert("RGB")).astype(float)
    out = rgb * (1 - m[..., None]) + new * m[..., None]
    Image.fromarray(out.astype("uint8")).save(f"{D}c/{name}-{c}.jpg", quality=80)
