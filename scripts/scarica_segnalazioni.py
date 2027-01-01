#!/usr/bin/env python3
"""Scarica le segnalazioni dal Worker (GET /segnalazioni) in un CSV per riconcilia_mese.py.

Uso: python scripts/scarica_segnalazioni.py uscita.csv [dal AAAA-MM-GG, default 2027-01-01]
Chiave: variabile STREETSMART_ADMIN_KEY oppure, nelle sessioni cloud, segreto di rete dell'ambiente (header X-API-Key
aggiunto dal proxy). Il CSV contiene nomi Instagram: salvarlo fuori dal repo, che è pubblico.
"""
import csv
import json
import os
import sys
import urllib.parse
import urllib.request

URL = "https://streetsmart-api.nikolai-fissenko1.workers.dev/segnalazioni"
CAMPI = ["_date", "citta", "strada", "classificazione", "latitudine", "longitudine", "instagram", "fonte", "note", "quartiere", "municipio"]


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    da = sys.argv[2] if len(sys.argv) > 2 else "2027-01-01"
    head = {"User-Agent": "StreetSmart-Build/4.0", "X-API-Key": os.environ.get("STREETSMART_ADMIN_KEY", "proxy")}
    righe, cursor = [], ""
    while cursor is not None:
        q = urllib.parse.urlencode({"da": da, **({"cursor": cursor} if cursor else {})})
        with urllib.request.urlopen(urllib.request.Request(f"{URL}?{q}", headers=head), timeout=60) as r:
            d = json.load(r)
        righe += [r for r in d["submissions"] if r.get("fonte") != "prova"]  # invii di prova
        cursor = d["cursor"]
    righe.sort(key=lambda r: r["_date"])
    with open(sys.argv[1], "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, CAMPI, extrasaction="ignore")
        w.writeheader()
        w.writerows(righe)
    print(f"{len(righe)} segnalazioni dal {da} in {sys.argv[1]}")


if __name__ == "__main__":
    main()
