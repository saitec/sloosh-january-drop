"""Draws "WAREHOUSE" in the Sloosh wordmark's own shapes and fits it under the wordmark's arch.
   python3 lockup.py <ink wordmark svg> <out dir>"""
import math, re, sys
src, out = open(sys.argv[1]).read(), sys.argv[2]
W, BOTTOM, GAP = 1603, 958, 34
arch = lambda x: 455 + 259 * (abs(x - W/2) / (W/2)) ** 2.1      # the wordmark's lower edge
S, L, R = 30, 68, 98                                            # slit, and its two sides, in a 166 wide letter
w = 166
def rnd(pts, r):
    """Corners given as (x, v, True) become arcs. v is 0..1; 300 units stand for 1 while rounding."""
    n, res = len(pts), []
    P = [(p[0], p[1]*300) for p in pts]
    for i, p in enumerate(pts):
        a, b, c = P[i-1], P[i], P[(i+1) % n]
        if len(p) < 3: res.append(b); continue
        rr = p[2] if p[2] is not True else r
        la, lc = math.dist(a, b), math.dist(b, c); k = min(rr, la/2, lc/2)
        s = (b[0]+(a[0]-b[0])*k/la, b[1]+(a[1]-b[1])*k/la); e = (b[0]+(c[0]-b[0])*k/lc, b[1]+(c[1]-b[1])*k/lc)
        for t in [0, .2, .4, .6, .8, 1]:
            res.append(((1-t)**2*s[0]+2*t*(1-t)*b[0]+t*t*e[0], (1-t)**2*s[1]+2*t*(1-t)*b[1]+t*t*e[1]))
    return [(x, y/300) for x, y in res]
o = 44
G = {
 'W': (232, [[(0,0),(64,0),(78,.62),(90,0),(142,0),(154,.62),(168,0),(232,0),(196,1),(128,1),(116,.52),(104,1),(36,1)]]),
 'A': (186, [[(50,0),(136,0),(186,1),(120,1),(116,.83),(70,.83),(66,1),(0,1)], [(93,.17),(107,.66),(79,.66)]]),
 'R': (w, [[(0,0),(w,0,o),(w,.46,26),(140,.52),(w,.58,26),(w,1),(R,1),(R,.62,12),(L,.62),(L,1),(0,1)], [(L,.16,12),(R,.16,12),(R,.43,12),(L,.43)]]),
 'E': (146, [[(0,0),(146,0),(146,.18),(74,.18),(74,.4),(136,.4),(136,.58),(74,.58),(74,.82),(146,.82),(146,1),(0,1)]]),
 'L': (150, [[(0,0),(68,0),(68,.8),(150,.8),(150,1),(0,1)]]),
 'H': (w, [[(0,0),(L,0),(L,.4),(R,.4),(R,0),(w,0),(w,1),(R,1),(R,.59),(L,.59),(L,1),(0,1)]]),
 'O': (w, [[(0,0,o),(w,0,o),(w,1,o),(0,1,o)], [(L,.16,14),(R,.16,14),(R,.84,14),(L,.84,14)]]),
 'U': (w, [[(0,0),(L,0),(L,.84,14),(R,.84,14),(R,0),(w,0),(w,1,o),(0,1,o)]]),
 'S': (w, [[(w,0,o),(w,.31),(R,.31),(R,.15,14),(L,.15,14),(L,.29,12),(w,.52,40),(w,1,o),(0,1,o),(0,.68),(L,.68),(L,.85,14),(R,.85,14),(R,.71,12),(0,.47,40),(0,0,o)]]),
}
word = 'SHELL'; gap = 12
total = sum(G[c][0] for c in word) + gap*(len(word)-1); k = W/total
d, x0 = [], 0
for c in word:
    cw, shapes = G[c]
    for sh in shapes:
        p = rnd(sh, o); pts = []
        for i, (x, v) in enumerate(p):                           # split long edges so they bend with the arch
            x2, v2 = p[(i+1) % len(p)]; n = max(1, int(abs(x2-x)/40))
            pts += [(x+(x2-x)*j/n, v+(v2-v)*j/n) for j in range(n)]
        q = []
        for x, v in pts:
            X = (x0+x)*k; t = arch(X)+GAP; q.append((round(X), round(t+(BOTTOM-t)*v)))
        d.append('M'+'L'.join(f'{a} {b}' for a, b in q)+'Z')
    x0 += cw+gap
ware = ''.join(d)
paths = re.findall(r'<path d="([^"]+)" fill="(\w+)"', src)
short = lambda s: re.sub(r'-?\d+\.\d+(e-?\d+)?', lambda m: f'{float(m[0]):.0f}', s)
ink = ''.join(short(p) for p, f in paths if f == 'black')
eyes = ''.join(f'<path fill="#fff" d="{short(p)}"/>' for p, f in paths if f == 'white')
pup = '<ellipse cx="685" cy="232.5" rx="48" ry="48"/><ellipse cx="979" cy="232.5" rx="48" ry="48"/>'
box = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {BOTTOM}">'
open(out+'/letters.svg','w').write(f'{box}<path fill-rule="evenodd" d="{ware}"/><path d="{ink}"/></svg>')
open(out+'/eyes.svg','w').write(f'{box}{eyes}{pup}</svg>')
