#!/usr/bin/env python3
"""Riconciliazione mensile AUTOMATICA delle segnalazioni (Roma).

Sostituisce lo script una-tantum scritto a mano a ogni lotto: legge l'export delle
segnalazioni del mese (CSV o JSON di Formspree, form Segnala + navigatore) e applica
una regola fissa, così il colore delle strade cambia senza giudizio caso per caso.

Uso:
  python scripts/riconcilia_mese.py export.csv            # anteprima, non scrive nulla
  python scripts/riconcilia_mese.py export.csv --apply    # aggiorna CSV master + log
  python scripts/build_fast.py                            # poi rigenera i tile

Regola (conservativa: i dati sono venduti a operatori e Comuni):
- Solo Roma (`citta` vuota o "Roma"); le altre città vengono solo elencate.
- La via si aggancia per nome al CSV master; se il nome ha più righe ("tratti"), vince
  quella la cui geometria nei tile è più vicina al punto segnalato (lat/lng), se c'è.
- Doppioni tolti: stessa via + stesso colore + stesso giorno + stessa persona
  (o, per le segnalazioni anonime del navigatore, stessa cella di ~100 m). In più, dal
  navigatore i tocchi anonimi sulla stessa via e colore entro 30 minuti sono UN voto: è lo
  stesso ciclista che percorre la via, anche se cambia cella.
- Voti contati sugli ULTIMI 3 MESI (FINESTRA_GIORNI): le segnalazioni nuove più quelle già
  nel log (`streetsmart_segnalazioni_aggiornamento.csv`) degli ~90 giorni prima, così 1 voto a
  ottobre + 1 a novembre fanno 2. Si rivalutano solo le vie con almeno una segnalazione nuova.
- Ricolorazione se il colore più votato nella finestra ha ALMENO 2 segnalazioni, batte tutti
  gli altri colori della finestra (colore attuale compreso) ed è più votato delle testimonianze
  più vecchie della finestra (`n_testimonianze` meno le conferme già nella finestra): una via
  verificata da 5 persone non cambia per 2.
- Segnalazioni nuove che confermano il colore attuale: +n_testimonianze, nota "Confermato".
- Tutto il resto (1 sola segnalazione diversa, parità, vie assenti dal dataset)
  finisce in "Da valutare a mano" nell'output: vie nuove → parse_segnalazioni.py.
Idempotente: `data/master/riconcilia_ultimo.txt` tiene data e ora dell'ultima segnalazione
riconciliata; quelle uguali o precedenti vengono saltate (si può riusare un export cumulativo).
"""
import csv
import datetime as dt
import json
import math
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).parent.parent
MASTER = ROOT / "data" / "master" / "streetsmart_roma_completo.csv"
LOG = ROOT / "data" / "master" / "streetsmart_segnalazioni_aggiornamento.csv"
TILES = ROOT / "tiles"
STATE = ROOT / "data" / "master" / "riconcilia_ultimo.txt"  # data+ora dell'ultima segnalazione riconciliata
SCORES = {"nero": 5, "rosso": 4, "giallo": 3, "blu": 2, "verde": 1}
MIN_VOTI = 2
FINESTRA_GIORNI = 91
STESSO_GIRO_MIN = 30  # tocchi anonimi dal navigatore sulla stessa via entro N minuti = un voto


def norm(s):
    s = unicodedata.normalize("NFKD", (s or "").lower()).encode("ascii", "ignore").decode()
    s = re.sub(r"\(.*?\)", " ", s)
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def minuti(data, ora):
    return dt.datetime.fromisoformat(f"{data} {ora}").timestamp() / 60


def pick(r, *keys):
    for k in keys:
        for kk in (k, k.capitalize(), k.upper()):
            if r.get(kk):
                return str(r[kk]).strip()
    return ""


