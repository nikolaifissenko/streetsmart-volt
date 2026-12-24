#!/usr/bin/env python3
"""Sensi unici per il percorso sicuro della PWA.

Le geometrie dei tile sono i tratti (way) OSM nel loro ordine originale di nodi:
per sapere in che direzione si può pedalare basta sapere quali tratti OSM sono a
senso unico. Questo script scarica da Overpass i tratti con `oneway` nel bbox
della città, ne ricava l'insieme dei segmenti orientati e scrive in ogni feature
dei tile la property `ow`: per ogni linea della geometria 1 = si percorre solo
nel verso dei punti, -1 = solo al contrario, 0 = doppio senso (LineString:
numero; MultiLineString: lista). Feature senza sensi unici: nessuna property.

Esclusi (le bici possono andare in entrambi i sensi): `oneway:bicycle=no`,
`cycleway*=opposite*` / contraflow, `oneway=no|reversible|alternating`.

Uso: python scripts/oneway.py [roma|napoli|bologna|milano|all] [--refetch]
Cache dei segmenti (gitignored): data/oneway/<città>.json. build_fast.py lo
richiama da solo per Roma; per le altre città va rilanciato dopo build_city.py
/ build_milano.py (i reconcile_* preservano la property).
"""
import gzip
import json
import math
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).parent.parent
CACHE_DIR = ROOT / "data" / "oneway"
CITIES = {
    "roma": ROOT / "tiles",
    "napoli": ROOT / "cities" / "napoli" / "tiles",
    "bologna": ROOT / "cities" / "bologna" / "tiles",
    "milano": ROOT / "cities" / "milano" / "tiles",
}
OVERPASS_URLS = [
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass-api.de/api/interpreter",
]
# kumi.systems e private.coffee (dic 2026) rispondono 200 con zero risultati per un errore del loro
# database: esclusi, una cella vuota "valida" farebbe sparire i sensi unici di una zona.
USER_AGENT = "StreetSmart-Build/4.0"
ND = 5  # decimali per confrontare i punti (~1 m)


def key(c):
    return f"{c[0]:.{ND}f},{c[1]:.{ND}f}"


def tile_files(tdir):
    return sorted(p for p in tdir.glob("*.geojson"))


def lines_of(geom):
    if not geom:
        return []
    if geom["type"] == "LineString":
        return [geom["coordinates"]]
    if geom["type"] == "MultiLineString":
        return geom["coordinates"]
    return []


def city_bbox(tdir):
    w = s = 999
    e = n = -999
    for tf in tile_files(tdir):
        for f in json.loads(tf.read_text(encoding="utf-8"))["features"]:
            for line in lines_of(f.get("geometry")):
                for x, y in line:
                    w, e, s, n = min(w, x), max(e, x), min(s, y), max(n, y)
    return s, w, n, e


def bike_exempt(tags):
    if tags.get("oneway:bicycle") == "no" or tags.get("bicycle:oneway") == "no":
        return True
    for k, v in tags.items():
        if k.startswith("cycleway") and ("opposite" in v or "contraflow" in v):
            return True
        if k.startswith("cycleway") and k.endswith(":oneway") and v == "no":
            return True
    return False


def _query(bb):
    q = (f'[out:json][timeout:120];way["highway"]["oneway"~"^(yes|true|1|-1)$"]'
         f'({bb[0]:.5f},{bb[1]:.5f},{bb[2]:.5f},{bb[3]:.5f});out tags geom;')
    data = urllib.parse.urlencode({"data": q}).encode()
    for url in OVERPASS_URLS:
        try:
            req = urllib.request.Request(url, data=data, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=150) as r:
                res = json.loads(r.read().decode())
            if "error" in res.get("remark", "").lower():  # timeout lato server: 200 ma vuoto, NON è "zero sensi unici"
                raise RuntimeError(res["remark"][:80])
            return res["elements"]
        except Exception as ex:  # noqa: BLE001
            print(f"    errore {url.split('/')[2]}: {str(ex)[:60]}", flush=True)
    return None


