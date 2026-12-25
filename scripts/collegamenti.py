#!/usr/bin/env python3
"""collegamenti.py — Pezzi di strada che mancano ai dataset curati, usati SOLO per calcolare i percorsi.

I tile di Roma, Napoli, Bologna e Milano contengono solo vie con nome: rampe, bretelle e ciclabili senza nome mancano,
e "Più veloce" faceva giri inutili (Roma, 40 tragitti: 14 più lunghi del 5%, fino al 35%). Confronta gli estratti OSM
provinciali (vedi italia.py) coi tile e salva i tratti assenti in collegamenti/<città>.json: {"add": [[nome, score, ow, linea]], "ow": [[verso, linea]]}.
"ow" corregge i sensi unici dei tile pezzo per pezzo: lì il verso vale per l'intera linea, e 3 metri contromano per errore
(Viale di Valle Giulia) allungavano un percorso di 2 km. Verso: 1 = nel verso dei punti, 0 = doppio senso.
Se la via esiste nei tile il colore è quello curato (il tratto più vicino con quel nome), mai quello automatico.

    python scripts/collegamenti.py [roma|napoli|bologna|milano|all]     # dopo ogni build o riconciliazione, ~1 min
"""
import json
import sys
import tempfile
import urllib.parse
from collections import defaultdict
from pathlib import Path

import shapely
from shapely.geometry import Point

sys.path.insert(0, str(Path(__file__).parent))
from italia import ROOT, SRC, Reader, classify_street, enc, get, metres, ow_of, simplify  # noqa: E402
from oneway import CITIES, lines_of, tile_files  # noqa: E402

ISTAT = {"roma": "058091", "napoli": "063049", "bologna": "037006", "milano": "015146"}
SCORE = {"verde": 1, "blu": 2, "giallo": 3, "rosso": 4, "nero": 5}


def build(city, pbf=None):
    segs, named = {}, defaultdict(list)  # segs: (a, b) -> si può andare da a verso b
    k = lambda c: (round(c[0], 5), round(c[1], 5))  # noqa: E731
    for f in tile_files(CITIES[city]):
        for ft in json.loads(f.read_text(encoding="utf-8"))["features"]:
            ows = ft["properties"].get("ow") or 0
            for li, ln in enumerate(lines_of(ft["geometry"])):
                pts, d = [k(c) for c in ln], ows[li] if isinstance(ows, list) else ows
                for a, b in zip(pts, pts[1:]):
                    segs[a, b] = segs.get((a, b), False) or d != -1
                    segs[b, a] = segs.get((b, a), False) or d != 1
                p = ft["properties"]
                named[p["nome"].strip().lower()].append((pts[len(pts) // 2], SCORE[p["classificazione"]]))
    plan = json.loads((ROOT / "scripts" / "italia_province.json").read_text(encoding="utf-8"))
    r = Reader()
    with tempfile.TemporaryDirectory() as tmp:
        if not pbf:
            pbf = Path(tmp) / "p.osm.pbf"
            get(SRC + urllib.parse.quote(next(p[2] for p in plan if p[0] == ISTAT[city][:3])), pbf)
        r.apply_file(str(pbf), locations=True)
    zone = r.comuni[ISTAT[city]][1]
    shapely.prepare(zone)
    out, fix, tot, both = [], [], 0, defaultdict(bool)
    for t, pts in r.ways:  # verso vero di ogni segmento (due way sullo stesso segmento: vale la più permissiva)
        d = ow_of(t)
        for a, b in zip(pts, pts[1:]):
            both[a[1:], b[1:]] |= d != -1
            both[b[1:], a[1:]] |= d != 1
    for t, pts in r.ways:
        if t.get("bicycle") == "no" or not zone.intersects(Point(pts[len(pts) // 2][1:])):
            continue
        score = classify_street(t)[1]
        name = (t.get("name") or t.get("ref") or "").strip()
        same = named.get(name.lower())
        if same:
            m = pts[len(pts) // 2][1:]
            score = min(same, key=lambda s: (s[0][0] - m[0]) ** 2 + (s[0][1] - m[1]) ** 2)[1]
        run = []
        for a, b in list(zip(pts, pts[1:])) + [(None, None)]:
            if a and a[1:] != b[1:] and (a[1:], b[1:]) not in segs:
                run = run or [a]
                run.append(b)
            elif run:
                line = simplify(run, r.uses)
                out.append([name, score, ow_of(t), enc(line)])
                tot += metres(line)
                run = []
    done = set()
    for t, pts in r.ways:
        run, last = [], None
        for a, b in [(a[1:], b[1:]) for a, b in zip(pts, pts[1:])] + [(None, None)]:
            d = None
            if a and a != b and (a, b) in segs and (a, b) not in done and (segs[a, b], segs[b, a]) != (both[a, b], both[b, a]):
                d = 0 if both[a, b] and both[b, a] else 1 if both[a, b] else -1
                done |= {(a, b), (b, a)}
            if d != last and run:
                fix.append([last, enc(run)] if last >= 0 else [1, enc(run[::-1])])
                run = []
            if d is not None:
                run = run or [a]
                run.append(b)
            last = d
    p = ROOT / "collegamenti" / f"{city}.json"
    p.parent.mkdir(exist_ok=True)
    p.write_text(json.dumps({"add": out, "ow": fix}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{city}: {len(out)} tratti mancanti, {tot / 1000:.0f} km, {len(fix)} sensi unici corretti ({sum(f[0] == 0 for f in fix)} aperti), {p.stat().st_size / 1e6:.2f} MB")
    if not 50 < len(out) < 60000:
        raise SystemExit(f"{city}: numero di tratti anomalo")


if __name__ == "__main__":
    arg = sys.argv[1] if len(sys.argv) > 1 else "all"
    for c in (ISTAT if arg == "all" else [arg]):
        build(c)