def load_reports(path):
    p = Path(path)
    if p.suffix.lower() == ".json":
        d = json.loads(p.read_text(encoding="utf-8"))
        rows = d.get("submissions", d) if isinstance(d, dict) else d
    else:
        with open(p, newline="", encoding="utf-8-sig") as f:
            rows = list(csv.DictReader(f))
    out = []
    for r in rows:
        col = pick(r, "classificazione", "colore").lower()
        via = pick(r, "strada", "via", "nome")
        if col not in SCORES or not via:
            continue
        ts = pick(r, "_date", "created_at", "date", "data")
        m = re.search(r"(\d{4}-\d{2}-\d{2})[ T]?(\d{2}:\d{2})?", ts)
        lat, lng = pick(r, "latitudine", "lat"), pick(r, "longitudine", "lng")
        out.append({
            "via": via, "col": col, "citta": pick(r, "citta") or "Roma",
            "ts": f"{m.group(1)} {m.group(2) or '00:00'}" if m else "",
            "data": m.group(1) if m else "", "ora": (m.group(2) or "") if m else "",
            "chi": pick(r, "instagram", "sentinella", "email", "nome_utente"),
            "fonte": pick(r, "fonte") or "form", "note": pick(r, "note", "message"),
            "lat": float(lat) if lat else None, "lng": float(lng) if lng else None,
        })
    return out


def tile_points():
    """id -> lista di punti della geometria (per scegliere il tratto più vicino)."""
    pts = defaultdict(list)
    for f in TILES.glob("municipio-*.geojson"):
        for ft in json.loads(f.read_text(encoding="utf-8"))["features"]:
            g = ft["geometry"]
            lines = g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]]
            for ln in lines:
                pts[ft["properties"]["id"]].extend(ln[::3])
    return pts