def city_points(tdir):
    """Punti delle strade (campionati): servono a saltare le celle del bbox senza strade nostre."""
    pts = []
    for tf in tile_files(tdir):
        for f in json.loads(tf.read_text(encoding="utf-8"))["features"]:
            for line in lines_of(f.get("geometry")):
                pts.extend(line[::5] + [line[-1]])
    return pts


def fetch(s, w, n, e, grid=3, partial=None, pts=None):
    """Griglia grid×grid; una cella che va in timeout si divide in 4 (fino a 3 livelli).
    Con `partial` (file) salva l'avanzamento dopo ogni cella e riprende da lì se interrotto."""
    segs = set()
    dy, dx = (n - s) / grid, (e - w) / grid
    todo = [((s + i * dy, w + j * dx, s + (i + 1) * dy, w + (j + 1) * dx), 0)
            for i in range(grid) for j in range(grid)]
    if partial and partial.exists():
        st = json.loads(partial.read_text())
        segs, todo = set(st["segs"]), [(tuple(b), d) for b, d in st["todo"]]
        print(f"  riprendo: {len(todo)} celle da fare, {len(segs)} segmenti già scaricati")
    while todo:
        bb, depth = todo.pop()
        if pts is not None and not any(bb[0] <= y <= bb[2] and bb[1] <= x <= bb[3] for x, y in pts):
            continue  # nessuna nostra strada in questa cella: inutile interrogare Overpass
        els = _query(bb)
        if els is None:
            if depth >= 3:
                for wait in (30, 60, 120, 240):
                    time.sleep(wait)
                    els = _query(bb)
                    if els is not None:
                        break
                if els is None:
                    raise SystemExit("Overpass non risponde: riprova più tardi")
            else:
                ms, mw = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2
                todo += [((bb[0], bb[1], ms, mw), depth + 1), ((bb[0], mw, ms, bb[3]), depth + 1),
                         ((ms, bb[1], bb[2], mw), depth + 1), ((ms, mw, bb[2], bb[3]), depth + 1)]
                print(f"  cella divisa (livello {depth + 1})", flush=True)
                continue
        for el in els:
            tags = el.get("tags", {})
            if bike_exempt(tags) or not el.get("geometry"):
                continue
            wp = [(p["lon"], p["lat"]) for p in el["geometry"]]
            if tags.get("oneway") == "-1":
                wp.reverse()
            for a, b in zip(wp, wp[1:]):
                segs.add(key(a) + ">" + key(b))
        print(f"  cella ok: {len(els)} tratti, segmenti totali {len(segs)}, restano {len(todo)}", flush=True)
        if partial:
            partial.parent.mkdir(parents=True, exist_ok=True)
            partial.write_text(json.dumps({"segs": sorted(segs), "todo": todo}))
    if partial and partial.exists():
        partial.unlink()
    return segs


def seg_len(a, b):
    return math.hypot((b[0] - a[0]) * 111320 * math.cos(math.radians(a[1])), (b[1] - a[1]) * 110540)


