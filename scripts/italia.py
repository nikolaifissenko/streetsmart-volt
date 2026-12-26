#!/usr/bin/env python3
"""italia.py — Mappa d'Italia, una provincia alla volta (classificazione automatica da OSM).

Fonte: estratti provinciali OSM Italia (osmit-estratti.wmcloud.org, ODbL, aggiornati ogni giorno).
Niente Overpass, niente Claude: gira da solo in .github/workflows/italia.yml.

    python scripts/italia.py --next 2           # le prossime 2 province da fare (o le più vecchie)
    python scripts/italia.py Firenze            # una provincia per nome
    python scripts/italia.py Bologna --out /tmp/x --all-comuni   # prova, senza toccare italia/

Output in italia/:
    index.json              province fatte: nome, data, strade, km per colore, celle
    comuni.json             [nome, provincia, lat, lon, istat, strade, [s, w, n, e]] per la ricerca
    <istat prov>/<cella>.json   strade in celle da 0,1 gradi, formato compatto (vedi pack())
    correzioni.csv          correzioni manuali e segnalazioni: VINCONO SEMPRE sul dato automatico

Id stabile: SS-<istat comune>-<hash del nome>: resta uguale quando si rigenera la provincia.
Le città curate (Roma, Napoli, Bologna, Milano) sono escluse: hanno i loro dataset.
Se un controllo di qualità fallisce la provincia NON viene scritta e lo script esce con errore.
"""
import argparse
import csv
import datetime
import hashlib
import json
import math
import re
import shutil
import sys
import tempfile
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path

import osmium
import shapely
from shapely import wkb
from shapely.geometry import LineString, Point

sys.path.insert(0, str(Path(__file__).parent))
from build_city import DANGER_ORDER, classify_street  # noqa: E402
from oneway import bike_exempt  # noqa: E402

ROOT = Path(__file__).parent.parent
OUT = ROOT / "italia"
SRC = "https://osmit-estratti.wmcloud.org/output/"
CURATED = {"058091", "063049", "037006", "015146"}  # Roma, Napoli, Bologna, Milano
CELL = 0.1
ROADS = {"trunk", "primary", "secondary", "tertiary", "unclassified", "residential",
         "living_street", "pedestrian", "cycleway"}
ROADS |= {h + "_link" for h in ("trunk", "primary", "secondary", "tertiary")}
CLS = ["", "verde", "blu", "giallo", "rosso", "nero"]


def usable(t):
    """Strade per la mappa: fuori autostrade, strade private e quelle vietate alle bici."""
    h = t.get("highway")
    if h in ("path", "footway", "track"):
        return t.get("bicycle") == "designated"
    if h not in ROADS or t.get("motorroad") == "yes" or (t.get("area") == "yes" and h != "pedestrian"):
        return False
    if t.get("access") in ("private", "no") and t.get("bicycle") not in ("yes", "designated", "permissive"):
        return False
    return True


RURAL_NOTE = "strada extraurbana senza limite indicato: di norma 90 km/h, senza ciclabile"


def rural_flags(ways, built, mids):
    """Fuori dai centri abitati: né dentro un'area edificata, né con strade residenziali o tante vie diverse attorno (~150 m)."""
    town = set()
    if built:
        town = {int(i) for i in shapely.STRtree(built).query(mids, predicate="intersects")[0]}
    near, names = defaultdict(set), defaultdict(set)
    for i, (t, p) in enumerate(ways):
        if t["highway"] in ("residential", "living_street", "pedestrian"):
            for q in p:
                near[(round(q[1] / 0.002), round(q[2] / 0.0015))].add(i)
        if t.get("name"):
            for q in p:
                names[(round(q[1] / 0.002), round(q[2] / 0.0015))].add(t["name"])
    out = []
    for i, m in enumerate(mids):
        x, y = round(m.x / 0.002), round(m.y / 0.0015)
        around = [(x + a, y + b) for a in (-1, 0, 1) for b in (-1, 0, 1)]
        streets = set().union(*(near.get(k, ()) for k in around)) - {i}
        other = set().union(*(names.get(k, ()) for k in around)) - {ways[i][0].get("name")}
        out.append(i not in town and len(streets) < 3 and len(other) < 4)
    return out


