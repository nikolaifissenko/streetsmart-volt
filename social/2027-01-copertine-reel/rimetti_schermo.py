"""Rimette la schermata vera nelle foto di Gemini (scritte storpiate). Angoli e tacca misurati a mano sulla foto 756x1344.
Uso: python rimetti_schermo.py <cartella con 1.jpg 2.jpg 3.jpg>"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
QUI = os.path.dirname(os.path.abspath(__file__))
# nome, origine ritaglio, scala, angoli schermo nel ritaglio (AS AD BD BS), tacca (x0, x1, fondo), tinta
F = {1: ('piazza-venezia', (296, 805), 590 / 170, [(88, 63), (476, 65), (514, 1061), (52, 1061)], None, (.97, .97, .98)),
     2: ('lungotevere', (308, 842), 590 / 140, [(93, 67), (485, 69), (520, 1098), (65, 1098)], (198, 354, 101), (.95, .92, .91)),
     3: ('via-labicana', (300, 825), 590 / 160, [(88, 62), (483, 64), (521, 1077), (57, 1077)], (201, 377, 95), (.96, .95, .95))}
W, H = 2160, 3840; Z = W / 756
for n, (nome, o, s, q, tacca, tinta) in F.items():
    im = Image.open(os.path.join(sys.argv[1], f'{n}.jpg')).convert('RGB').resize((W, H), Image.LANCZOS)
    P = lambda x, y: ((o[0] + x / s) * Z, (o[1] + y / s) * Z)
    nav = Image.open(os.path.join(QUI, f'schermo-{nome}.png')).convert('RGB')
    alto = 150 if tacca else 45  # barra di stato: il banner sta sotto la tacca
    c = Image.new('RGB', (nav.width, nav.height + alto), (232, 232, 235)); c.paste(nav, (0, alto)); nav = c; nw, nh = nav.size
    m0 = Image.new('L', (nw, nh), 0); ImageDraw.Draw(m0).rounded_rectangle((0, 0, nw - 1, nh - 1), 125, fill=255)
    A, B = [], []
    for (x, y), (u, v) in zip([P(*p) for p in q], [(0, 0), (nw, 0), (nw, nh), (0, nh)]):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; B += [u, v]
    k = np.linalg.solve(np.array(A), np.array(B))
    t = lambda i: i.transform((W, H), Image.PERSPECTIVE, k, Image.BICUBIC)
    sch = t(nav.filter(ImageFilter.GaussianBlur(1.3))); mk = t(m0)
    if tacca:
        a, b = P(tacca[0], 40), P(tacca[1], tacca[2]); ImageDraw.Draw(mk).rounded_rectangle((*a, *b), 22, fill=0)
    sch = Image.fromarray((np.asarray(sch) * np.array(tinta)).clip(0, 255).astype('uint8'))
    im.paste(sch, (0, 0), mk.filter(ImageFilter.GaussianBlur(1.6)))
    im.save(os.path.join(QUI, f'copertina-{nome}.jpg'), quality=92)
