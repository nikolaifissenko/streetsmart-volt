#!/usr/bin/env python3
"""
campione.py — Estrae 200 punti a caso dalle strade d'Italia per misurare quanto i colori automatici sono giusti.

Campione stratificato per colore; dentro ogni colore la probabilità è proporzionale ai METRI (estrazione sistematica,
province in ordine: copre tutto il paese). Solo dati automatici di italia/, senza Roma, Napoli, Bologna e Milano.
Scrive verifica/campione.json (usato da verifica/index.html) e verifica/campione.csv.

NON rilanciarlo a verifica iniziata: cambiando i dati di partenza cambiano i punti.
"""
import csv
import json
import math
import random
from pathlib import Path

ROOT = Path(__file__).parent.parent
OUT = ROOT / "verifica"
SEED = 20261226
QUOTE = {3: 70, 4: 50, 1: 35, 5: 25, 2: 20}
CLS = ["", "verde", "blu", "giallo", "rosso", "nero"]


def dec(s):
    out, cur, i = [], [0, 0], 0
    while i < len(s):
        for k in (0, 1):
            v = shift = 0
            while True:
                b = ord(s[i]) - 63
                i += 1
                v |= (b & 31) << shift
                shift += 5
                if b < 32:
                    break
            cur[k] += ~(v >> 1) if v & 1 else v >> 1
        out.append((cur[0] / 1e5, cur[1] / 1e5))
    return out


def seg(a, b):
    return math.hypot((b[0] - a[0]) * 111320, (b[1] - a[1]) * 111320 * math.cos(math.radians(a[0])))


def main():
    prov = json.loads((ROOT / "italia/index.json").read_text())
    lines = {c: [] for c in QUOTE}  # (metri, file, indice strada, indice pezzo)
    for code in sorted(prov):
        for f in sorted((ROOT / "italia" / code).glob("*.json")):
            for si, s in enumerate(json.loads(f.read_text())["s"]):
                for gi, g in enumerate(s[5]):
                    p = dec(g)
                    lines[s[2]].append((sum(map(seg, p, p[1:])), f, si, gi))
    rnd = random.Random(SEED)
    km = {c: sum(x[0] for x in v) / 1000 for c, v in lines.items()}
    out = []
    for c, n in QUOTE.items():
        step = km[c] * 1000 / n
        targets = [(k + rnd.random()) * step for k in range(n)]
        acc = 0
        for m, f, si, gi in lines[c]:
            while targets and targets[0] < acc + m:
                rest = targets.pop(0) - acc
                d = json.loads(f.read_text())
                s = d["s"][si]
                p = dec(s[5][gi])
                for a, b in zip(p, p[1:]):
                    q = seg(a, b)
                    if rest <= q:
                        break
                    rest -= q
                t = min(1, rest / q) if q else 0
                lat, lon = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
                head = math.degrees(math.atan2((b[1] - a[1]) * math.cos(math.radians(a[0])), b[0] - a[0])) % 360
                out.append({"id": "SS-" + s[0], "nome": s[1], "comune": d["c"][s[0][:6]], "provincia": prov[f.parent.name]["nome"],
                            "lat": round(lat, 5), "lon": round(lon, 5), "dir": round(head), "colore": CLS[c], "motivo": d["n"][s[3]]})
            acc += m
    rnd.shuffle(out)  # ordine casuale: anche i primi 50 sono già un campione valido
    for i, r in enumerate(out, 1):
        r["n"] = i
    OUT.mkdir(exist_ok=True)
    tot = sum(km.values())
    (OUT / "campione.json").write_text(json.dumps(
        {"seme": SEED, "km": {CLS[c]: round(v) for c, v in km.items()}, "punti": out}, ensure_ascii=False, separators=(",", ":")))
    with open(OUT / "campione.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, ["n", "id", "nome", "comune", "provincia", "lat", "lon", "dir", "colore", "motivo"])
        w.writeheader()
        w.writerows(out)
    print(len(out), "punti,", len({r["provincia"] for r in out}), "province;", {CLS[c]: f"{v / tot:.1%}" for c, v in km.items()})


if __name__ == "__main__":
    main()
