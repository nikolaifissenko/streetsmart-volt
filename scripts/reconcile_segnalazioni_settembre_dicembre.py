#!/usr/bin/env python3
"""Riconcilia le segnalazioni Formspree dal 22 luglio al 7 dicembre 2026.

Fonte: email di notifica Formspree in Gmail (lette da Claude) + 2 segnalazioni del
7 dicembre incollate da Nikolai (non arrivate via email). 23 segnalazioni:
10 Roma, 13 Milano. Regola: maggioranza delle segnalazioni reali sulla via,
parità -> vince la più recente. Vie risolte a mano:

ROMA
- Viale Metronio (verde): confermato.
- Via Casilina: la riga esistente (SS-ROM-0298, municipio VII, verde, 3 segn.) è un
  altro tratto; la segnalazione (23 set) è a Centocelle, municipio V: "3 corsie,
  pochi semafori, le macchine corrono" -> nuova riga tratto V rosso. geom_fix.py
  assegna i pezzi della via al municipio più vicino, quindi il tratto V diventa rosso.
- Via Pietro Frattini: giallo -> verde (ciclabile lungo quasi tutta la via).
- Via Ugo Ojetti: 3 verde (24 set, 7 dic x2) contro 2 rosso precedenti -> verde.
- Via del Fosso di Gregna: blu (ZTL da OSM) -> giallo ("non ci sono ZTL o aree pedonali").
- Via dei Ramni: 1 rosso contro 2 giallo precedenti -> resta giallo.
- Via dei Marrucini: 1 giallo contro 2 rosso precedenti -> resta rosso.
- "Dorsale aniene (via della Moschea)": ciclabile protetta lungo Viale della Moschea;
  3 rosso precedenti -> colore invariato, ciclabile_presente=si.
MILANO (dati automatici OSM, prime segnalazioni reali)
- Via Filippo Turati: giallo -> rosso.
- Alzaia Naviglio Pavese: 3 verde contro 2 blu -> verde.
- Corso Sempione: giallo -> nero (bici vietate nella carreggiata centrale).
- Viale Luigi Bodio: rosso -> verde (nuova ciclabile, tratto Lancetti/Jenner-ferrovia).
- Via Palmanova: verde (un controviale) + giallo (l'altro), "il centro resta nero"
  -> resta nero, ciclabile_presente=si.
- Via Paolo Sarpi: verde (OSM) -> blu (zona pedonale, niente ciclabile).
- Piazzale Cimitero Monumentale: blu (parte interna pedonale) + verde (ciclabile da
  un lato), parità -> la più recente: verde.
- Via Fratelli Castiglioni: giallo -> verde (ciclabile solo in un tratto).
- Piazza Gino Valle (blu): non presente nel dataset Milano, non aggiunta (serve la
  geometria; da fare al prossimo build_milano.py).

Roma: aggiorna il CSV master (poi `python scripts/build_fast.py`).
Milano: aggiorna CSV + tile già generati. Idempotente.
"""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).parent.parent
ROMA = ROOT / "data" / "master" / "streetsmart_roma_completo.csv"
ROMA_LOG = ROOT / "data" / "master" / "streetsmart_segnalazioni_aggiornamento.csv"
MIL_DIR = ROOT / "cities" / "milano"
MIL = MIL_DIR / "streetsmart_milano.csv"
MIL_LOG = MIL_DIR / "segnalazioni_milano.csv"
SCORES = {"nero": 5, "rosso": 4, "giallo": 3, "blu": 2, "verde": 1}