def near_matcher(segs, max_m=6.0, min_cos=0.85, cell=0.0005):
    """Returns near(a, b): +1 / -1 if a one-way segment lies within max_m metres of the midpoint of a->b and
    runs parallel to it (same / opposite direction), else 0. For tile geometry a bit older than OSM.
    Tie between opposite directions = the node where two carriageways merge: the piece beyond it is two-way,
    so None: no vote (it used to take whichever came first in set order, different at every run)."""
    kx = 111320 * math.cos(math.radians(42)); ky = 110540
    grid = {}
    lst = []
    for sg in sorted(segs):
        pa, pb = sg.split(">")
        ax, ay = map(float, pa.split(",")); bx, by = map(float, pb.split(","))
        i = len(lst); lst.append((ax, ay, bx, by))
        n = max(1, int(math.hypot((bx - ax) * kx, (by - ay) * ky) / 30))
        for t in range(n + 1):
            x, y = ax + (bx - ax) * t / n, ay + (by - ay) * t / n
            grid.setdefault((int(x // cell), int(y // cell)), set()).add(i)

    def near(a, b):
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        dx, dy = (b[0] - a[0]) * kx, (b[1] - a[1]) * ky
        L = math.hypot(dx, dy)
        if L < 0.5:
            return 0
        cx, cy = int(mx // cell), int(my // cell)
        dist = {1: max_m, -1: max_m}
        for gx in (cx - 1, cx, cx + 1):
            for gy in (cy - 1, cy, cy + 1):
                for i in grid.get((gx, gy), ()):
                    ax, ay, bx, by = lst[i]
                    ux, uy = (bx - ax) * kx, (by - ay) * ky
                    ul = math.hypot(ux, uy)
                    if ul < 0.5:
                        continue
                    c = (dx * ux + dy * uy) / (L * ul)
                    if abs(c) < min_cos:
                        continue
                    px, py = (mx - ax) * kx, (my - ay) * ky
                    t = max(0.0, min(1.0, (px * ux + py * uy) / (ul * ul)))
                    d = math.hypot(px - t * ux, py - t * uy)
                    s = 1 if c > 0 else -1
                    dist[s] = min(dist[s], d)
        if dist[1] == dist[-1] == max_m:
            return 0
        if abs(dist[1] - dist[-1]) < 0.01:
            return None
        return 1 if dist[1] < dist[-1] else -1
    return near


def annotate(city, refetch=False):
    tdir = CITIES[city]
    # cache gzip versionata (~1,5 MB per Roma): così build_fast.py non dipende da Overpass, spesso giù
    cache = CACHE_DIR / f"{city}.json.gz"
    old = CACHE_DIR / f"{city}.json"
    if old.exists() and not cache.exists():
        cache.write_bytes(gzip.compress(old.read_bytes()))
        old.unlink()
    if cache.exists() and not refetch:
        segs = set(json.loads(gzip.decompress(cache.read_bytes())))
    else:
        print(f"{city}: scarico i sensi unici da Overpass…")
        segs = fetch(*city_bbox(tdir), grid=6 if city == "roma" else 3, partial=CACHE_DIR / f"{city}.partial.json",
                     pts=city_points(tdir))
        CACHE_DIR.mkdir(parents=True, exist_ok=True)
        cache.write_bytes(gzip.compress(json.dumps(sorted(segs)).encode()))
    near = near_matcher(segs)
    n_feat = n_lines = n_near = 0
    for tf in tile_files(tdir):
        gj = json.loads(tf.read_text(encoding="utf-8"))
        for f in gj["features"]:
            f["properties"].pop("ow", None)
            dirs = []
            for line in lines_of(f.get("geometry")):
                votes = []  # +1 / -1 / 0 (two-way) / None (tie) per segment
                for a, b in zip(line, line[1:]):
                    ka, kb = key(a), key(b)
                    if ka + ">" + kb in segs:
                        votes.append(1)
                    elif kb + ">" + ka in segs:
                        votes.append(-1)
                    else:
                        # geometry of the tile slightly different from current OSM (e.g. Piazza Venezia redrawn
                        # after the Metro C works): match a parallel one-way segment within a few metres
                        votes.append(near(a, b))
                        n_near += bool(votes[-1])
                if None in votes:
                    # ties don't vote and the rest weighs by length: a 4 m piece must not decide for 140 m
                    w = [0 if v is None else seg_len(a, b) for v, a, b in zip(votes, line, line[1:])]
                else:
                    w = [1] * len(votes)
                fw = sum(x for x, v in zip(w, votes) if v == 1)
                bw = sum(x for x, v in zip(w, votes) if v == -1)
                tot = sum(w)
                need = tot * (0.4 if None in votes else 0.5)  # when in doubt keep the one-way: riding against traffic is worse
                d = 1 if fw > bw and fw >= need else -1 if bw > fw and bw >= need else 0
                dirs.append(d)
            if any(dirs):
                f["properties"]["ow"] = dirs[0] if f["geometry"]["type"] == "LineString" else dirs
                n_feat += 1
                n_lines += sum(1 for d in dirs if d)
        tf.write_text(json.dumps(gj, ensure_ascii=False), encoding="utf-8")
    print(f"{city}: {n_feat} strade con tratti a senso unico ({n_lines} tratti; {n_near} segmenti agganciati per vicinanza)")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    which = args[0] if args else "all"
    for c in (CITIES if which == "all" else [which]):
        annotate(c, "--refetch" in sys.argv)
