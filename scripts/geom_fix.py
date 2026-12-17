"""Correzioni geometria per build_fast.py (dicembre 2026).

build_fast aggancia la geometria OSM per NOME, il che causava:
1. omonimi fuori Roma (il bbox include Fiumicino, Ciampino, Guidonia...)
   fusi nella stessa strada -> ritaglio sul confine del comune di Roma;
2. strade manuali con nome diverso da OSM (es. "Via Condotti" vs
   "Via dei Condotti") agganciate a una via omonima sbagliata -> GEOM_ALIAS;
3. piu' righe con lo stesso nome (es. 7 "tratti" di Via Nomentana) disegnate
   tutte sull'intera strada, una sopra l'altra con colori diversi -> i pezzi
   della strada vengono divisi per municipio della riga; se nello stesso
   municipio restano piu' righe, la geometria va al colore di maggioranza
   (parita' -> il piu' pericoloso) e le altre restano senza geometria;
4. strade manuali con pezzi lontani tra loro -> si tengono quelli nel
   municipio dichiarato, se ce ne sono.
Richiede shapely. Confini municipi: data/master/municipi_roma_osm.json
(scaricato e messo in cache da fix_municipi_osm.load_boundaries).
"""
import re
from collections import Counter, defaultdict

from shapely.geometry import LineString, MultiLineString, shape
from shapely.ops import polygonize, unary_union

# Nome OSM esatto da usare per la geometria, per ID (non per nome: altre righe
# OSM con lo stesso nome restano agganciate al proprio).
GEOM_ALIAS = {
    "SS-ROM-0069": "Via dei Condotti",
    "SS-ROM-0022": "Via Vittorio Veneto",
    "SS-ROM-0195": "Via Giacinto Carini",
    "SS-ROM-0539": "Corso d'Italia",
    "SS-ROM-0127": "Viale del Vignola",
    "SS-ROM-0125": "Piazzale del Parco della Rimembranza",
}
# Righe senza un nome di strada valido: niente geometria.
NO_GEOM = {"SS-ROM-0575"}  # nome "-"

MANUAL_MAX = 576


def geom_name(row):
    if row["id"] in GEOM_ALIAS:
        return GEOM_ALIAS[row["id"]]
    return re.sub(r"\s*\(.*?\)", "", row["nome"]).strip()


def municipi_polygons(data):
    polys = {}
    for e in data["elements"]:
        lines = [LineString([(p["lon"], p["lat"]) for p in m["geometry"]])
                 for m in e["members"] if m["type"] == "way" and m.get("role") in ("outer", "")]
        polys[e["tags"]["name"].replace("Municipio Roma ", "")] = unary_union(list(polygonize(unary_union(lines))))
    return polys


def _lines(g):
    if g.is_empty:
        return []
    if isinstance(g, LineString):
        return [g] if g.length > 0 else []
    if hasattr(g, "geoms"):
        return [p for sub in g.geoms for p in _lines(sub)]
    return []


def _to_geojson(parts):
    coords = [[[round(x, 7), round(y, 7)] for x, y in p.coords] for p in parts]
    if len(coords) == 1:
        return {"type": "LineString", "coordinates": coords[0]}
    return {"type": "MultiLineString", "coordinates": coords}


def _is_manual(row):
    try:
        return int(row["id"].rsplit("-", 1)[-1]) <= MANUAL_MAX
    except ValueError:
        return False


def resolve(rows, cache, polys):
    """Ritorna {id: geojson geometry o None} e statistiche."""
    roma = unary_union(list(polys.values()))
    groups = defaultdict(list)
    for r in rows:
        if r["id"] not in NO_GEOM:
            groups[geom_name(r).lower()].append(r)

    out, stats = {}, Counter()
    for key, grp in groups.items():
        g = cache.get(key)
        if not g or g.get("type") not in ("LineString", "MultiLineString"):
            continue
        parts = _lines(shape(g).intersection(roma))
        if not parts:
            stats["fuori_roma"] += len(grp)
            continue
        if len(parts) < len(_lines(shape(g))):
            stats["ritagliate"] += 1

        if len(grp) == 1:
            r = grp[0]
            if _is_manual(r) and r["municipio"] in polys and len(parts) > 1:
                blobs = unary_union([p.buffer(0.004) for p in parts])
                blobs = list(blobs.geoms) if hasattr(blobs, "geoms") else [blobs]
                if len(blobs) > 1:
                    keep = [b for b in blobs if b.intersects(polys[r["municipio"]])]
                    if keep:
                        kept = [p for p in parts if any(b.intersects(p) for b in keep)]
                        if len(kept) < len(parts):
                            stats["omonimi_rimossi"] += 1
                        parts = kept
            out[r["id"]] = _to_geojson(parts)
            continue

        # Piu' righe con lo stesso nome: dividi i pezzi per municipio della riga
        munis = sorted({r["municipio"] for r in grp if r["municipio"] in polys})
        buckets = defaultdict(list)
        for p in parts:
            m = min(munis, key=lambda m: polys[m].distance(p.centroid)) if munis else None
            buckets[m].append(p)
        rows_by_m = defaultdict(list)
        for r in grp:
            rows_by_m[r["municipio"] if munis and r["municipio"] in polys else (munis[0] if munis else None)].append(r)
        for m, rs in rows_by_m.items():
            ps = buckets.get(m, [])
            colors = Counter(r["classificazione"] for r in rs)
            top = max(colors.values())
            cands = [r for r in rs if colors[r["classificazione"]] == top]
            # parita' di righe per colore: vince la riga con piu' segnalazioni
            # reali, poi la segnalazione piu' recente, poi il colore piu' pericoloso
            winner = max(cands, key=lambda r: (int(r.get("n_testimonianze") or 0),
                                               r.get("data_segnalazione") or "",
                                               int(r.get("score") or 0)))
            for r in rs:
                out[r["id"]] = _to_geojson(ps) if (r is winner and ps) else None
                if out[r["id"]] is None:
                    stats["sovrapposte_rimosse"] += 1
        stats["gruppi"] += 1
    return out, stats