def dist(lat, lng, pts):
    k = math.cos(math.radians(lat))
    return min(((p[0] - lng) * k) ** 2 + (p[1] - lat) ** 2 for p in pts) if pts else 9e9


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    apply = "--apply" in sys.argv
    reps = load_reports(sys.argv[1])
    with open(MASTER, newline="", encoding="utf-8") as f:
        rd = csv.DictReader(f)
        fields, rows = rd.fieldnames, list(rd)
    by_name = defaultdict(list)
    for r in rows:
        by_name[norm(r["nome"])].append(r)
    ultimo = STATE.read_text().strip() if STATE.exists() else ""
    geo = None

    # già registrate a mano nel log (es. lette dalle email): non vanno contate due volte
    gia, giri = set(), defaultdict(list)
    if LOG.exists():
        with open(LOG, newline="", encoding="utf-8") as f:
            for l in csv.DictReader(f):
                gia.add((l["data"], l["ora"], norm(l["strada"]), l["classificazione"]))
                if l["sentinella"].startswith("navigatore") and l["ora"]:
                    giri[norm(l["strada"]), l["classificazione"]].append(minuti(l["data"], l["ora"]))

    altre, assenti, votes, seen, new_log = [], [], defaultdict(list), set(), []
    for rp in reps:
        if norm(rp["citta"]) not in ("roma", ""):
            altre.append(rp)
            continue
        if ultimo and rp["ts"] and rp["ts"] <= ultimo:
            continue  # già riconciliata in un mese precedente
        if rp["ora"] and (rp["data"], rp["ora"], norm(rp["via"]), rp["col"]) in gia:
            continue
        if rp["fonte"] == "navigatore" and not rp["chi"] and rp["ora"]:
            t, giro = minuti(rp["data"], rp["ora"]), giri[norm(rp["via"]), rp["col"]]
            stesso = any(abs(t - x) <= STESSO_GIRO_MIN for x in giro)
            giro.append(t)
            if stesso:
                continue
        cands = by_name.get(norm(rp["via"]))
        if not cands:
            assenti.append(rp)
            continue
        row = cands[0]
        if len(cands) > 1 and rp["lat"] is not None:
            geo = geo or tile_points()
            row = min(cands, key=lambda r: dist(rp["lat"], rp["lng"], geo.get(r["id"], [])))
        cell = f"{round(rp['lat'], 3)},{round(rp['lng'], 3)}" if rp["lat"] is not None else ""
        key = (row["id"], rp["col"], rp["data"], rp["chi"] or cell or rp["ora"])
        if key in seen:
            continue
        seen.add(key)
        votes[row["id"]].append(rp)
        # anonimi (navigatore): la cella resta nel log, serve a togliere i doppioni nei mesi dopo
        chi = rp["chi"] or (f"{rp['fonte']}@{cell}" if cell else rp["fonte"])
        new_log.append([rp["data"], rp["ora"], chi, rp["via"],
                        row["municipio"], rp["col"], rp["note"]])

    # voti già nel log negli ultimi 3 mesi (prima di questo lotto)
    fine = max((v["data"] for vs in votes.values() for v in vs if v["data"]), default=str(dt.date.today()))
    inizio = str(dt.date.fromisoformat(fine) - dt.timedelta(days=FINESTRA_GIORNI))
    past = defaultdict(list)
    if LOG.exists() and votes:
        with open(LOG, newline="", encoding="utf-8") as f:
            for l in csv.DictReader(f):
                if not (inizio <= (l.get("data") or "") <= fine) or l.get("classificazione") not in SCORES:
                    continue
                cands = by_name.get(norm(l.get("strada")))
                if not cands:
                    continue
                row = next((c for c in cands if c["municipio"] == l.get("municipio")), cands[0])
                if row["id"] not in votes:
                    continue
                key = (row["id"], l["classificazione"], l["data"], l.get("sentinella") or l.get("ora"))
                if key in seen:
                    continue
                seen.add(key)
                past[row["id"]].append(l["classificazione"])

    by_id = {r["id"]: r for r in rows}
    ricolorate, confermate, manuali = [], [], []
    for rid, vs in votes.items():
        r = by_id[rid]
        new = Counter(v["col"] for v in vs)
        cnt = new + Counter(past[rid])
        (top, n), *rest = cnt.most_common()
        ultima = max(v["data"] for v in vs) or r["data_segnalazione"]
        prev = int(r["n_testimonianze"] or 0)
        # testimonianze più vecchie della finestra (le conferme nella finestra sono già in prev)
        vecchie = max(0, prev - past[rid].count(r["classificazione"]))
        parts = [x for x in (r["note"] or "").split(" | ") if x]
        if top != r["classificazione"] and n >= MIN_VOTI and (not rest or rest[0][1] < n) and n > vecchie:
            parts.append(f"Ricolorato da {r['classificazione']} a {top}: {n} segnalazioni reali "
                         f"negli ultimi 3 mesi (fino al {ultima}, regola automatica)")
            ricolorate.append((r["nome"], rid, r["classificazione"], top, dict(cnt), vecchie))
            r["classificazione"], r["score"] = top, str(SCORES[top])
            r["n_testimonianze"] = str(prev + n)
        elif new.get(r["classificazione"]):
            k = new[r["classificazione"]]
            parts.append(f"Confermato {r['classificazione']} da {k} segnalazione reale (ultima: {ultima})")
            confermate.append((r["nome"], rid, r["classificazione"], k))
            r["n_testimonianze"] = str(prev + k)
            if len(cnt) > 1:
                manuali.append((r["nome"], rid, r["classificazione"], dict(cnt), vecchie))
        else:
            manuali.append((r["nome"], rid, r["classificazione"], dict(cnt), vecchie))
            continue
        r["note"] = " | ".join(parts)
        r["data_segnalazione"] = max(ultima, r["data_segnalazione"] or "")

    print(f"Segnalazioni lette: {len(reps)} · Roma agganciate: {sum(map(len, votes.values()))}"
          f" · finestra voti {inizio} → {fine} (+{sum(map(len, past.values()))} dal log)")
    print(f"\nRICOLORATE ({len(ricolorate)})")
    for x in ricolorate:
        print(f"  {x[0]} [{x[1]}]: {x[2]} -> {x[3]}  voti 3 mesi {x[4]}, testimonianze più vecchie {x[5]}")
    print(f"\nCONFERMATE ({len(confermate)})")
    for x in confermate:
        print(f"  {x[0]} [{x[1]}]: {x[2]} +{x[3]}")
    print(f"\nDA VALUTARE A MANO ({len(manuali)})")
    for x in manuali:
        print(f"  {x[0]} [{x[1]}]: ora {x[2]}, voti 3 mesi {x[3]}, testimonianze più vecchie {x[4]}")
    print(f"\nVIE NON NEL DATASET ({len(assenti)}) -> parse_segnalazioni.py")
    for x in assenti:
        print(f"  {x['via']} ({x['col']}, {x['data']})")
    print(f"\nALTRE CITTÀ ({len(altre)}) -> reconcile_segnalazioni_<città>.py")
    for x in altre:
        print(f"  {x['citta']}: {x['via']} ({x['col']}, {x['data']})")

    if not apply:
        print("\nAnteprima: niente scritto. Rilancia con --apply.")
        return
    with open(MASTER, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    with open(LOG, "a", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        for x in new_log:
            w.writerow(x)
    last = max((rp["ts"] for rp in reps if rp["ts"] and norm(rp["citta"]) in ("roma", "")), default="")
    if last > ultimo:
        STATE.write_text(last + "\n")
    print(f"\nScritto. Ora: python scripts/build_fast.py")


if __name__ == "__main__":
    main()
