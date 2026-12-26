#!/usr/bin/env python3
"""unica.py — Prepara la mappa unica d'Italia dell'app.

    python scripts/unica.py celle        # dopo ogni modifica ai dati di Roma/Napoli/Bologna/Milano e collegamenti.py (~10 s)
    python scripts/unica.py panorama     # mappa colorata da lontano (~2 min); basta ogni tanto, pesa sulla storia git
    python scripts/unica.py nomi         # nomi dei comuni sulla mappa (~20 s); solo se cambiano comuni o province

celle/    dataset curati divisi in celle da 0,1 gradi come italia/, così l'app scarica solo la zona che si guarda:
          celle/<città>/<cella>.json {"f": [[proprietà, [linee], [versi]]], "add": [...], "ow": [...]} (add/ow da collegamenti/)
panorama/ immagini WebP 512 px per gli zoom bassi (tutte le strade d'Italia insieme non si possono disegnare sul telefono)
"""
import json
import math
import sys
from collections import Counter, defaultdict
from multiprocessing import Pool
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from italia import ROOT, cell_of, enc  # noqa: E402
from oneway import CITIES, lines_of, tile_files  # noqa: E402

OUT, PAN = ROOT / "celle", ROOT / "panorama"
SCORE = {"verde": 1, "blu": 2, "giallo": 3, "rosso": 4, "nero": 5}
ZOOMS = range(4, 11)  # indice delle immagini da 512 px: zoom dell'app = z + 1


def dump(p, o):
    p.parent.mkdir(parents=True, exist_ok=True)
    s = json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    if not p.exists() or p.read_text(encoding="utf-8") != s:
        p.write_text(s, encoding="utf-8")


def decode(s):
    out, i, v = [], 0, [0, 0]
    while i < len(s):
        for k in (0, 1):
            sh = r = 0
            while True:
                b = ord(s[i]) - 63
                i += 1
                r |= (b & 31) << sh
                sh += 5
                if b < 32:
                    break
            v[k] += ~(r >> 1) if r & 1 else r >> 1
        out.append((v[1] / 1e5, v[0] / 1e5))
    return out


