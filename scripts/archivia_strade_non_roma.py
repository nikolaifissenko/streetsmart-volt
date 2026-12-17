"""Sposta fuori dal dataset le righe che non sono strade di Roma (dicembre 2026).

L'import OSM (area "Roma" admin_level=8) ha raccolto anche strade di altri
luoghi chiamati Roma: Roma (Texas) -> "Fresno Avenue", "1st Street"...;
un comune rumeno -> "Strada Albinelor"...; e altre centinaia di nomi che
oggi su OSM non esistono nel bbox di Roma. Non hanno geometria, quindi non
comparivano in mappa, ma gonfiavano il conteggio e sporcavano il CSV.

Criterio (prudente): nessuna segnalazione reale, nessun alias in geom_fix,
e nome gia' cercato su OSM nel bbox di Roma senza risultato (cache = None).
Le righe NON vengono cancellate: vanno in data/master/archivio_non_roma.csv,
da cui si possono ripristinare.
"""
import csv, json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from geom_fix import GEOM_ALIAS, geom_name  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
CSV = ROOT / "data/master/streetsmart_roma_completo.csv"
ARCH = ROOT / "data/master/archivio_non_roma.csv"
CACHE = ROOT / "data/master/.geocode_cache.json"

cache = json.loads(CACHE.read_text(encoding="utf-8"))
rows = list(csv.DictReader(open(CSV, encoding="utf-8")))
fields = list(rows[0].keys())
keep, out = [], []
for r in rows:
    key = geom_name(r).lower()
    junk = (int(r["n_testimonianze"] or 0) == 0 and r["id"] not in GEOM_ALIAS
            and key in cache and cache[key] is None) or r["nome"].strip() in ("-", "")
    (out if junk else keep).append(r)

old = list(csv.DictReader(open(ARCH, encoding="utf-8"))) if ARCH.exists() else []
for path, data in ((CSV, keep), (ARCH, old + out)):
    with open(path, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(data)
print(f"Archiviate {len(out)} righe -> {ARCH.name}; restano {len(keep)} strade")