# (id, nuovo colore o None = invariato, n nuove segnalazioni, ciclabile o None, descrizione, data)
ROMA_UPD = [
    ("SS-ROM-15348", None, 1, None, None, "2026-09-02"),
    ("SS-ROM-10709", "verde", 1, "si", "Pista ciclabile lungo quasi tutta la via (segnalazione reale, 23 set 2026)", "2026-09-23"),
    ("SS-ROM-0142", "verde", 3, "si", "Ciclabile presente in ambo le direzioni (3 segnalazioni reali, set-dic 2026)", "2026-12-07"),
    ("SS-ROM-13981", "giallo", 1, None, "Strada urbana senza ciclabile: non ci sono ZTL né aree pedonali (segnalazione reale, 18 ott 2026)", "2026-10-18"),
    ("SS-ROM-0553", None, 1, None, "Strada urbana tranquilla senza ciclabile. Una segnalazione (27 ott 2026) "
     "la indica rossa; colore invariato: 2 segnalazioni precedenti giallo", "2026-10-27"),
    ("SS-ROM-0555", None, 1, None, "Strada trafficata senza ciclabile. Una segnalazione (4 nov 2026) la indica "
     "gialla; colore invariato: 2 segnalazioni precedenti rosso", "2026-11-04"),
    ("SS-ROM-0375", None, 1, "si", "Arteria trafficata; lungo la via c'è la ciclabile protetta della Dorsale Aniene "
     "(segnalata il 25 nov 2026). Colore invariato: 3 segnalazioni precedenti la indicano trafficata", "2026-11-25"),
]
ROMA_NEW = [{
    "id": "SS-ROM-15792", "nome": "Via Casilina", "quartiere": "Centocelle", "classificazione": "rosso",
    "score": "4", "note": "Tratto Centocelle: 3 corsie, pochi semafori, le macchine corrono (segnalazione reale, 23 set 2026)",
    "ciclabile_presente": "no", "n_corsie": "3", "senso_unico": "no", "n_testimonianze": "1",
    "municipio": "V", "data_segnalazione": "2026-09-23",
}]
MIL_UPD = [
    ("SS-MIL-1985", "rosso", 1, None, "Strada trafficata senza ciclabile (segnalazione reale, 15 set 2026)", "2026-09-15"),
    ("SS-MIL-0004", "verde", 5, "si", "Ciclabile lungo l'alzaia; alcuni tratti sono di fatto pedonali "
     "(5 segnalazioni reali, 10 nov 2026: 3 verde, 2 blu)", "2026-11-10"),
    ("SS-MIL-0061", "nero", 1, None, "Divieto di transito per bici nella carreggiata centrale (segnalazione reale, 10 nov 2026)", "2026-11-10"),
    ("SS-MIL-4917", "verde", 1, "si", "Nuova ciclabile dall'incrocio Lancetti/Jenner fino a sopra la ferrovia, "
     "in entrambi i sensi (segnalazione reale, 10 nov 2026)", "2026-11-10"),
    ("SS-MIL-3317", None, 2, "si", "Carreggiata centrale vietata alle bici; ciclabile solo su un controviale, "
     "l'altro controviale è percorribile senza ciclabile (2 segnalazioni reali, 10 nov 2026)", "2026-11-10"),
    ("SS-MIL-3348", "blu", 1, "no", "Zona pedonale senza ciclabile: passaggio sconsigliato, troppa gente che passeggia "
     "(segnalazione reale, 10 nov 2026)", "2026-11-10"),
    ("SS-MIL-0529", "verde", 2, "si", "Ciclabile fra la parte interna pedonale e la strada, solo da un lato del "
     "piazzale (2 segnalazioni reali, 10 nov 2026)", "2026-11-10"),
    ("SS-MIL-2105", "verde", 1, "si", "La ciclabile c'è solo in un tratto della via, utile per evitare il tunnel "
     "trafficato (segnalazione reale, 10 nov 2026)", "2026-11-10"),
]
ROMA_RAW = [
    ["2026-09-02", "19:06", "anonimo", "Viale Metronio", "VII", "verde", ""],
    ["2026-09-23", "17:33", "anonimo", "Via Casilina", "V", "rosso", "3 corsie, pochi semafori, le macchine corrono"],
    ["2026-09-23", "22:16", "anonimo", "Via Pietro Frattini", "XI", "verde", "Lungo quasi tutta via Frattini é presente una pista ciclabile"],
    ["2026-09-24", "19:25", "anonimo", "Via Ugo Ojetti", "III", "verde", ""],
    ["2026-10-18", "19:00", "anonimo", "Via del Fosso di Gregna", "VII", "giallo", "Non ci sono ZTL o aree pedonali in via del Fosso di Gregna."],
    ["2026-10-27", "12:42", "anonimo", "Via dei Ramni", "II", "rosso", ""],
    ["2026-11-04", "22:32", "anonimo", "Via dei Marrucini", "II", "giallo", ""],
    ["2026-11-25", "14:25", "@ric_punto_ucci", "Dorsale aniene (via della Moschea)", "II", "verde", "Ciclabile protetta!"],
    ["2026-12-07", "22:45", "anonimo", "Via Ugo Ojetti", "III", "verde", "ciclabile presente in ambo le direzioni"],
    ["2026-12-07", "22:48", "anonimo", "Via Ugo Ojetti", "III", "verde", ""],
]
MIL_RAW = [
    ["2026-09-15", "00:33", "Brera", "Via Filippo Turati", "rosso", ""],
    ["2026-11-10", "17:56", "Navigli", "Alzaia Naviglio Pavese", "blu", ""],
    ["2026-11-10", "17:57", "Municipio 6", "Alzaia Naviglio Pavese", "blu", ""],
    ["2026-11-10", "17:58", "Municipio 6", "Alzaia Naviglio Pavese", "verde", ""],
    ["2026-11-10", "17:58", "Municipio 5", "Alzaia Naviglio Pavese", "verde", ""],
    ["2026-11-10", "17:59", "Municipio 5", "Alzaia Naviglio Pavese", "verde", ""],
    ["2026-11-10", "18:01", "Municipio 8", "Piazza Gino Valle", "blu", ""],
    ["2026-11-10", "18:03", "Municipio 8", "Corso Sempione", "nero", "Divieto di transito per bici nella carreggiata centrale di corso sempione."],
    ["2026-11-10", "18:06", "Municipio 9", "Viale Luigi Bodio", "verde", "Nuova ciclabile. Tratto dall'incrocio con via lancetti/jenner fino a sopra la ferrovia, in entrambi i sensi."],
    ["2026-11-10", "18:09", "Municipio 2", "Via Palmanova", "verde", "Solo un controviale di via palmanova c'è la ciclabile. Il centro della strada è vietato per le bici (rimane nero)"],
    ["2026-11-10", "18:10", "Municipio 3", "Via Palmanova", "giallo", "L'altro controviale non ha la ciclabile ma si può cmq percorrere."],
    ["2026-11-10", "18:12", "Municipio 8", "Via Paolo Sarpi", "blu", "È zona pedonale, senza ciclabile. Sconsigliato il passaggio, c'è troppa gente che passeggia."],
    ["2026-11-10", "18:13", "Municipio 8", "Piazzale Cimitero Monumentale", "blu", "La parte interna del piazzale è pedonale"],
    ["2026-11-10", "18:15", "Municipio 8", "Piazzale Cimitero Monumentale", "verde", "Ciclabile posizionata fra la parte interna pedonale e la strada. Ciclabile solo da questo lato del piazzale"],
    ["2026-11-10", "18:17", "Municipio 9", "Via Fratelli Castiglioni", "verde", "La ciclabile c'è solo in questo tratto della via. Ma è molto utile per non fare il tunnel trafficato"],
]