def ow_of(t):
    if t.get("oneway") not in ("yes", "true", "1", "-1") and t.get("junction") not in ("roundabout", "circular"):
        return 0
    if bike_exempt(t):
        return 0
    return -1 if t.get("oneway") == "-1" else 1


class Reader(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.ways, self.comuni, self.uses, self.built = [], {}, Counter(), []
        self.fab = osmium.geom.WKBFactory()

    def way(self, w):
        t = {k.k: k.v for k in w.tags} if "highway" in w.tags else None
        if not t or not usable(t):
            return
        pts = [(n.ref, round(n.lon, 5), round(n.lat, 5)) for n in w.nodes if n.location.valid()]
        if len(pts) >= 2:
            self.ways.append((t, pts))
            self.uses.update({p[0] for p in pts})

    def area(self, a):
        if a.tags.get("landuse") in ("residential", "commercial", "retail", "industrial"):
            try:
                self.built.append(wkb.loads(self.fab.create_multipolygon(a), hex=True))
            except RuntimeError:
                pass  # poligono disegnato male su OSM
        if a.tags.get("boundary") == "administrative" and a.tags.get("admin_level") == "8":
            istat = a.tags.get("ref:ISTAT")
            if istat:
                self.comuni[istat] = (a.tags.get("name"), wkb.loads(self.fab.create_multipolygon(a), hex=True))


def metres(c):
    k = math.cos(math.radians(c[0][1]))
    return sum(math.hypot((b[0] - a[0]) * k, b[1] - a[1]) for a, b in zip(c, c[1:])) * 111320


def simplify(pts, uses):
    """Toglie i punti superflui (~2 m) ma mai gli incroci: servono al calcolo dei percorsi."""
    out, run = [], [pts[0]]
    for i, p in enumerate(pts[1:], 1):
        run.append(p)
        if uses[p[0]] > 1 or i == len(pts) - 1:
            c = [q[1:] for q in run]
            if len(c) > 2:
                c = list(LineString(c).simplify(2e-5).coords)
            out += c if not out else c[1:]
            run = [p]
    return out


def enc(coords):
    """Encoded polyline (precisione 5), ordine lat,lon come Google."""
    res, prev = [], (0, 0)
    for lon, lat in coords:
        cur = (round(lat * 1e5), round(lon * 1e5))
        for d in (cur[0] - prev[0], cur[1] - prev[1]):
            d = ~(d << 1) if d < 0 else d << 1
            while d >= 0x20:
                res.append(chr((0x20 | (d & 0x1F)) + 63))
                d >>= 5
            res.append(chr(d + 63))
        prev = cur
    return "".join(res)


def cell_of(lon, lat):
    return f"{math.floor(lat / CELL + 1e-9)}_{math.floor(lon / CELL + 1e-9)}"


def corrections():
    p = OUT / "correzioni.csv"
    if not p.exists():
        return {}
    with open(p, encoding="utf-8") as f:
        return {r["id"]: r for r in csv.DictReader(f)}


def pack(path, code, all_comuni=False, taken=()):
    r = Reader()
    r.apply_file(str(path), locations=True)
    # province sarde nuove (112-119): su OSM i comuni hanno ancora i codici vecchi, valgono tutti quelli nel file
    ids = [i for i in r.comuni if i not in taken and (i.startswith(code) or "112" <= code <= "119")]
    polys = [r.comuni[i][1] for i in ids]
    if not polys:
        raise SystemExit(f"{code}: nessun confine comunale nell'estratto")
    tree = shapely.STRtree(polys)
    mids = [Point(p[len(p) // 2][1:]) for _, p in r.ways]
    owner = {}
    for wi, pi in zip(*tree.query(mids, predicate="intersects")):
        owner.setdefault(int(wi), ids[int(pi)])
    rural = rural_flags(r.ways, r.built, mids)
    groups = defaultdict(list)
    for i, (t, p) in enumerate(r.ways):
        ist = owner.get(i)
        if not ist or (ist in CURATED and not all_comuni):
            continue
        res = classify_street(t)
        # regola approvata da Nikolai (25 dic 2026): provinciali fuori città senza limite indicato = rosse
        if (res[0] == "giallo" and rural[i] and not re.search(r"\d", t.get("maxspeed", "")) and t.get("lit") != "yes"
                and (t["highway"].startswith("tertiary") or re.match(r"(SP|SR|SS)", t.get("ref", "")))):
            res = ("rosso", 4, RURAL_NOTE) + tuple(res[3:])
        if t["highway"].endswith("_link") and not t.get("name"):
            t = {**t, "name": "Svincolo"}
        name, ref = (t.get("name") or "").strip(), (t.get("ref") or "").strip()
        c = [q[1:] for q in p]
        cell = cell_of(*c[len(c) // 2])
        if name and name != "Svincolo":
            key = (ist, name, "")
        elif ref:  # provinciali e statali senza nome: un colore per tratto, non per tutta la strada
            key = (ist, ref, CLS[res[1]])
        else:
            label = name or ("Pista ciclabile" if res[0] == "verde" else "Strada senza nome")
            key = (ist, label, CLS[res[1]] + cell)
        groups[key].append((res, cell, simplify(p, r.uses), ow_of(t), 0 if t.get("bicycle") != "no" else 1, metres(c)))

    fix, used = corrections(), set()
    cells, km, per_comune, seen = defaultdict(lambda: {"c": {}, "n": [], "s": []}), Counter(), Counter(), set()
    for (ist, name, extra), ws in sorted(groups.items()):
        votes = Counter()
        for w in ws:
            votes[w[0][0]] += w[5]
        win = max(votes, key=lambda k: (round(votes[k]), DANGER_ORDER[k]))
        res = max((w for w in ws if w[0][0] == win), key=lambda w: w[5])[0]
        h = hashlib.sha1(f"{name}|{extra}".encode()).hexdigest()
        sid = f"{ist}-{h[:7]}"
        if sid in seen:  # rarissimo: due nomi diversi con le stesse 7 cifre (Gela, Via Sicani)
            sid = f"{ist}-{h[:10]}"
        if sid in seen:
            raise SystemExit(f"id doppio {sid} ({name})")
        seen.add(sid)
        score, note, nt = res[1], res[2], 0
        f = fix.get("SS-" + sid)
        if f:
            used.add(sid)
            score, note, nt = DANGER_ORDER[f["classificazione"]], f["note"], int(f["n_testimonianze"] or 0)
        per_comune[ist] += 1
        km[CLS[score]] += sum(w[5] for w in ws) / 1000
        by_cell = defaultdict(list)
        for w in ws:
            by_cell[w[1]].append(w)
        for cell, part in by_cell.items():
            d = cells[cell]
            d["c"][ist] = r.comuni[ist][0]
            if note not in d["n"]:
                d["n"].append(note)
            row = [sid, name, score, d["n"].index(note), res[4], [enc(w[2]) for w in part]]
            ow, nb = [w[3] for w in part], [w[4] for w in part]
            tail = [ow if any(ow) else 0, nb if any(nb) else 0, nt]
            while tail and not tail[-1]:
                tail.pop()
            d["s"].append(row + tail)
    lost = [k for k in fix if k[3:9] in ids and k[3:] not in used]
    if lost:
        print(f"  ATTENZIONE: {len(lost)} correzioni senza strada corrispondente: {lost[:5]}")
    comuni = []
    for i in ids:
        if per_comune[i]:
            nm, g = r.comuni[i]
            w, s, e, n = g.bounds
            c = g.representative_point()
            comuni.append([nm, code, round(c.y, 4), round(c.x, 4), i, per_comune[i], [round(v, 3) for v in (s, w, n, e)]])
    return cells, comuni, km, len(ids), len(seen)


def check(name, code, cells, comuni, km, n_com, n, old):
    """Controlli bloccanti: meglio nessun dato che un dato sbagliato."""
    err = []
    expected = sum(1 for c in comuni) + len([c for c in CURATED if c.startswith(code)])
    if expected < n_com * 0.98:
        err.append(f"solo {expected} comuni su {n_com} hanno strade")
    if n < 200:
        err.append(f"solo {n} strade")
    if old and n < old["strade"] * 0.9:
        err.append(f"strade scese da {old['strade']} a {n}")
    tot = sum(km.values()) or 1
    if km["giallo"] / tot < 0.25:
        err.append(f"gialle solo {km['giallo'] / tot:.0%}: tag anomali")
    for k in cells:
        la, lo = (int(x) * CELL for x in k.split("_"))
        if not (35 <= la <= 47.2 and 6.5 <= lo <= 18.6):
            err.append(f"cella {k} fuori dall'Italia")
    if err:
        raise SystemExit(f"{name}: CONTROLLO FALLITO: " + "; ".join(err))


def get(url, dest):
    req = urllib.request.Request(url, headers={"User-Agent": "StreetSmart-Build/5.0"})
    for i in range(3):
        try:
            with urllib.request.urlopen(req, timeout=90) as a, open(dest, "wb") as b:
                shutil.copyfileobj(a, b)
            return
        except OSError as e:
            err = e
    raise SystemExit(f"download fallito: {url} ({err})")


def dump(p, o):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(o, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def load(p, default):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("province", nargs="*")
    ap.add_argument("--next", type=int, default=0)
    ap.add_argument("--out", type=Path, default=OUT)
    ap.add_argument("--pbf", type=Path, help="usa un estratto già scaricato")
    ap.add_argument("--all-comuni", action="store_true", help="include le città curate (solo per prove)")
    a = ap.parse_args()
    plan = load(ROOT / "scripts" / "italia_province.json", [])  # [codice, nome, file], in ordine di priorità
    index = load(a.out / "index.json", {})
    todo = [p for p in plan if p[1] in a.province or p[0] in a.province]
    if len(todo) < len(a.province):
        raise SystemExit("provincia non trovata in scripts/italia_province.json")
    if a.next:
        new = [p for p in plan if p[0] not in index]
        # finita l'Italia, si ricomincia dalla provincia più vecchia: i dati restano freschi
        todo += (new or sorted(plan, key=lambda p: index[p[0]]["data"]))[:a.next]
    failed = []
    for code, name, file in todo:
        try:
            with tempfile.TemporaryDirectory() as tmp:
                pbf = a.pbf or Path(tmp) / "p.osm.pbf"
                if not a.pbf:
                    get(SRC + urllib.parse.quote(file), pbf)
                taken = {c[4] for c in load(a.out / "comuni.json", []) if c[1] != code}
                cells, comuni, km, n_com, n = pack(pbf, code, a.all_comuni, taken)
            check(name, code, cells, comuni, km, n_com, n, index.get(code))
        except SystemExit as e:
            print(e)
            failed.append(name)
            continue
        shutil.rmtree(a.out / code, ignore_errors=True)
        for k, d in cells.items():
            dump(a.out / code / f"{k}.json", d)
        index[code] = {"nome": name, "data": datetime.date.today().isoformat(), "strade": n,
                       "km": {k: round(v) for k, v in km.items()}, "celle": sorted(cells)}
        dump(a.out / "index.json", index)
        rest = [c for c in load(a.out / "comuni.json", []) if c[1] != code]
        dump(a.out / "comuni.json", sorted(rest + comuni, key=lambda c: c[0]))
        size = sum(f.stat().st_size for f in (a.out / code).glob("*.json"))
        print(f"{name}: {n} strade, {len(comuni)} comuni, {len(cells)} celle, {size / 1e6:.1f} MB, km {index[code]['km']}")
    print(f"Province fatte: {len(index)}/{len(plan)}")
    if failed:
        raise SystemExit("Fallite: " + ", ".join(failed))


if __name__ == "__main__":
    main()
