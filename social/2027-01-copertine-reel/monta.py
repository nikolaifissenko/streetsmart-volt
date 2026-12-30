"""Copertina reel: foto + navigatore vero nello schermo verde + titolo.
Uso: python monta.py foto.jpg 1 uscita.png [schermo.png]   (0 = niente titolo, 1..3 = titolo-N.png). Senza verde nella foto aggiunge solo il titolo."""
import sys, os
import numpy as np
from PIL import Image, ImageFilter, ImageOps
QUI = os.path.dirname(os.path.abspath(__file__))
foto, n, out = sys.argv[1:4]
W, H = 1080, 1920
im = ImageOps.fit(ImageOps.exif_transpose(Image.open(foto)).convert('RGB'), (W, H), Image.LANCZOS)
a = np.asarray(im).astype(int)
m = (a[..., 1] > 110) & (a[..., 1] > a[..., 0] * 1.5) & (a[..., 1] > a[..., 2] * 1.5)
m = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MedianFilter(7))) > 0

def quad(m):
    """Lati dello schermo: rette sui bordi, scartando gli angoli arrotondati; angoli = incroci."""
    ys, xs = np.nonzero(m)
    y0, y1, x0, x1 = *np.percentile(ys, [.5, 99.5]), *np.percentile(xs, [.5, 99.5])
    def retta(pts):  # u = p*v + q, senza i punti fuori riga (dita, riflessi)
        v, u = np.array(pts, float).T
        for _ in range(4):
            p, q = np.polyfit(v, u, 1); r = np.abs(u - p * v - q); k = r <= max(1.5, np.median(r) * 2.5); v, u = v[k], u[k]
        return p, q
    righe = [y for y in range(int(y0 + .25 * (y1 - y0)), int(y0 + .75 * (y1 - y0))) if m[y].any()]
    col = [x for x in range(int(x0 + .3 * (x1 - x0)), int(x0 + .7 * (x1 - x0))) if m[:, x].any()]
    sx = retta([(y, np.nonzero(m[y])[0][0]) for y in righe]); dx = retta([(y, np.nonzero(m[y])[0][-1]) for y in righe])
    su = retta([(x, np.nonzero(m[:, x])[0][0]) for x in col]); giu = retta([(x, np.nonzero(m[:, x])[0][-1]) for x in col])
    def inc(l, o):  # x = p*y+q, y = r*x+s
        p, q = l; r, s = o; y = (r * q + s) / (1 - r * p); return p * y + q, y
    return [inc(sx, su), inc(dx, su), inc(dx, giu), inc(sx, giu)]

if m.sum() > 8000:
    nav = Image.open(os.path.join(QUI, sys.argv[4] if len(sys.argv) > 4 else 'nav.png')).convert('RGB'); nw, nh = nav.size
    dst, src = quad(m), [(0, 0), (nw, 0), (nw, nh), (0, nh)]
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; B += [u, v]
    k = np.linalg.solve(np.array(A), np.array(B))
    largo = np.hypot(dst[1][0] - dst[0][0], dst[1][1] - dst[0][1]); s = max(1, nw / largo / 2)  # antialias
    nav = nav.filter(ImageFilter.GaussianBlur(float(s) * .5))
    schermo = nav.transform((W, H), Image.PERSPECTIVE, k, Image.BICUBIC)
    mk = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1))
    im = Image.composite(schermo, im, mk); print('schermo sostituito', [tuple(round(c) for c in p) for p in dst])
else: print('nessuno schermo verde: aggiungo solo il titolo')
if n != '0':
    t = Image.open(os.path.join(QUI, f'titolo-{n}.png')).convert('RGBA')
    im.paste(t, (0, 0), t)
im.save(out)
