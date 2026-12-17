"""Riassegna municipio (e quartiere generico "Municipio Roma X") alle strade da
import OSM (id > 576) usando i confini reali dei municipi da OSM (admin_level=10).

L'import originale assegnava il municipio con un'approssimazione: ~2/3 delle
strade OSM risultavano nel municipio sbagliato (es. Testaccio nel IX). Il
municipio viene scelto pesando la lunghezza della geometria in ogni municipio.
Strade manuali (id <= 576): corrette solo se la loro geometria (gia' ripulita da
geom_fix.py: omonimi, alias, tratti) non tocca per niente il municipio
dichiarato e il nome non e' condiviso con altre righe (i "tratti" usano il
municipio per dividersi la strada). In quel caso anche il quartiere, inventato
in alcune vecchie righe (es. Via Cagliari "Tufello"), diventa "Municipio Roma X".
Le altre manuali con municipio diverso vengono solo elencate.

Uso: python scripts/fix_municipi_osm.py   (poi python scripts/build_fast.py)
Richiede shapely e dist/streetsmart_roma.geojson (generato da build_fast.py).
"""
import csv, json, urllib.parse, urllib.request
from collections import defaultdict
from pathlib import Path
from shapely.geometry import LineString, shape
from shapely.ops import polygonize, unary_union

ROOT = Path(__file__).resolve().parent.parent
CSV = ROOT / "data/master/streetsmart_roma_completo.csv"
GJ = ROOT / "dist/streetsmart_roma.geojson"
CACHE = ROOT / "data/master/municipi_roma_osm.json"
MIRRORS = ["https://maps.mail.ru/osm/tools/overpass/api/interpreter",
           "https://overpass-api.de/api/interpreter",
           "https://overpass.kumi.systems/api/interpreter"]
QUERY = ('[out:json][timeout:180];area["name"="Roma"]["admin_level"="8"]->.r;'
         'rel["boundary"="administrative"]["admin_level"="10"](area.r);out geom;')


def load_boundaries():
    if CACHE.exists():
        return json.loads(CACHE.read_text())
    for url in MIRRORS:
        try:
            req = urllib.request.Request(url, data=urllib.parse.urlencode({"data": QUERY}).encode())
            data = json.loads(urllib.request.urlopen(req, timeout=240).read())
            if data.get("elements"):
                CACHE.write_text(json.dumps(data))
                return data
        except Exception as e:
            print(f"{url}: {e}")
    raise SystemExit("Nessun mirror Overpass disponibile")


def main():
    polys = {}
    for e in load_boundaries()["elements"]:
        lines = [LineString([(p["lon"], p["lat"]) for p in m["geometry"]])
                 for m in e["members"] if m["type"] == "way" and m.get("role") in ("outer", "")]
        polys[e["tags"]["name"].replace("Municipio Roma ", "")] = unary_union(list(polygonize(unary_union(lines))))
    assert len(polys) == 15, f"attesi 15 municipi, trovati {len(polys)}"

    best, share = {}, {}
    for ft in json.loads(GJ.read_text())["features"]:
        g = shape(ft["geometry"])
        lengths = {m: g.intersection(p).length for m, p in polys.items() if g.intersects(p)}
        if lengths:
            best[ft["properties"]["id"]] = max(lengths, key=lengths.get)
            share[ft["properties"]["id"]] = lengths

    rows = list(csv.DictReader(open(CSV, encoding="utf-8")))
    import sys
    sys.path.insert(0, str(Path(__file__).parent))
    from collections import Counter
    from geom_fix import geom_name
    name_count = Counter(geom_name(r).lower() for r in rows)
    fields = list(rows[0].keys())
    changed, suspects = 0, []
    for r in rows:
        m = best.get(r["id"])
        if not m:
            continue
        if int(r["id"].rsplit("-", 1)[-1]) <= 576:
            if m != r["municipio"]:
                if share[r["id"]].get(r["municipio"], 0) == 0 and name_count[geom_name(r).lower()] == 1:
                    r["municipio"] = m
                    r["quartiere"] = f"Municipio Roma {m}"
                    changed += 1
                else:
                    suspects.append((r["id"], r["nome"], r["municipio"], m))
            continue
        if m != r["municipio"]:
            r["municipio"] = m
            if r["quartiere"].startswith("Municipio Roma"):
                r["quartiere"] = f"Municipio Roma {m}"
            changed += 1
    with open(CSV, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    print(f"Municipio corretto su {changed} strade OSM")
    print(f"Strade manuali con municipio diverso dalla geometria, lasciate (tratti/strade lunghe): {len(suspects)}")
    for s in suspects:
        print("  ", *s)


if __name__ == "__main__":
    main()