def celle():
    index = {}
    for city, conf in CITIES.items():
        cells, n, count, ver = defaultdict(lambda: {"f": [], "add": [], "ow": []}), 0, Counter(), 0
        for f in tile_files(conf):
            for ft in json.loads(f.read_text(encoding="utf-8"))["features"]:
                if not ft["geometry"] or "Line" not in ft["geometry"]["type"]:
                    continue
                p = {k: v for k, v in ft["properties"].items() if v not in ("", None) and k != "ow"}
                ow, by = ft["properties"].get("ow") or 0, defaultdict(lambda: ([], []))
                for i, ln in enumerate(lines_of(ft["geometry"])):
                    q = by[cell_of(*ln[len(ln) // 2][:2])]
                    q[0].append(enc([c[:2] for c in ln]))
                    q[1].append(ow[i] if isinstance(ow, list) else ow)
                for c, (ls, d) in by.items():
                    cells[c]["f"].append([p, ls, d if any(d) else 0])
                n += 1
                count[p["classificazione"]] += 1
                ver += int(p.get("n_testimonianze") or 0) > 0
        extra = json.loads((ROOT / "collegamenti" / f"{city}.json").read_text(encoding="utf-8"))
        for key, at in (("add", 3), ("ow", 1)):
            for r in extra[key]:
                pts = decode(r[at])
                cells[cell_of(*pts[len(pts) // 2])][key].append(r)
        for c, d in cells.items():
            dump(OUT / city / f"{c}.json", d)
        for old in (OUT / city).glob("*.json"):
            if old.stem not in cells:
                old.unlink()
        meta = ROOT / "tiles" / "meta.json" if city == "roma" else None
        index[city] = {"strade": n, "verificate": ver, "per_colore": dict(count), "celle": sorted(cells),
                       "data": json.loads(meta.read_text())["updated"] if meta and meta.exists() else ""}
        print(city, n, "strade,", len(cells), "celle, la più grande", max(p.stat().st_size for p in (OUT / city).glob("*.json")) // 1000, "KB")
    dump(OUT / "index.json", index)


def lines_in(path):
    """[(score, [(lon, lat)])] di un file cella, curato o automatico"""
    d = json.loads(Path(path).read_text(encoding="utf-8"))
    if "f" in d:
        return [(SCORE[p["classificazione"]], decode(s)) for p, ls, _ in d["f"] for s in ls] + [(a[1], decode(a[3])) for a in d["add"]]
    return [(r[2], decode(s)) for r in d["s"] for s in r[5]]


def merc(c):
    s = math.sin(math.radians(c[1]))
    return (c[0] + 180) / 360, 0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)


ORDER = (3, 2, 1, 4, 5)  # i colori pericolosi sopra: da lontano la mappa non deve sembrare più sicura di com'è
RGB = {1: (39, 174, 96), 2: (25, 118, 210), 3: (230, 148, 10), 4: (229, 57, 53), 5: (26, 26, 26)}


def render(job):
    """un'immagine z8 e tutte le sue figlie z9-z10, oppure una sola immagine degli zoom più bassi"""
    from PIL import Image, ImageDraw
    (z0, x0, y0), files, zs = job
    segs = [(s, [merc(p) for p in l]) for f in files for s, l in lines_in(f)]
    segs.sort(key=lambda r: ORDER.index(r[0]))
    size = 0
    for z in zs:
        k, S = 2 ** (z - z0), 1024  # disegno doppio, poi ridotto: linee morbide
        for tx in range(x0 * k, (x0 + 1) * k):
            for ty in range(y0 * k, (y0 + 1) * k):
                W, im = 2 ** z * S, Image.new("RGBA", (S, S), (0, 0, 0, 0))
                dr, hit = ImageDraw.Draw(im), False
                for s, l in segs:
                    if z < 7 and s == 3:
                        continue  # da molto lontano solo i colori che dicono qualcosa
                    q = [(x * W - tx * S, y * W - ty * S) for x, y in (l if z > 8 else (l[0], l[-1]) if z < 7 else l[::2] + l[-1:])]
                    xs, ys = [p[0] for p in q], [p[1] for p in q]
                    if max(xs) < -4 or min(xs) > S + 4 or max(ys) < -4 or min(ys) > S + 4:
                        continue
                    dr.line(q, fill=RGB[s] + (255,), width=1 if z < 7 else 3 if z == 10 and s != 3 else 2)
                    hit = True
                p = PAN / str(z) / str(tx) / f"{ty}.webp"
                if not hit:
                    p.unlink(missing_ok=True)
                    continue
                p.parent.mkdir(parents=True, exist_ok=True)
                im.resize((512, 512), Image.BOX).save(p, quality=45, alpha_quality=50, method=4)
                size += p.stat().st_size
    return size


def panorama(only=None):
    files = [f for d in ("italia", "celle") for f in (ROOT / d).glob("*/*.json")]
    where = defaultdict(set)
    for f in files:
        a, b = map(int, f.stem.split("_"))
        for dy in (-0.3, 0, 1, 1.3):  # una linea può uscire un po' dalla sua cella
            for dx in (-0.3, 0, 1, 1.3):
                x, y = merc(((b + dx) / 10, (a + dy) / 10))
                for z in (4, 5, 6, 7, 8):
                    where[z, int(x * 2 ** z), int(y * 2 ** z)].add(str(f))
    jobs = [(k, sorted(v), [8, 9, 10] if k[0] == 8 else [k[0]]) for k, v in where.items()]
    if only:
        jobs = [j for j in jobs if j[0] in only]
    jobs.sort(key=lambda j: -len(j[1]))
    with Pool(4) as pool:
        print(len(jobs), "lavori,", round(sum(pool.imap_unordered(render, jobs)) / 1e6, 1), "MB")



# in Sardegna OSM scrive "sardo/italiano": sulla mappa l'italiano; altrove il primo nome
def label(n, istat):
    if "/" not in n:
        return n
    p = [x.strip() for x in n.split("/")]
    return p[-1] if istat[:3] in ("090", "091", "092", "095") or istat[:3] >= "111" else p[0]


def dense(f):
    seen = defaultdict(set)
    for sid, _, _, _, _, lines, *_ in json.loads(Path(f).read_text(encoding="utf-8"))["s"]:
        for ln in lines:
            for x, y in decode(ln):
                seen[sid[:6], round(x * 200), round(y * 200)].add(sid)
    return {k: len(v) for k, v in seen.items()}


def nomi():
    """italia/nomi.json: [nome, lat, lon, peso, istat]; il punto è dove le strade sono più fitte, non il centro del territorio."""
    bins = defaultdict(Counter)
    with Pool(4) as pool:
        for d in pool.imap_unordered(dense, sorted(str(f) for f in (ROOT / "italia").glob("*/*.json")), 20):
            for (c, x, y), n in d.items():
                bins[c][x, y] += n
    capo = {n for _, n, _ in json.loads((ROOT / "scripts/italia_province.json").read_text(encoding="utf-8"))}
    capo |= {"Reggio Emilia", "Reggio nell'Emilia", "Reggio di Calabria", "Forlì", "Cesena", "Pesaro", "Urbino", "Massa", "Carrara", "Monza", "Aosta",
             "Bolzano", "Bozen - Bolzano", "Bolzano - Bozen", "Barletta", "Andria", "Trani", "Verbania", "Olbia", "Carbonia", "Matera"}
    regione = {"Torino", "Aosta", "Genova", "Venezia", "Trento", "Trieste", "Firenze", "Ancona", "Perugia", "L'Aquila", "Campobasso", "Bari", "Potenza",
               "Catanzaro", "Palermo", "Cagliari"}
    out = []
    for n, _, la, lo, istat, k, _ in json.loads((ROOT / "italia/comuni.json").read_text(encoding="utf-8")):
        b, t = bins.get(istat), label(n, istat)
        if b:
            near = [(i, j, 4 - i * i - j * j) for i in (-1, 0, 1) for j in (-1, 0, 1)]
            x, y = max(sorted(b), key=lambda p: sum(b.get((p[0] + i, p[1] + j), 0) * w for i, j, w in near))
            la, lo = round(y / 200, 3), round(x / 200, 3)
        if t == "Venezia":
            la, lo = 45.4375, 12.3358  # le strade più fitte sono in terraferma
        out.append([t, la, lo, k * (16 if t in regione else 4 if t in capo else 1), istat])
    print(len(out), "comuni;", "capoluoghi non trovati:", sorted(capo - {o[0] for o in out}))
    dump(ROOT / "italia/nomi.json", sorted(out, key=lambda o: (-o[3], o[4])))


if __name__ == "__main__":
    {"nomi": nomi, "celle": celle, "panorama": panorama}[sys.argv[1]]()