def apply(path, updates, new_rows=()):
    with open(path, newline="", encoding="utf-8") as f:
        rd = csv.DictReader(f)
        fields, rows = rd.fieldnames, list(rd)
    by_id = {r["id"]: r for r in rows}
    changed = {}
    for rid, col, n, cic, desc, data in updates:
        r = by_id[rid]
        if (r["data_segnalazione"] or "") >= data:
            continue  # già applicato
        old = r["note"] or ""
        storico = [x for x in old.split(" | ") if x.startswith(("Confermato", "Ricolorato"))]
        base = [x for x in old.split(" | ") if not x.startswith(("Confermato", "Ricolorato"))]
        if col and col != r["classificazione"]:
            # build_fast.py mostra il motivo di "Ricolorato da X a Y: <motivo>" come nota attuale
            parts = storico + [f"Ricolorato da {r['classificazione']} a {col}: {desc}"]
            r["classificazione"], r["score"] = col, str(SCORES[col])
        else:
            parts = ([desc] if desc else base) + storico + [
                f"Confermato {r['classificazione']} da {n} segnalazione reale (ultima: {data})"
                if not desc else ""]
        if cic:
            r["ciclabile_presente"] = cic
        r["n_testimonianze"] = str(int(r["n_testimonianze"] or 0) + n)
        r["data_segnalazione"] = data
        r["note"] = " | ".join(p for p in parts if p)
        r["_desc"] = desc or (base[0] if base else "")
        changed[rid] = r
    for nr in new_rows:
        if nr["id"] not in by_id:
            rows.append(dict(nr))
            changed[nr["id"]] = nr
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)
    return changed


def append_log(path, header, rows):
    old = path.read_text(encoding="utf-8") if path.exists() else ""
    with open(path, "a", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        if not old:
            w.writerow(header)
        for r in rows:
            if f"{r[0]},{r[1]},{r[2]}," not in old:
                w.writerow(r)


def patch_tiles(tiles_dir, changed):
    for tf in sorted(tiles_dir.glob("*.geojson")):
        gj = json.loads(tf.read_text(encoding="utf-8"))
        hit = False
        for ft in gj["features"]:
            r = changed.get(ft["properties"].get("id"))
            if r:
                ft["properties"].update(classificazione=r["classificazione"], score=int(r["score"]),
                                        note=r["_desc"], ciclabile=r["ciclabile_presente"],
                                        n_testimonianze=r["n_testimonianze"])
                hit = True
        if hit:
            tf.write_text(json.dumps(gj, ensure_ascii=False), encoding="utf-8")
            print("  tile aggiornato:", tf.name)


if __name__ == "__main__":
    print("Roma:", list(apply(ROMA, ROMA_UPD, ROMA_NEW)))
    append_log(ROMA_LOG, None, ROMA_RAW)
    mil = apply(MIL, MIL_UPD)
    print("Milano:", list(mil))
    patch_tiles(MIL_DIR / "tiles", mil)
    append_log(MIL_LOG, ["data", "ora", "zona", "strada", "classificazione", "note"], MIL_RAW)
    print("Ora: python scripts/build_fast.py (tile Roma)")
