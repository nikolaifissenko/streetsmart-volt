#!/usr/bin/env python3
"""Numeri civici ufficiali (ANNCSU, Agenzia delle Entrate + Istat, licenza CC BY 4.0) per la ricerca indirizzi.

    python scripts/civici.py [roma|napoli|bologna|milano|all]

Scarica l'indirizzario regionale e scrive in civici/<citta>/:
  index.json  {"agg": "AAAAMMGG", "vie": [nomi ordinati], "start": [indice della prima via di ogni blocco]}
  <n>.json    lista di stringhe, una per via: "lat0 lng0;civico dlat dlng;..." (1e-5 gradi, delta dal precedente)
Il client (civici.js) scarica l'indice e solo il blocco della via cercata.
"""
import csv, io, json, re, shutil, sys, tempfile, unicodedata, urllib.request, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
URL = 'https://anncsu.open.agenziaentrate.gov.it/age-inspire/opendata/anncsu/getds.php?INDIR_'
# regione, codice catastale, bbox di controllo (lat min, lng min, lat max, lng max), CSV strade
CITY = {
    'roma': ('LAZI', 'H501', (41.60, 12.20, 42.20, 12.90), 'data/master/streetsmart_roma_completo.csv'),
    'napoli': ('CAMP', 'F839', (40.77, 14.10, 40.95, 14.40), 'cities/napoli/streetsmart_napoli.csv'),
    'bologna': ('EMIL', 'A944', (44.40, 11.20, 44.58, 11.46), 'cities/bologna/streetsmart_bologna.csv'),
    'milano': ('LOMB', 'F205', (45.36, 9.02, 45.56, 9.30), 'cities/milano/streetsmart_milano.csv'),
}
BLOCK = 60_000
SMALL = {'a', 'ai', 'al', 'alla', 'alle', 'allo', 'agli', 'da', 'dal', 'dalla', 'dai', 'de', 'dei', 'del', 'della', 'delle',
         'dello', 'degli', 'di', 'e', 'ed', 'in', 'il', 'la', 'le', 'lo', 'con', 'per', 'su', 'sul', 'sulla'}


def norm(x):
    x = ''.join(c for c in unicodedata.normalize('NFD', x) if not unicodedata.combining(c)).lower()
    return ' '.join(re.sub(r'[^a-z0-9]', ' ', x).split())


def pretty(odo):
    acc = {'A': 'à', 'E': 'è', 'I': 'ì', 'O': 'ò', 'U': 'ù'}
    s = re.sub(r"(?<=[A-Z]{2})([AEIOU])'(?=\s|$)", lambda m: acc[m.group(1)].upper(), odo.strip())
    out = []
    for i, w in enumerate(s.split()):
        lw = w.lower()
        if i and lw in SMALL:
            out.append(lw)
        elif re.fullmatch(r'[IVX]{2,}', w):
            out.append(w)
        else:
            m = re.match(r"^(d|dell|all|dall|nell|sull|l)'(.+)$", lw)
            t = (m.group(1) + "'" + m.group(2).capitalize()) if m and i else lw.capitalize()
            out.append(re.sub(r"(?<=[-'.])([a-zà-ù])(?=[a-zà-ù]{2})", lambda k: k.group(1).upper(), t))
    return ' '.join(out)


def build(city):
    reg, code, box, dataset = CITY[city]
    with open(ROOT / dataset, encoding='utf-8') as f:
        nice = {norm(r['nome']): r['nome'].strip() for r in csv.DictReader(f)}
    with tempfile.TemporaryDirectory() as tmp:
        zp = Path(tmp) / 'a.zip'
        with urllib.request.urlopen(URL + reg, timeout=120) as r, open(zp, 'wb') as o:
            shutil.copyfileobj(r, o)
        z = zipfile.ZipFile(zp)
        name = next(n for n in z.namelist() if n.endswith('.csv'))
        date = re.search(r'\d{8}', name).group(0)
        streets, n_in, bad = {}, 0, 0
        with z.open(name) as f:
            rd = csv.DictReader(io.TextIOWrapper(f, 'utf-8-sig', errors='replace'), delimiter=';', quoting=csv.QUOTE_NONE)
            for r in rd:
                if r['CODICE_COMUNE'] != code:
                    continue
                n_in += 1
                try:
                    lat = float(r['COORD_Y_COMUNE'].replace(',', '.')); lng = float(r['COORD_X_COMUNE'].replace(',', '.'))
                    num = int(r['CIVICO'])
                except ValueError:
                    bad += 1; continue
                if not (box[0] < lat < box[2] and box[1] < lng < box[3]) or num <= 0:
                    bad += 1; continue
                exp = re.sub(r'[^A-Z0-9]', '', r['ESPONENTE'].upper())
                if exp[:1].isdigit():
                    exp = '/' + exp          # Bologna/Milano: "100/2"
                k = norm(r['ODONIMO'])
                d = streets.setdefault(k, (nice.get(k) or pretty(r['ODONIMO']), {}))[1]
                # SPECIFICITA (passi carrai ecc. a Milano): solo se manca l'accesso principale
                main = not r['SPECIFICITA']
                if (num, exp) not in d or (main and not d[(num, exp)][2]):
                    d[(num, exp)] = (round(lat * 1e5), round(lng * 1e5), main)
    if n_in == 0 or bad > n_in * 0.05:
        sys.exit(f'{city}: {bad} righe scartate su {n_in}, formato ANNCSU cambiato? Non scrivo nulla.')
    out = ROOT / 'civici' / city
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    vie, start, block, size, tot = [], [], [], 0, 0

    def flush():
        (out / f'{len(start) - 1}.json').write_text(json.dumps(block, separators=(',', ':')), encoding='utf-8')
    for k in sorted(streets):
        nome, d = streets[k]
        keys = sorted(d)
        la, lo = d[keys[0]][:2]
        s = f'{la} {lo}'
        for q in keys:
            a, o, _ = d[q]
            s += f';{q[0]}{q[1]} {a - la} {o - lo}'
            la, lo = a, o
        if not start or size > BLOCK:
            if start:
                flush()
            start.append(len(vie)); block, size = [], 0
        vie.append(nome); block.append(s); size += len(s); tot += len(keys)
    flush()
    (out / 'index.json').write_text(json.dumps({'agg': date, 'vie': vie, 'start': start}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{city}: {len(vie)} vie, {tot} civici, {len(start)} blocchi, scartati {bad}, dati del {date}')


if __name__ == '__main__':
    a = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for c in (CITY if a == 'all' else [a]):
        build(c)
