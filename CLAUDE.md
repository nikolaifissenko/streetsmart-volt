# StreetSmart — Contesto Progetto

## Cos'è
Database B2B delle strade di Roma classificate per pericolosità ciclistica.
Prodotto: layer di pericolosità (un colore per strada) vendibile con licenza commerciale a app di navigazione, operatori micromobilità (Lime, Dott, Tier), Comuni.
Sviluppato da Nikolai.

## Workflow di deploy
Nikolai vuole che tutto il lavoro verificato vada **sempre live sulla PWA**,
non lasciato in un branch/PR in attesa. Quindi: dopo aver completato e
verificato una modifica (dati o codice), pusha direttamente su `main`
(fast-forward se possibile) invece di fermarti su un branch separato — a
meno che l'utente non chieda esplicitamente una PR per fare review prima.
Questo vale anche quando le istruzioni di sessione indicano un branch di
sviluppo dedicato: quel branch è il punto di partenza per il lavoro, ma il
merge su `main` a fine task è la norma per questo repo, non un'eccezione
da richiedere ogni volta.

## Classificazione
| Colore | Score | Significato |
|--------|-------|-------------|
| nero | 5 | Multicarreggiata ad alta velocità |
| rosso | 4 | Arteria trafficata senza ciclabile |
| giallo | 3 | Strada urbana senza ciclabile |
| blu | 2 | ZTL / pedonale |
| verde | 1 | Pista ciclabile presente |

Regola: arterie note e strade con 3+ corsie senza ciclabile → rosso, non giallo.

## Database
- **15.145 strade**, **15.029 con geometria** (dic 2026). Erano 15.791: 646 righe dell'import OSM
  non erano strade di Roma (Roma in Texas → "Fresno Avenue", "1st Street"; un comune rumeno →
  "Strada Albinelor"; altri nomi inesistenti su OSM nel bbox di Roma) e sono state spostate in
  `data/master/archivio_non_roma.csv` con `scripts/archivia_strade_non_roma.py` (ripristinabili).
  Nei testi pubblici (api.html, grazie.html) si scrive "oltre 15.000", non il numero esatto
- **Source of truth**: `data/master/streetsmart_roma_completo.csv`
- **Schema**: id, nome, quartiere, classificazione, score, note, ciclabile_presente, n_corsie, senso_unico, n_testimonianze, municipio, data_segnalazione
- **ID formato**: SS-ROM-XXXX (ultimo: SS-ROM-15791)
- **Build GeoJSON**: `python scripts/build_fast.py` (richiede `shapely`). I nomi già cercati su OSM
  senza risultato (~700) non vengono ricercati a ogni build: forzare con `--refetch-missing`.
  Overpass con 3 mirror in sequenza (mail.ru primo)
- **Correzioni geometria** (`scripts/geom_fix.py`, chiamato da `build_fast.py`): la geometria è
  agganciata per nome, quindi (1) ritaglio sul confine del comune di Roma (il bbox includeva omonimi
  a Fiumicino/Ciampino/Guidonia, ~800 geometrie toccate); (2) `GEOM_ALIAS` per ID quando il nome nel
  CSV differisce da OSM (Via Condotti → Via dei Condotti, Via Veneto → Via Vittorio Veneto, ecc.) —
  aggiungere lì i prossimi casi (~45 nomi abbreviati delle righe manuali, es. "Via Mercadante" →
  "Via Saverio Mercadante"; un alias può essere `(nome, bbox)` per ritagliare un tratto, es. i tratti
  della "Pista ciclabile del Tevere"). Via Prenestina divisa così (dic 2026): SS-ROM-0018 verde
  Porta Maggiore→Viale Togliatti (ciclabile continua su OSM), SS-ROM-0208 rosso oltre Togliatti; SS-ROM-0315 in `NO_GEOM`. Restano senza geometria ~12 manuali senza corrispondente OSM
  (Via Lario, Via Arlanda, percorsi interni di Villa Borghese...); (3) righe con lo stesso nome ("tratti" di Nomentana, Colombo,
  Tiburtina...) non più disegnate una sopra l'altra: i pezzi della strada vanno alla riga del
  municipio più vicino, e nello stesso municipio vince il colore di maggioranza (parità → più
  segnalazioni, più recente, più pericoloso); le perdenti restano nel CSV ma senza geometria.
  Se una perdente ha segnalazioni reali e colore diverso, finisce nella property `altri_tratti`
  del vincitore e il popup la mostra ("Altri tratti segnalati con valutazione diversa"): così
  tratti e LATI diversi della stessa strada (Colombo lato centro/lato EUR, San Gregorio lato Fori,
  Laurentina, Prenestina...) non si perdono. Delimitarli geograficamente richiederebbe la
  classificazione per tratto OSM (non fatta: niente estensioni inventate)
- Il vecchio workflow "Build GeoJSON" (usava `build.py`, si bloccava per ore) è stato tolto il 25 dic 2026: Roma si rigenera con `build_fast.py`
- **Import OSM**: `python scripts/import_osm_bulk.py`
- **Municipi** (dicembre 2026): `python scripts/fix_municipi_osm.py` riassegna municipio/quartiere
  alle strade da import OSM (id > 576) coi confini reali OSM (admin_level=10), pesando la lunghezza
  della geometria; prima ~2/3 erano nel municipio sbagliato. Va rilanciato dopo ogni nuovo import OSM
  (poi `build_fast.py`). Le strade manuali non le tocca: le elenca se la loro geometria cade in un altro
  municipio, sintomo di **geometria sbagliata per omonimia** — `build_fast.py` aggancia la geometria
  per nome, quindi nomi ripetuti in zone diverse si fondono (es. "Via del Corso" include anche un tratto
  omonimo ad Acilia, "Via Condotti" finisce su una via omonima a sud invece di Via dei Condotti).
  Dopo `geom_fix.py` lo script corregge anche le manuali la cui geometria non tocca affatto il
  municipio dichiarato (26 a dic 2026, es. Via Cagliari/Brescia/Mantova erano "Tufello, III", sono
  in II): municipio e quartiere → "Municipio Roma X". Le restanti (tratti di strade lunghe) le elenca
- **Parse segnalazioni (vie nuove)**: `python scripts/parse_segnalazioni.py` — aggiunge
  solo vie assenti dal dataset, non tocca quelle già presenti
- **Riconcilia segnalazioni (vie esistenti)**: script una-tantum tipo
  `scripts/reconcile_segnalazioni_luglio.py` — a differenza di `parse_segnalazioni.py`,
  aggiorna classificazione/score/note/n_testimonianze/municipio delle vie già presenti
  quando le segnalazioni reali (raggruppate per via, maggioranza vince) divergono dal
  dato corrente; poi rigenerare con `build_fast.py`. Se ne scrive uno nuovo ad ogni
  lotto di segnalazioni da riconciliare (nome file = periodo coperto). **Da dic 2026 per Roma c'è
  `scripts/riconcilia_mese.py <export.csv> [--apply]`**, automatico e usato dal task mensile: ricolora
  se ≥2 segnalazioni concordi negli **ultimi 3 mesi** (nuove + log, doppioni tolti; richiesta di Nikolai
  21 dic 2026), colore più votato della finestra e più voti delle testimonianze più vecchie (conservativo: dato B2B); conferme → +n_testimonianze; il resto lo elenca "da valutare a
  mano". Tratti omonimi scelti per vicinanza alle coordinate. Stato in `data/master/riconcilia_ultimo.txt`.
  **Gennaio 2027**: i tocchi anonimi dal navigatore sulla stessa via e colore entro 30 minuti sono UN voto (stesso ciclista; prima un solo giro
  su Viale Aventino valeva 5 voti). `riconcilia_ultimo.txt` non creato apposta: mancano 3 segnalazioni del 18, 19 e 21 dicembre, bloccate
  dall'antispam, da leggere nella dashboard Formspree; i doppioni li toglie il log
  Il colore NON cambia in tempo reale dalle segnalazioni anonime (rischio abusi sul dato venduto)

- **Segnalazioni dirette, senza email** (1 gennaio 2027, richiesta di Nikolai): l'app le manda al Worker (`POST /segnala`, salvate in KV `STATS` come
  `seg:<data>:<id>` per 3 anni) e solo se il Worker non risponde a Formspree (`sendReport()` in `index.html`). Si leggono con
  `python scripts/scarica_segnalazioni.py <scratchpad>/export.csv <dal AAAA-MM-GG>` → `riconcilia_mese.py`; **mai salvare l'export nel repo** (pubblico,
  contiene nomi Instagram). Serve il segreto `ADMIN_KEY` nel Worker (diverso dalle `API_KEYS` dei clienti) e lo stesso valore come segreto di
  rete dell'ambiente Claude (host del Worker, header `X-API-Key`). **Attivo dal 2 gennaio 2027**, provato
  dal vivo (invio e lettura; una riga può metterci ~1 minuto a comparire). Il segreto di rete è salvato
  nell'ambiente Claude "Nikolai" (2 gennaio 2027): lo script funziona senza chiave. **Task mensile: PRIMA leggere l'archivio con questo script, poi le
  email Formspree se Gmail è disponibile** (versioni vecchie dell'app, Sentinelle). La chiave non va mai nel repo, che è pubblico; se dà 401, rifare il modulo. Finché ci sono utenti con la versione vecchia controllare anche le email Formspree. Sentinelle e contatti B2B
  restano su Formspree. Data safety di Google Play da allineare a `privacy.html` prima della pubblicazione

- **Aggiornamento automatico del lunedì** (2 gennaio 2027, richiesta di Nikolai; sostituisce il task mensile del 1°, spento): ogni lunedì alle 7:43 segnalazioni
  dall'archivio + cantieri di Roma; il primo lunedì del mese anche cantieri di Napoli, Bologna, Milano e sensi unici di Roma completi. Gira nella chat in cui è
  stato creato (se viene archiviata va ricreato). Non legge le email: Sentinelle nuove e segnalazioni dalle versioni vecchie dell'app solo su richiesta

- **Cantieri** (regola di Nikolai, 18 dic 2026): a OGNI aggiornamento mensile (task programmato "aggiornamento mensile
  segnalazioni e cantieri", il 1° del mese) si considerano i cantieri, anche senza segnalazioni nuove: (1) sensi unici
  freschi `oneway.py <città> --refetch`; (2) cantieri attivi da fonti (romamobilita.it, comune.roma.it, stampa, Overpass
  `highway=construction`); (3) log in `data/master/cantieri.csv` (id, nome, descrizione, inizio, fine_prevista, fonte,
  colore_prima, colore_durante, stato) e ricolorazione con nota "Ricolorato da X a Y: cantiere … fino a …" solo se il
  cantiere toglie la ciclabile o aumenta il pericolo; a fine cantiere si ripristina colore_prima; (4) riscaricare la
  geometria delle strade ridisegnate (togliere il nome da `.geocode_cache.json`) perché geometria vecchia + sensi unici
  nuovi = contromano (caso Piazza Venezia/Metro C). Mai cantieri senza fonte
## PWA
- **URL**: https://streetsmartnav.com/ (dominio comprato dic 2026 su Cloudflare Registrar, rinnovo automatico; DNS su
  Cloudflare con nuvole GRIGIE: 4 record A GitHub Pages + CNAME www; dominio impostato in Settings → Pages, file `CNAME`,
  Enforce HTTPS attivo, certificato Let's Encrypt). Il vecchio https://nikolaifissenko.github.io/streetsmart-volt/
  reindirizza qui (QR stampati inclusi): se il dominio scade si rompono anche i QR. Lezione: il primo tentativo (solo file
  CNAME, nuvole inizialmente arancioni) non ha mai avuto il certificato e il sito è rimasto in http, quindi GPS e PWA
  bloccati; ha funzionato salvando il dominio da Settings → Pages con le nuvole già grigie (certificato in pochi minuti)
- **Cosa va online** (28 dic 2026): Pages pubblica da branch con Jekyll, e `_config.yml` (`exclude`) tiene fuori dal sito
  database e CSV, script, social, worker, android, dist, cities, CLAUDE.md, API.md (verificato: 404). **Non rimettere `.nojekyll`**
  (disattiverebbe l'esclusione e ripubblicherebbe tutto). Una nuova cartella che inizia con `.` o `_` va in `include`. Prima tutto il
  repo era scaricabile da streetsmartnav.com. Resta pubblico il repository GitHub (CSV e cronologia): per chiuderlo serve GitHub Pro
  (~4 $/mese) + visibilità Private; le sessioni continuano su questo stesso repository. `pages.yml` è pronto ma spento (serve solo se
  Pages passa a "GitHub Actions")
- **File**: `index.html` — 3 tab (Mappa, Segnala, Sentinelle) + bottone "Per aziende" nell'header
- **Onboarding Sentinelle**: le iscrizioni arrivano via form Formspree (endpoint `xlgookeg`,
  `form_type=sentinella`) — nessuna integrazione Instagram automatica, quindi ogni nuova
  Sentinella va contattata a mano su @streetsmart.nav con un DM di benvenuto che spiega
  come installare la PWA (Android: bottone "Installa"; iPhone: Condividi → Aggiungi a Home)
  e come segnalare strade dalla tab Segnala. Il contatore "Sentinelle attive" legge
  `sentinelle.json` (`attive`, `posti`, `aggiornato`): a ogni iscrizione confermata si cambia
  solo `attive` lì, barra e "posti rimasti" si calcolano da soli. Non si conta in automatico da
  Formspree perché il numero è di Sentinelle *confermate* a mano via DM, non di form inviati
- **Mappa**: Leaflet.js, strade colorate, filtri, ricerca 15k strade, sidebar, geolocalizzazione
- **Geolocalizzazione automatica**: alla prima apertura, dopo che le strade sono caricate,
  la mappa tenta la geolocalizzazione in silenzio (nessun toast se negata/non disponibile)
  e centra la vista sulla posizione dell'utente invece di lasciarla sull'inquadratura
  dell'intera città. Applicata con ~350ms di ritardo rispetto al fix GPS: il `fitBounds()`
  sul dataset appena caricato può avere ancora un'animazione di pan/zoom in corso quando
  arriva la posizione (spesso quasi istantanea), e il suo step di completamento
  sovrascrive silenziosamente una vista impostata troppo presto
- **Localizzazione IT/EN**: rileva `navigator.language` e mostra tutta l'interfaccia
  (Mappa, Segnala, Sentinelle) in inglese se il browser/dispositivo è in inglese,
  altrimenti in italiano — solo l'etichetta visiva cambia, i valori di classificazione
  nel database e le note curate delle strade restano sempre in italiano. Meccanismo:
  dizionario `I18N` + attributi `data-i18n`/`data-i18n-html`/`data-i18n-placeholder`/
  `data-i18n-title`/`data-i18n-aria-label` in `index.html`, applicati da `applyStaticI18n()`
  al caricamento; le stringhe generate via JS (popup, toast, contatori) chiamano `t(key)`
- **Verifica e storico nel popup** (dicembre 2026): `build_fast.py` divide la `note` del CSV
  in `note` (descrizione attuale) + `storico` (righe "Ricolorato da…"/"Confermato…") nei tile;
  per le strade da import OSM ricolorate scarta la base automatica che contraddiceva il colore.
  Per una motivazione leggibile scrivere nel CSV `Ricolorato da X a Y: <motivo>`. Popup con badge:
  "Verificata da N segnalazioni" (n_testimonianze > 0), "Aggiornata a mano" (ricolorata senza
  segnalazioni, es. da notizie), altrimenti "Classificazione automatica (OSM)". Stat header
  "verificate" (al posto di "su mappa", nascosta se 0). `tiles/meta.json` (data build + conteggi)
  → riga "Dati aggiornati al …" nella sidebar
- **Percorso sicuro A→B** (dicembre 2026): grande bottone verde "🚲 Portami lì in sicurezza" in
  basso al centro della mappa (interfaccia volutamente semplicissima). Flusso: partenza = GPS in
  automatico (se negato: "tocca la mappa dove sei"); campo "Dove vuoi andare?" che accetta indirizzi
  e luoghi come Google (es. "Colosseo", "Via Merulana 10"): prima le vie del dataset, poi i risultati
  del geocoder **Photon** (photon.komoot.io, OSM, gratuito, senza chiave, ammette l'autocomplete;
  fallback Nominatim se Photon non risponde; ricerca limitata al bbox della città; `sw.js` non mette
  in cache queste risposte). Scartati i risultati `highway` (svincoli tipo "Stazione Tiburtina" sul
  GRA, pezzi di strada: le vie le dà già il dataset); ordine dei suggerimenti: prima i luoghi il cui nome corrisponde
  a quanto scritto (nome identico in cima), poi le vie del dataset, poi max 2 altri risultati; stazioni
  (🚉) in cima solo se si scrive "stazione" (prima "Piazza del Popolo" metteva Flaminio in testa e
  sembrava mancare); "Stazione X" cerca anche
  "Roma X" perché le stazioni su OSM si chiamano così (Roma Tiburtina, Roma Ostiense). Destinazione Google Maps = punto esatto scelto. L'aggancio al grafo usa
  solo la componente connessa più grande (`routeComponents`): piazze/aree pedonali isolate davano
  "nessun percorso" (oppure tocco sulla mappa); risultato grande "X min · Y km" + pillola "N% su
  strade sicure" + "evita il P% di strade pericolose rispetto alla più corta". Tutto client-side,
  nessun servizio esterno: grafo dalle geometrie caricate (~358k nodi a Roma, <0,5 s), Dijkstra
  con costo = metri × peso colore (verde 1, blu 1,2, giallo 1,6, rosso 3,5, nero 8;
  `ROUTE_WEIGHT`). **Tre opzioni** (`ROUTE_MODES`, richiesta: il più sicuro era "troppo lungo"):
  Più veloce (solo metri, **default e primo** dal 18 dic 2026: "percorsi più diretti possibile anche su strade
  rosse, per questo esistono le opzioni"), Equilibrato (30% della penalità), Più sicuro (penalità piena);
  costo = metri × (1 + α·(peso−1)). Opzioni quasi uguali vengono nascoste solo se simili per lunghezza (±3%) E sicurezza (<5 punti; corretto il 24 dic 2026);
  l'ultima scelta resta in `localStorage.ssRouteMode2` (chiave nuova: chi aveva Equilibrato salvato riparte dal più veloce). Es. Termini→Viale Europa: 59/43/37 min. Attenzione: il tocco su un suggerimento non deve propagarsi alla mappa
  (`disableClickPropagation` + `routeIgnoreUntil`), altrimenti resetta il percorso. Limiti: solo
  strade del dataset, svolte ignorate. **Sensi unici** (dic 2026): `scripts/oneway.py [roma|napoli|bologna|milano|all] [--refetch]`
  scarica da Overpass le way `oneway=yes/-1` (escluse quelle con `oneway:bicycle=no` o ciclabile contromano), cache in
  `data/oneway/<città>.json.gz` (segmenti orientati, versionata così le build non dipendono da Overpass), e scrive nei tile la property `ow` (1 = solo nel verso dei punti,
  -1 = solo al contrario, 0 = doppio senso; lista per MultiLineString). `build_fast.py` la riapplica a ogni build di Roma;
  per le altre città rilanciare `oneway.py <città>` dopo ogni `build_city.py`/riconciliazione che riscrive i tile.
  Nel grafo l'arco contromano resta ma marcato vietato: se senza contromano non c'è percorso, ripiego con avviso
  "porta la bici a mano" (`route.walkBit`). Nel ripiego il contromano costa ×10 (×50 su rosse/nere/verdi), così si usa solo il tratto
  inevitabile: prima il ripiego ignorava TUTTI i sensi unici del percorso. Copertura `ow` sui tile: 99,9% dei segmenti oneway OSM.
  **Aggancio per vicinanza** (dic 2026, bug Piazza Venezia contromano): le geometrie dei tile vengono dalla cache
  geocode e possono essere più vecchie di OSM (Piazza Venezia ridisegnata coi lavori Metro C), quindi le coordinate non
  coincidono coi sensi unici attuali e la strada risultava a doppio senso. `oneway.py` ora, se il segmento non coincide,
  cerca un segmento oneway parallelo (cos ≥ 0,85) entro 6 m (`near_matcher`): +826 strade corrette, 0 inversioni di verso. **Parità tra versi opposti** (24 dic 2026): dove due carreggiate si uniscono i due versi
  sono alla stessa distanza e vinceva il primo letto (ordine casuale: 28 strade di Roma cambiavano a ogni build). Ora lo spezzone
  ambiguo non vota, e in quelle linee il resto vota per metri (soglia 40%, nel dubbio resta il divieto): build ripetibili, ~320 tratti
  in 4 città corretti, quasi tutti a doppio senso bloccati per errore. Overpass a dic 2026 instabile: lo script divide le celle in timeout e
  scarta kumi/private.coffee (rispondono 200 ma vuoti). **Export Google Maps** (`gmapsLink()`, v4 19 dic 2026): UN solo link origine → destinazione (punto esatto), mai diviso in parti, con POCHE tappe (0 sotto 1,5 km, 1 sotto 3 km, 2 sotto 6 km, max 3). Ogni waypoint è una fermata su Google ("Continua" da toccare): la v2 ne metteva uno per via + 2-3 parti → test reale Monteverde → Via dei Marsi: tocchi continui e parte 1 finita al Circo Massimo. Scelta di Nikolai: percorso quasi uguale con 2-3 tappe. Le tappe vanno prima dove il percorso scelto si allontana di >120 m dal più veloce (`routeShort`, proxy della scelta di Google; punto di massimo scarto), poi a metà della via più lunga di ogni terzo del percorso ancora senza tappa; punto tenuto ≥30 m dagli incroci, ≥600 m tra tappe. Sotto il bottone: "Google farà N tappe… «Continua» solo da fermi". Non verificato dal cloud quanto Google si discosti tra una tappa e l'altra.
- **Indirizzi con numero civico** (24 dic 2026, richiesta: "la via non basta"): Photon/Nominatim non trovavano molti civici
  perché in OSM mancano (Nomentana 233, Tiburtina 500, Tuscolana 851...). Ora si usano i civici ufficiali **ANNCSU** (Agenzia
  delle Entrate/Istat, CC BY 4.0 da dati.gov.it → attribuzione in mappa, api.html, report.html): 776.000 civici in
  `civici/<città>/` (`index.json` + blocchi da ~60 KB scaricati al bisogno), generati da `python scripts/civici.py [città|all]`
  (~1 min, dati mensili: basta rilanciarlo 1-2 volte l'anno). `civici.js` (usato da index.html e report.html): `CIVICI.search()`
  capisce "v.le", "p.zza", VII = settimo = 7, "10/A", "n. 10", CAP e "Roma" in coda, nomi parziali, un errore di battitura.
  Civico esatto → nessuna chiamata esterna; civico assente → prima OSM, poi il più vicino dichiarato ("Il 999 non risulta:
  questo è il più vicino"). Funziona nel percorso (partenza e arrivo), nella ricerca strade (riga verde "Portami qui in
  sicurezza") e nel report. Invio durante la ricerca aspetta l'indirizzo esatto, non prende la via nuda. Confronto con un
  campione di ~500 civici OSM per città: esatti Roma 96%, Bologna 96%, Milano 90%, Napoli 84%; distanza mediana 3-6 m.
  `addrSeq` va dichiarata prima di `loadCity('roma')`. Nello stesso giro: in "Tutte le città" i percorsi funzionavano solo
  a Roma (`G.main` era la sola componente più grande, ora un Set con la rete principale di ogni città)
- **Risultato percorso più chiaro** (dic 2026, 3° giro): il percorso è disegnato coi colori delle strade
  che attraversa (bordo scuro, `className: 'ss-route'`) e, finché è mostrato, le altre strade sono attenuate
  (`body.route-shown`) e la legenda nascosta. Pannello risultato: riga "📍 partenza → 🏁 arrivo"
  (`routeEndLabel`), opzioni con min + km e una frase che spiega l'opzione scelta (`route.modeDesc.*`),
  pillola % sicure, box "Attenzione su: <vie rosse/nere> con metri" (`routeDangerList`, da `cls`/`lens`
  restituiti da `dijkstra`) oppure "Nessuna strada pericolosa". `fitBounds` usa l'altezza reale del pannello
  (prima il percorso finiva sotto il pannello su telefono). Dopo la partenza: "Puoi anche toccare il punto sulla mappa"
  Poi (4° giro): bottone ▼/▲ per ridurre il pannello a "X min · Y km" + Google Maps (`routeCollapse`); i nomi
  nel box "Attenzione su" sono toccabili e zoomano su quel tratto riducendo il pannello (`routeZoomDanger`);
  link "Ritorno" inverte partenza/arrivo (`routeSwap`); ultime 3 destinazioni per città sotto il campo vuoto
  ("Recenti", `localStorage.ssRouteRecent`); il pallino di partenza dice "Tu" solo se è la posizione GPS,
  altrimenti "Partenza"
  Poi (5° giro, dopo un bug: su iPhone 13 il pannello copriva il percorso): in modalità percorso la mappa è a
  tutto schermo (`body.route-mode` nasconde header, tab, barra ricerca, sidebar); titolo del risultato =
  "X min · Y km" (tolti "Scegli il percorso" e il numero grande); pillola + box pericoli fusi in una riga
  "82% sicuro · ⚠️ N tratti pericolosi ▼" che apre la lista (`routeToggleDanger`); frase dell'opzione solo quando
  la si cambia; ogni opzione ha una barretta coi colori del suo percorso (`routeColorBar`); segnaposti senza
  etichette fisse (pallino blu = GPS, scuro = partenza scelta, 🏁 arrivo). `routeFit` centra usando l'altezza
  reale del pannello. **Testare sempre su iPhone SE, iPhone 13 e Pixel 7** e verificare che nessun punto del
  percorso finisca sotto il pannello (`latLngToContainerPoint` vs `getBoundingClientRect` del pannello)
  **Prossimo giro previsto: 18 gennaio 2027** (attività programmata). Idee rimaste aperte: con la lista dei tratti
  pericolosi aperta il pannello copre ancora la parte bassa del percorso su iPhone SE; ricerca luoghi via Photon: dal 24 dic 2026
  raggiungibile anche da sessioni cloud; navigazione passo-passo in-app: prima scartata, poi decisa il 20 dic 2026 (vedi Prossimi passi)
- **Giro migliorie 18 dic 2026**: linea percorso sottile (4px, bordo bianco, alone scuro) nei colori reali delle strade
  (prima viola `ROUTE_LINE`: tolto su richiesta, confondeva; la vecchia linea spessa multicolore era una "salsiccia"); arrivo = pin SVG con la punta
  esattamente sul nodo d'arrivo (l'emoji 🏁 era spostata); pallino di partenza non più attenuato (`className: 'ss-route'`);
  con la lista pericoli aperta il percorso si ricentra e, su schermi bassi (≤740px, iPhone SE), il pannello nasconde
  opzioni/Google Maps/link (`.danger-open`) — testato: nessun punto sotto il pannello su SE/13/Pixel 7; link "segnala"
  accanto a ogni tratto pericoloso (`routeReport`: chiude il percorso e apre Segnala precompilato); schermata di
  benvenuto alla prima apertura (`#welcome`, `localStorage.ssWelcome`). **Guida all'installazione** (21 dic 2026,
  richiesta: "dire subito come scaricare l'app"): il benvenuto contiene il box "📲 Scaricala gratis come app" coi passi
  giusti per il telefono (`installPlatform()`/`installGuideHTML()`): Android con `beforeinstallprompt` = bottone
  Installa a un tocco; Android senza = menu ⋮ → Installa app; iPhone Safari = Condividi → Aggiungi alla schermata Home
  → Aggiungi; Chrome/Firefox iOS = Condividi accanto all'indirizzo; browser in-app di Instagram/Facebook/TikTok (da lì
  NON si installa, ed è da dove arriva il traffico social) = "Apri in Safari/nel browser" + Copia link; computer = niente.
  Dalla 2ª visita banner "Usa StreetSmart come app" con Installa o "Come fare" (`#install-guide`), finché non è
  installata o chiusa con ✕ (`ss-install-dismissed`). **Contatore percorsi anonimo**: `trackRoute()` manda un beacon a
  `STATS_URL` (vuoto = spento) → Worker `POST /hit` incrementa KV `STATS` (`route:<città>:<YYYY-MM>`), `GET /stats` con
  API key. **Attivo dal 18 dic 2026**: KV `STATS` legato al Worker `https://streetsmart-api.nikolai-fissenko1.workers.dev`
  (stesso URL in `STATS_URL`). Per leggere i conteggi: `GET /stats` con una API key di `API_KEYS`. **`report.html`**: report "strade pericolose attorno a un indirizzo"
  (Roma, raggio 500 m/1/2 km, % per colore, tabella strade rosse/nere con metri e verifiche, stampa → PDF; link
  condivisibile `?lat&lng&r&label`), linkato da api.html (card "Aziende e mobility manager"). Prodotto per mobility manager
- **Percorsi rifatti (25 dic 2026, richiesta di Nikolai; vale più dei pesi e nomi scritti sopra)**: **Più veloce** = solo distanza,
  ignora i colori (+30 m virtuali a ogni cambio di via, niente zig-zag); **Equilibrato** = penalità 10%; **Tranquillo** (ex "Più sicuro")
  = verdi/blu/gialle. Pesi: verde 1, blu 1,15, giallo 1,25, rosso 6, nero 14. Media su 30 tragitti di Roma: rosse/nere 51% / 22% / 8%.
  Termini→Viale Europa 28/31/44 min (prima il più veloce era 37). Causa vera dei giri inutili: ai tile curati mancano le strade senza
  nome (rampe, bretelle, ciclabili) e i sensi unici valevano per linee intere (3 m sbagliati = 2 km in più).
  `python scripts/collegamenti.py [città|all]` (~1 min) confronta i tile con OSM e scrive `collegamenti/<città>.json`: tratti mancanti e
  sensi unici corretti segmento per segmento, usati SOLO per i percorsi, non disegnati in mappa. **Rilanciarlo dopo ogni build,
  riconciliazione o `oneway.py`.** Più lunghi del 5% rispetto alla rete completa: da 14 a 2 su 40
- **Flusso stile Waze** (25 dic 2026, richiesta di Nikolai; `home.js`, vale più delle descrizioni sopra). Su telefono (≤600px): mappa a tutto
  schermo, menu ☰ (apre intestazione, schede, ricerca/filtri, "Per aziende"), foglio in basso "🔍 Dove vai?" + 🏠 Casa, 💼 Lavoro e ultima
  destinazione = percorso a un tocco. Ricerca a tutto schermo (la tastiera copre metà), "📌 Scegli sulla mappa". Casa/Lavoro solo in
  `localStorage.ssPlaces`. Ora di arrivo accanto a min e km; Google Maps ridotto a link. Computer: invariato (bottone verde).
  Corretti: scegliendo la meta prima del GPS diventava la partenza (`routeLocating`), il GPS cancellava il testo in scrittura, strade non
  ancora caricate = "non trovo la tua posizione". In `index.html` le funzioni di `home.js` non esistono ancora durante l'avvio
- **MAPPA UNICA D'ITALIA** (26 dic 2026, richiesta di Nikolai; vale più di tutto ciò che questo file dice su selettore città, `loadCity`,
  "Tutte le città", "Altro comune", tile per municipio nella PWA e soglie di path SVG per gli screenshot). Nessuna città da scegliere:
  `italia.js` carica solo le celle da 0,1° sullo schermo (zoom ≥12, canvas), da lontano mostra `panorama/` (immagini WebP). `allGeoFeatures` =
  strade sullo schermo, `ITALIA.net` = strade del percorso (`ITALIA.prep()`: celle lungo partenza → tappe → arrivo, max 90 km in linea
  d'aria): i percorsi attraversano comuni e province. Avvio: ultima zona (`ssView`) o tutta Italia, poi GPS. La ricerca trova i comuni. `routePrep()`
  prima di ogni `nearestNode`: i numeri dei nodi cambiano quando il grafo si allarga
  - **Dopo OGNI modifica ai dati curati** (`build_fast.py`, riconciliazioni, `oneway.py`, `build_city.py`): `python scripts/collegamenti.py`,
    poi **`python scripts/unica.py celle`** (4 s), altrimenti l'app mostra i dati vecchi: legge `celle/`, non più `tiles/` (che restano per API,
    report e build). `unica.py panorama` (~3 min, 28 MB) solo ogni tanto: appesantisce git. Bumpare `sw.js`
  - **Nomi dei comuni** sulla mappa come Google (`drawNames()` in `italia.js`, zoom <14, mai sovrapposti, nascosti mentre il navigatore segue):
    da `italia/nomi.json`, fatto da `unica.py nomi` (10 s, solo se cambiano comuni). Centro = punto con più strade (quello di `comuni.json` era
    spostato di 4-5 km in molte città), usato anche dalla ricerca dei comuni
  - Da lontano i colori pericolosi stanno sopra i verdi apposta; il giallo non si vede sotto lo zoom 8
- **Tappe e arrivo condiviso** (26 dic 2026, `trip.js`): fino a 3 tappe ("+ Tappa" nel risultato), messe da sole dove allungano meno, ✕ per
  toglierle; tutti i calcoli passano da `routeSolve()` (partenza → `routeVia` → arrivo), anche il ricalcolo del navigatore. In navigazione la
  tappa è un'istruzione a voce, vale come raggiunta entro 25 m, "Salta tappa" nella panoramica 🗺️; la proiezione GPS non supera la prossima
  tappa (andata e ritorno sulla stessa via). Con tappe, Google Maps riceve solo quelle. **Condividi l'arrivo** (bottone sopra 🔒): link
  `arrivo.html#codice.orario.meta`, orario aggiornato dal Worker `/trip` (solo codice, orario, stato: mai posizione né meta; ~5 scritture a
  viaggio). Senza Worker aggiornato la pagina mostra l'orario previsto all'invio
- **"Per aziende" tolto dall'app** (26 dic 2026, richiesta di Nikolai): `api.html` resta online ma si raggiunge solo dal link diretto
- **Verifica percorsi** (25 dic 2026): nei casi peggiori di Roma e Napoli "Più veloce" è lungo quanto BRouter profilo `fastbike` (da -4% a +5%).
  Il profilo `shortest` è più corto solo perché usa scale e sentieri pedonali: non usarlo come riferimento
- **Segnalazioni dal vivo** (25 dic 2026, `live.js` + Worker `/live`, `/live/vote`): buca 30 giorni, cantiere 14, ostacolo 1, auto sulla
  ciclabile 2 ore; ogni conferma le prolunga. Bottone 📣 sulla mappa e nel navigatore, solo dalla posizione GPS; avviso a voce 200 m
  prima e "c'è ancora?" dopo. Spariscono con 1 "non c'è più" di chi l'ha messa o 2 di altri; max 15 azioni l'ora per connessione;
  stesso tipo entro 40 m = conferma. In KV `STATS` (`live:<cella 0,5°>`), nessun binding nuovo. **Non cambiano mai il colore delle strade.**
  Il bottone compare solo se il Worker risponde. **Attivo dal 26 dic 2026** (con `/trip`), provato sul sito vero; se cambia `worker/src/index.js`
  Nikolai deve reincollarlo in Cloudflare → Edit code → Deploy (link raw GitHub del file: il più semplice per lui). Chi segnala e poi cambia
  rete (IP) conta come un'altra persona: per togliere la sua segnalazione servono 2 "non c'è più".
  Limiti: KV gratuito 1.000 scritture al giorno (~500 azioni), due invii nella stessa zona nello stesso minuto possono sovrascriversi (se
  cresce: D1). Il nuovo Worker conta anche le navigazioni (`nav`), prima rifiutate
- **Navigatore passo-passo** (21 dic 2026, `nav.js`, caricato dopo lo script principale e ne usa i globali `routeOpts`,
  `routeCurMode`, `dijkstra`, `routeGraph`, `routeEnd`, `routeVehicle`): bottone verde "▶ Avvia navigazione" nel pannello
  del percorso (Google Maps diventa secondario, bordo blu). Mappa a tutto schermo che segue il GPS (`watchPosition`),
  **orientata nella direzione di marcia**: Leaflet non ruota, quindi `#map` diventa un quadrato grande quanto la diagonale
  dello schermo ruotato via CSS (`body.nav-mode`), gesti mappa disattivati; utente al 72% dell'area tra i pannelli, freccia
  agganciata al percorso. Istruzioni di svolta calcolate da cambio di nome + angolo (finestre di 20 m), unite se <40 m o
  attraverso piazza/largo (<150 m), niente "prosegui dritto" né "tieni la destra" sulla stessa via; "Segui <via>" se la
  svolta è a >400 m; "Poi ↱" se la successiva è entro 150 m. Voce `speechSynthesis` (it-IT/en-US) a ~200 m (280 e-bike) e
  ~45 m; avvisi tratti rossi/neri ≥40 m (banner rosso + chip + voce 150 m prima). Ricalcolo dopo 2 letture fuori percorso
  (>30-60 m secondo l'accuratezza, pausa 6 s) con la stessa opzione. Wake Lock, ETA (ora d'arrivo + min + km), muto
  (`ssNavMute`), Panoramica 🗺️ (nord in alto, torna a seguire dopo 12 s), avviso sicurezza la prima volta (`ssNavSafety`),
  schermata di arrivo a <20 m. Beacon `ev: 'nav'` sul contatore. **Demo/test senza uscire**: `?navsim=1&navspeed=12`
  (m/s) percorre il tragitto simulato. Testato con Playwright su iPhone SE/13 e Pixel 7 (Termini→Colosseo, Monteverde→Via
  dei Marsi, ricalcolo, arrivo, uscita). Limiti: si ferma a schermo bloccato/app in background (serve nativo), svolte
  imprecise agli incroci complessi, voce e GPS reali mai provati da un telefono vero dal cloud: **da testare in bici**
  **2° giro fluidità (21 dic 2026)**: misurato con CPU rallentata ×4 (telefono medio): ridisegnare le 15.000 strade a
  ogni posizione GPS bloccava ~200 ms al secondo (~20 fps, scatti). Ora durante la navigazione `mainGeoLayer` è tolto e
  sostituito da `navCorridor()` (solo strade entro ~250 m dal percorso, ~470 path) → 60 fps, 0 scatti; rimesso all'uscita.
  Il contenitore mappa è centrato sul punto dell'utente sullo schermo e ruota attorno a lui (`navGeom`): rotazione e
  spostamento indipendenti, la freccia è un elemento fisso (`#nav-me`, errore 0 px verificato) e non salta più in curva;
  spostamento continuo (durata = intervallo tra due fix). Aggiunti: tratto percorso in grigio, zoom 16 sui rettilinei /
  17 vicino alle svolte, vibrazione alle svolte e ai pericoli, scelta della voce migliore per la lingua, badge "GPS debole"
  dopo 10 s senza fix, ETA corretta dal ritmo reale degli ultimi 3 min (limiti 0,6-1,4× la velocità del mezzo), "Esci" da
  toccare due volte, avviso sicurezza con "Annulla", direzione ferma quando si è fermi (GPS che balla al semaforo),
  testo lungo del banner ridotto e su 3 righe
  **3° giro (21 dic 2026)**: (1) voce con coda per tipo (`navSay(testo, force, kind)`): 'turn' sostituisce solo
  un'istruzione di svolta vecchia, 'danger' va in coda e se una svolta nuova svuota la coda viene rimesso dopo (prima un
  avviso di pericolo detto mentre la voce parlava andava perso), 'clear' (ricalcolo/arrivo) zittisce tutto; testato con
  un finto motore vocale. (2) Il ricalcolo applica gli stessi tetti di tempo del pianificatore: formula estratta in
  `routeMaxLen()` (index.html) e usata da `computeRoute` e `navReroute` (Termini→Ostia "più sicuro": 39,3 km → 33,9 km,
  limite 34,3). (3) Dark mode del navigatore: verde ETA leggibile, etichetta "arrivo", attribuzione, banner, bottone
  Google Maps nel pannello (testati pannello, avviso sicurezza e navigazione)
  **"Annulla inserimento" su iPhone** (22 dic 2026): le vibrazioni in bici attivano "Scuoti per annullare" di iOS se nella
  cronologia c'è testo digitato. Su iOS tutti i campi di testo (percorso, ricerca, Segnala, Sentinelle) intercettano `beforeinput` e scrivono il testo via JS, così
  non entra nella cronologia. Correzione automatica disattivata in quei campi su iOS. Da confermare su iPhone vero
  **4° giro (24 dic 2026, richieste di Nikolai)**: (1) **mappa libera** come Waze (`navFree`): trascinando o pizzicando si guarda
  altrove, nord in alto, tutte le strade colorate; "➤ Riprendi" o 20 s senza toccare riportano alla posizione; voce sempre attiva. Il primo
  gesto lo gestisce `navGestures` (mappa ruotata), i successivi Leaflet. Un tocco semplice non fa nulla. (2) **Modalità tasca** 🔒
  (`navPocket`): schermo nero protetto dai tocchi ma ACCESO, voce attiva, si esce tenendo premuto 1,2 s. Serve perché un sito web non può
  usare GPS e voce a telefono bloccato: per quello ci vuole l'app nativa. (3) Voce sopra la musica su iPhone con
  `navigator.audioSession = 'transient'` (`navAudio`; 'auto' mentre si usa il microfono). Testato emulando SE/13/Pixel 7 con motore vocale
  finto; **da provare su telefono vero**: musica + voce, schermo che resta acceso in tasca
  **5° giro (28 dic 2026, richieste di Nikolai)**: (1) il percorso non si distingueva dalle altre strade (stessi colori, 4px contro 3): in
  navigazione ora è largo 12px nei colori reali con bordo bianco e contorno blu #1A73E8 (26px in tutto), e le altre strade sono sottili e al 25% (CSS `body.nav-mode .ss-r-*`,
  `.nav-corr` in `nav.js`; nel pannello del percorso la linea resta sottile). (2) 🔊 apre le **opzioni voce** (`NAV.voiceMode`,
  `localStorage.ssNavVoice`): tutte / solo avvisi (tutto tranne le frasi `kind` 'turn') / spenta. Ogni nuova frase va detta col `kind` giusto
  **6° giro (28 dic 2026)**: (1) "Segui <via>" e "Tratto pericoloso" nominano la via con più metri davanti (`navMainName`), non la piazza che si
  sta lasciando. (2) **Aggiornamento automatico**: al ritorno in primo piano l'app cerca una versione nuova e si ricarica da sola, mai durante
  navigazione, percorso o moduli (serve sempre il bump di `sw.js`). (3) **Campo debole**: dopo 4 s `sw.js` usa la copia salvata; gli errori
  404/500 non sovrascrivono più le copie buone
  **7° giro (28 dic 2026, segnalato da Nikolai)**: (1) 📣 apriva da solo il microfono e su iPhone fermava la musica: ora si tocca il colore e la voce è
  un bottone a parte ("ferma la musica"); toccando, conferma solo scritta. (2) **Ricalcolo**: partiva dall'incrocio più vicino, anche alle spalle o su una
  parallela. Ora parte dalla posizione SULLA strada nel verso di marcia (`navSeeds`, `NAV.course`); tornare indietro costa 250 m (`NAV_UTURN`) e, se
  conviene, lo dice ("Fai inversione"). Fuori percorso = 3 letture oltre 25-60 m; posizioni con errore ≥60 m fuori percorso ignorate
- **Salite** (28 dic 2026, richiesta di Nikolai: "tener sempre conto della topografia"; `salite.js`): valgono in TUTTE le opzioni e nei minuti. Altitudini
  EU-DEM 25 m dai Terrain Tiles di AWS (gratis, senza chiave), scaricate solo lungo il tragitto (~100 KB a riquadro); se mancano entro 5 s si calcola come
  in piano. I dati contengono i palazzi: filtro minimo 3×3 + media 5×5, poi si ignora lo 0,7%. 1 m di salita = 20 m in piano (bici), 6 e-bike, 10
  monopattino, 30 con bambini, di più oltre il 6% (`SALITE.K`, stime da tarare in strada). `r.total` = metri veri, `r.eff` = metri equivalenti: minuti e
  tetti di tempo usano `eff`. "↗ N m" accanto all'orario. "Più veloce" quindi non è più solo distanza. Google Maps le salite le calcola a modo suo
  **Pendenza** (29 dic 2026, richiesta di Nikolai: meno salite e meno ripide): la SCELTA della strada usa `e[8]` (oltre il 4% la salita pesa sempre di più,
  10% = 2,5 volte) e ×3 per la bici non elettrica (`SALITE.KR`); i minuti restano su `SALITE.K`. `routeGentle` (1 → 0,4 → 0,15 → 0) garantisce al massimo
  +2 min o +12% sul percorso davvero più rapido (senza: Palermo da 7,8 a 17,6 km). In "Tranquillo" pesa meno: prima la sicurezza (Napoli scendeva da 82% a
  59%). Altitudine ignota = trattata come salita, non come pianura. Provato in 13 città; altitudini scaricate al momento per tutta Italia, nessun file nostro
- **Semafori** (29 dic 2026): non sono nei nostri dati; 5 s medi (`ROUTE_WAIT_S`) a ogni incrocio con un'altra strada rossa/nera (uno ogni 100 m), cioè
  1-2 min su 4-10 km a Roma, come osservato da Nikolai. Solo minuti (`r.waits`), non scelta della strada
- **Lingue** (29 dic 2026, `lang.js`, vale più della voce "Localizzazione IT/EN"): lingua del telefono tra IT, EN, FR, ES, DE per testi, voce, orari e
  colori detti a voce; ogni altra lingua → inglese (prima → italiano). FR/ES/DE in una tabella unica `chiave|fr|es|de`: **ogni testo nuovo va aggiunto
  anche lì**, altrimenti esce in inglese. Traduzioni non riviste da madrelingua. Note delle strade, `arrivo.html` (IT/EN), privacy e report non tradotti
- **Mezzo** (18 dic 2026): nel pannello del percorso tre pulsanti Bici / E-bike / Monopattino (`ROUTE_VEHICLES`,
  `localStorage.ssVehicle`): cambiano la velocità per i minuti (20/30/18 km/h, scelta di Nikolai); col monopattino le strade nere
  (scorrimento veloce, vietate ai monopattini dal Codice della strada) costano ×20 nel Dijkstra e, se restano nel percorso,
  avviso "scendi e cammina" (`route.monoNero`). Google Maps resta in modalità bici
- **Profilo "Come pedali?"** (24 dic 2026): facoltativo, SENZA account, solo `localStorage.ssProfile` (`{kids, conf}`; mezzo in
  `ssVehicle`), mai inviato. 3 domande: mezzo, bambini, come ti senti nel traffico (Lo evito/Così così/Tranquillo → opzione di partenza
  safe/bal/fast). Invito a una riga dopo il primo percorso (chiudibile, `ssProfileNo`), poi bottone 👤/👶 accanto ai mezzi. Con bambini
  (`withKids()`, ignorato sul monopattino: passeggeri vietati): si parte sempre da "Più sicuro", 13 km/h bici / 18 e-bike (stime,
  `KIDS_KMH`), tetto = +20 min di bici normale senza soglie 20/60, e `kidsRoute()` prova un percorso con rosse/nere ×2,5 tenendolo
  solo se più sicuro: mai peggio di "Più sicuro" senza profilo. Mai scrivere "percorso sicuro per bambini": solo "più tranquillo".
  Account con login scartato per ora (attrito, privacy); ha senso solo per percorsi su più dispositivi o storico Sentinelle
- **Partenza/arrivo su strade a carreggiate separate** (18 dic 2026, bug Tiburtina): il punto scelto si aggancia a UN nodo;
  se era sulla carreggiata a senso unico sbagliata, il percorso andava oltre l'arrivo e tornava indietro (U-turn a Ponte
  Mammolo). Ora `dijkstra` parte/arriva da tutti i nodi entro 80 m (`nearNodes`, tratto a piedi con costo ×1,5) e il
  tratto finale prende il colore della strada a cui si aggancia. Il GRA non è nel dataset, quindi non è mai usato
- **Tetti di tempo** (18 dic 2026, richiesta), dove possibile: ogni opzione al massimo +20 min sul più veloce; sotto 20 min
  se il più veloce ci sta; sotto 60 min se il più veloce ci sta, altrimenti al massimo +15% su di esso. Però almeno +5 min sul più veloce sono
  sempre concessi (la sicurezza vale qualche minuto: senza, a ridosso dei 20/60 min restava solo il più veloce). Un'opzione troppo lunga viene ricalcolata abbassando la penalità
  colore (ricerca binaria, 5 Dijkstra): sui tragitti lunghi "Più sicuro" diventa meno sicuro, ed è voluto. Tragitti
  lunghi (Termini→Ostia) ~2 s di calcolo
- **Interfaccia semplificata** (dicembre 2026, richiesta: "semplice per chiunque"): legenda sempre
  visibile sulla mappa con parole semplici (Sicura/Tranquilla/Attenzione/Pericolosa/Da evitare, chiavi
  `color.*.desc`, usate anche nei bottoni colore di Segnala); tolto il bottone "vista completa";
  Segnala chiede solo via + colore (+ note/Instagram facoltativi) — quartiere e municipio sono campi
  nascosti compilati in automatico dal popup/mappa, mai obbligatori; Sentinelle senza "Pedali come..."
- **Semplificazione dicembre 2026 (2° giro)**: popup strada ridotto a colore a parole ("Pericolosa"),
  nome, zona, badge verifica, nota, altri tratti + bottone verde **"Portami qui"** (`routeToId`: apre il
  percorso con quella strada come arrivo appena c'è la partenza) + Segnala/Condividi in grigio; tolti
  griglia corsie/senso unico/ciclabile, storico, ID. Tolto l'avviso "X pericolose nel raggio di 1 km".
  Partenza modificabile: riga "📍 Da: la tua posizione · cambia" → si scrive un indirizzo/luogo di
  partenza (stessa ricerca) o si tocca la mappa; senza GPS il pannello chiede "Da dove parti?".
  Ricerca: risultati orientati attorno alla partenza (serve in "Tutte le città"); vie del dataset
  ordinate per nome esatto → inizia con → più corto. Tutto vale per ogni città (Roma, Napoli, Bologna,
  Milano, Tutte), testato
- **Selettore città**: dropdown "Roma ▾" sotto il logo (`CITIES` in index.html). Cambia
  città = ricarica tile/stats/sidebar da zero; nasconde "Per municipio" e disabilita
  Segnala/Sentinelle per città senza quelle feature (vedi sezione Altre città)
- **Brand**: palette travertino (#EDE8DF), font EB Garamond + Inter
- **Colori mappa**: nero=#1a1a1a, rosso=#e53935, giallo=#e6940a, blu=#1976D2, verde=#27AE60
- **PWA**: manifest.json + sw.js (cache `streetsmart-v71`, bump ad ogni cambio
  significativo di struttura file, altrimenti utenti che tornano sul sito
  vedono asset/tile vecchi), dark mode automatico
- **Caricamento tile**: ogni tile fetcha con retry (3 tentativi). Se un tile fallisce
  dopo i retry la mappa carica comunque il resto e mostra un toast — non un errore
  bloccante (regressione reale introdotta dal passaggio a tile paralleli, poi corretta)
- **Statistiche visite**: `analytics.js` (caricato da index/api/grazie/libro) attiva Cloudflare
  Web Analytics (gratis, senza cookie) solo se `TOKEN` è compilato; vuoto = disattivo. **Attivo dal 18 dic 2026**
  (dashboard: Cloudflare → Web Analytics → streetsmartnav.com; installazione manuale via snippet, NON automatica:
  richiederebbe nuvole arancioni e romperebbe il certificato GitHub Pages). Conta solo
  visite, non i percorsi calcolati (per quello servirebbe un endpoint nel Worker)
- **Basemap**: Esri World Light/Dark Gray Base (`server.arcgisonline.com`),
  `maxNativeZoom: 16` (oltre non ha tile native, Leaflet fa upscaling). **Non
  CARTO** (`basemaps.cartocdn.com`) — usato fino a settembre 2026, poi CARTO ha
  iniziato a richiedere una API key anche sulle tile anonime e la PWA live ha
  iniziato a mostrare "API KEY REQUIRED" al posto dello sfondo mappa (su tutte
  le città, light e dark). Se in futuro si vuole tornare allo stile CARTO serve
  un account CARTO gratuito con una API key propria — non reintrodurre
  `basemaps.cartocdn.com` senza key, si rompe di nuovo

## Prossimi passi (decisi il 20 dic 2026)
- **Google Play** (22 dic 2026): `.aab` 1.0.0 compilato e firmato dal cloud, grafica e testi pronti (vedi
  `android/README.md`); keystore consegnato a Nikolai, mai nel repo. In attesa di Nikolai: account Play Console
  (decidere i dati trader DSA pubblici), caricamento, poi lo SHA-256 della firma app di Play da AGGIUNGERE a
  `.well-known/assetlinks.json` (ora c'è solo la chiave di caricamento). Poi test chiuso 12 tester × 14 giorni
  (Sentinelle). L'app Android parte da `/?app=android`: classe `android-app` su `<html>`, che nasconde "Per aziende"
  (scelta di Nikolai: account personale; il sito lo mantiene). Se cambia cosa invia l'app, aggiornare insieme `privacy.html` e la Data safety.
- **Navigatore in-app (stile Waze)**: FATTO il 21 dic 2026, versione completa con voce, in `nav.js` (vedi sotto). Nota storica: fattibile nella PWA/TWA attuale senza codice nativo
  e sostituisce l'export Google Maps (che non segue fedelmente il percorso): segui-GPS con mappa orientata,
  istruzioni di svolta (dal cambio di nome via + angolo: oggi il routing ignora le svolte, va costruito),
  voce con `speechSynthesis`, ricalcolo se fuori percorso >~30 m, Wake Lock per schermo acceso, arrivo e
  tempo/km residui. Limiti: niente navigazione a schermo bloccato o con altra app in primo piano (serve
  nativo/Capacitor), svolte imprecise agli incroci complessi. Nikolai deve scegliere: versione completa
  o prima versione economica (segui + ricalcolo + prossima via, senza voce). Avviso sicurezza: voce prima,
  "non toccare il telefono mentre pedali". Testare su iPhone SE, iPhone 13, Pixel 7.
- **Outreach Europa (richiesta di Nikolai, 20 dic 2026)**: contattare (1) la federazione ciclistica danese
  (Cyklistforbundet / Danish Cyclists' Federation); (2) l'organizzazione che aiuta le città europee a diventare
  città ciclabili: probabilmente **Cycling Embassy of Denmark** (rete danese che porta il modello danese
  all'estero), da valutare anche **ECF – European Cyclists' Federation** (Bruxelles, di cui FIAB è membro).
  **Stato 24 dic 2026**: due email in inglese pronte come BOZZE nel Gmail di Nikolai (indirizzi presi dai siti ufficiali:
  krag@ + cc post@cyklistforbundet.dk; cykelambassaden@di.dk), NON inviate; promemoria il 7 gennaio 2027, si inviano solo
  col suo sì. Numeri usati: oltre 15.000 strade, circa 600 controllate da ciclisti. Strategia estero: nessuna città straniera
  finché non c'è un cliente pagante in Italia o un partner locale con almeno 10 ciclisti che segnalano; poi UNA città test
  (idee: Marsiglia, Siviglia, Valencia, mercati non studiati). I civici ANNCSU coprono solo l'Italia
- **Rimandata il 25 dic 2026** ("lascia stare la voce"): app nativa per **iPhone** (telefono di Nikolai in bici): unica via per la voce a schermo bloccato. Serve account Apple Developer
  (~99 €/anno); poi Casa/Lavoro, tappe, condivisione dell'arrivo, velocità.

## Monetizzazione
- **Landing B2B**: `api.html` — posizionamento: "Il layer di pericolosità ciclistica per la tua app"
- **Pricing**: Mappa gratuita (uso personale) / Licenza commerciale €199/mese / Multi-città custom
- **Lead capture**: form Formspree (endpoint `xlgookeg`) su api.html → redirect `grazie.html`
- **Form segnalazioni**: Formspree endpoint `mrernnwd`
- **Instagram**: @streetsmart.nav (533 follower)
- **Rassegna stampa**: primo articolo, La Capitale, 16 luglio 2026 (di Giacomo Zito) —
  "Le strade di Roma colorate come piste da sci", copertura positiva e accurata (colori,
  meccanismo Sentinelle, numero iscritti). Usato come prova sociale per post social e
  potenzialmente per la landing B2B (`api.html`)
- **API commerciale**: `worker/` (Cloudflare Worker), doc in `API.md`. Fa da
  gateway con API key sopra gli stessi tile pubblici — nessun database
  proprio, quindi i dati restano sempre sincronizzati con la mappa. Chiavi
  gestite a mano via `wrangler secret put API_KEYS`. Legge i tile da `https://streetsmartnav.com/tiles`
  (aggiornato e ripubblicato da Nikolai dalla dashboard Cloudflare, "Edit code", 18 dic 2026).

## Outreach B2B
- **Primo giro cold outreach** (15 settembre 2026): mandate 5 email da
  nikolai.fissenko1@gmail.com via Gmail a Dott, Lime e Comune di Roma, più
  richieste di collegamento LinkedIn (senza nota — l'opzione "aggiungi nota"
  non è sempre disponibile su account free) a Giaretta e Cioffi.
  - **Dott**: `press@ridedott.com` + Andrea Giaretta (VP Assosharing,
    Director South-East Europe, l'interfaccia storica di Dott con Roma
    Capitale dal 2019) `andrea.giaretta@ridedott.com`. LinkedIn:
    linkedin.com/in/andgiaretta
  - **Lime**: Hannah Landau (contatto reale trovato via comunicato stampa)
    `hannah.landau@li.me` + Matteo Cioffi (Regional Director Central Europe,
    ex GM Italia) `matteo.cioffi@li.me`. LinkedIn:
    linkedin.com/in/matteo-cioffi-095a098a (non verificato a mano)
  - **Comune di Roma**: Monica Zelinotti, Direttrice Innovazione e
    Sostenibilità — l'ufficio che gestisce la sharing mobility —
    `monica.zelinotti@comune.roma.it`, cc `mobilita@comune.roma.it`
    (casella generale Dipartimento Mobilità Sostenibile e Trasporti)
  - **Nota importante**: Tier e Dott si sono fusi a marzo 2024, oggi è
    un'unica azienda sotto il brand Dott — niente outreach separato a "Tier"
    in futuro, sarebbe un doppione.
  - **Indirizzi email ricostruiti dal formato aziendale** (non da fonte che
    li elenca esplicitamente): `nome.cognome@ridedott.com` per Dott,
    `nome.cognome@li.me` per Lime — pattern confermato da almeno un
    indirizzo reale noto per dominio, ma da verificare se rimbalzano.
  - **Pitch diverso per target**: a Dott/Lime taglio commerciale (routing,
    riduzione incidenti, API a pagamento); al Comune taglio dato pubblico/
    sicurezza cittadina, con offerta di condivisione dati gratuita in una
    prima fase invece della licenza a pagamento.
  - **Follow-up**: promemoria fissato per il 19 settembre 2026 per
    ricontrollare chi ha risposto e scrivere i follow-up ai silenzi.
- **Giaretta (Dott) ha accettato il collegamento LinkedIn** (16 settembre
  2026). Messaggio da mandargli, testato in più versioni prima di arrivare
  a questa (niente invito a call — è una persona molto occupata, meglio
  smistare la conversazione via mail dove ha già ricevuto il pitch):
  > Gentile Andrea, Le scrivo perché è tra le poche persone in Dott ad aver
  > seguito da vicino cosa significa sicurezza nel rapporto con Roma
  > Capitale, dal 2019 a oggi. Ho passato l'ultimo anno a costruire
  > StreetSmart: oltre 15.000 strade di Roma classificate per pericolosità
  > ciclistica. La base è automatica, da OpenStreetMap; la differenza la
  > fanno i ciclisti che la confermano o la correggono strada per strada:
  > circa 600 finora. A luglio ne ha parlato La Capitale. Per Dott
  > significa routing più sicuro e un argomento concreto nel dialogo con il
  > Comune. Le ho scritto anche una mail con i dettagli
  > (andrea.giaretta@ridedott.com): mi faccia pure sapere lì se Le
  > interessa approfondire, quando ha un minuto.
  - **Corretto il 24 dic 2026**: la versione precedente diceva "15.791 strade
    verificate sul campo", falso (verificate da segnalazioni: 605 a dic 2026,
    il resto è automatico OSM). Non riusare quella frase con nessun contatto.
  - **Principi che hanno reso il messaggio buono** (riusabili per i
    prossimi contatti simili): aggancio personalizzato specifico al suo
    ruolo, non un generico "mi presento"; prova sociale (l'articolo)
    prima della richiesta, non dopo; spiegazione vera del progetto, non
    solo un pitch da tre righe, quando il destinatario non ha ancora
    contesto; l'ask finale adattato a quanto è probabile che la persona
    abbia tempo — verso un dirigente molto occupato meglio smistare su
    email già mandata che chiedere una call a freddo su LinkedIn.
  - Da fare alla prossima sessione: mandare questo messaggio a Giaretta
    (richiede l'interfaccia LinkedIn, non automatizzabile da qui);
    aspettare che Cioffi (Lime) accetti il collegamento e scrivergli con
    lo stesso approccio una volta connesso.

- **Filtro SpamEnMoins** (risolto il 26 dic 2026): attivo solo dal 7 al 21 dicembre circa (nessun riepilogo prima né dopo). Aveva bloccato le
  risposte di Roma Mobilità, ora lette: propongono una call; risposta inviata il 26 dic con tre date (7, 8, 11 gennaio alle 10, in calendario
  come "DA CONFERMARE"), promemoria il 4 gennaio. Nei riepiloghi nessuna risposta bloccata di Dott, Lime, La Capitale o FIAB: non hanno
  risposto. Bloccate anche notifiche Formspree (1 Sentinelle, 18 dic; 3 segnalazioni, 18, 19, 21 dic): per il task mensile usare
  l'export dalla dashboard Formspree, NON le email
- **Stato a dic 2026** (prima della scoperta sopra): nessuna risposta da Dott, Lime, Comune (il Comune ha solo chiuso il ticket URP:
  "email già inviata alla Direttrice Zelinotti"). Follow-up inviati il 18 dic 2026 (Giaretta, Cioffi+Landau, Zelinotti), più una
  proposta all'Ufficio Mobility Manager di Area (`mobility-manager@romamobilita.it`, Roma Servizi per
  la Mobilità): coordina la rete dei mobility manager aziendali di Roma e la campagna "Roma corre in
  Bici" — un solo contatto per arrivare a tutte le aziende con 100+ dipendenti. Inviata anche
  proposta di articolo a Giacomo Zito via redazione@lacapitalenews.it (email personale non trovata).
  Inviate anche (18 dic) a FIAB nazionale (comunicazione@, cc comuniciclabili@fiabitalia.it), FIAB Roma
  Ruotalibera (info@ruotalibera.org), Monte Sole Bike Group/FIAB Bologna (segreteria@montesolebikegroup.it),
  FIAB Milano Ciclobby (segreteria@ciclobby.it, indirizzo da volantini 2016-17, può rimbalzare). Scelta: niente
  invii di massa né a partiti (rischio spam sul Gmail, Garante privacy, immagine di parte); per giornali
  (RomaToday, Bikeitalia…) e Commissione Mobilità (presidente Giovanni Zannola) nessun indirizzo verificato.
  Zannola contattato da Nikolai: ha suggerito di scrivere a Roma Mobilità → email inviata (18 dic) a
  tm@romamobilita.it "su suggerimento del Presidente Zannola" (indirizzo dei bollettini, nessuno generale sul sito).

## Contenuti social
- **Annuncio navigatore** (30 dic 2026): `social/2027-01-lancio-navigatore/`, carosello IG 10 slide + caption + storie: storia di Nikolai, da "strade come piste da sci" al navigatore. Sostituisce
  `2026-12-lancio-app/` (mai pubblicato, superato). Uscita confermata da Nikolai: martedì 12 gennaio 2027, 18-19; assorbe il carosello "Ma sei matto?"
- **Copertine reel col navigatore** (30 dic 2026): `social/2027-01-copertine-reel/`, sostituisce il solo POV nel traffico: telefono sul manubrio con
  schermo VERDE (prompt Gemini nel README), poi `monta.py foto.jpg N uscita.png` ci mette il navigatore vero e il titolo (metodo di ripiego).
  **Poi deciso da Nikolai**: niente fascia né titolo sulla foto, e la mappa sul telefono deve mostrare la via della foto (`schermo-*.png`, prompt nel README)
  **Pronte** `copertina-lungotevere.jpg` (reel del 7 gennaio 2027, ragebait romano), `copertina-piazza-venezia.jpg`, `copertina-via-labicana.jpg` (bici tra i
  binari del tram; Nikolai le tiene così). Gemini storpia sempre le scritte sullo schermo: `rimetti_schermo.py` rimette la schermata vera.
  **Piano**: reel giovedì 7 gennaio verso le 18-19 (montaggio e caption nel README), carosello navigatore martedì 12; il 19 è libero. In primavera: nuove copertine
  con luoghi, vestiti e schermate di stagione
- **Chiusura dei reel** (30 dic 2026): `social/2026-12-chiusura-reel/chiusura.png` (2160×3840, sorgente `chiusura.html`), da mettere in fondo a ogni
  reel al posto della storia "Il sistema": navigatore, screenshot reale, 5 colori con le parole dell'app, streetsmartnav.com. Testi dentro le zone
  sicure di Instagram (circa 215 px liberi in alto, 300 in basso)
  **Versione video** `chiusura.mp4` (3 s, 1080×1920, 30 fps, traccia audio muta): gancio "Il Waze delle bici" scelto da Nikolai il 30 dic 2026 (supera la
  regola "Waze solo nella caption" per questo video). `chiusura-navigatore.mp4` = stesso video col titolo "Il navigatore per la bici", per inserzioni,
  Google Play e aziende (Waze è un marchio). Suffisso `-sito` = finale col solo indirizzo, senza "Link in bio" (TikTok, Google Play, presentazioni). Rifarla: `cattura.js` (navigatore vero) → `monta.js` (scena in `video.html`) → ffmpeg
- **Messaggio per i tester in russo** (29 dic 2026): `social/messaggio-tester-ru.md`, WhatsApp con spiegazione e installazione
  (iPhone/Android), preparato per il manager di Orange Fox (tour). In attesa del suo parere sul navigatore. L'app non è in russo: esce in inglese
- **Carousel "Logica Italiota"** (settembre 2026): 10 slide satiriche — comportamenti
  car-centric (doppia fila, ingorgo, tagliare le strisce pedonali, correre in città
  in auto) ricevono un timbro verde "APPROVATO" con pollice in su; mobilità
  sostenibile (bici, città verde pedonale/ciclabile, monopattino) riceve un timbro
  rosso "VIETATO" con pollice in giù. Copertina: "Logica Italiota" a bande tricolore
  (niente volti di politici reali riconoscibili — rischio diritto d'immagine/rifiuto
  del modello). Chiusura: "L'Italia pensa solo a correre ma alla fine va solo in
  marcia indietro" (primo piano leva del cambio su "R").
- **Immagini generate con Gemini**: funziona meglio UN prompt unico e completo per
  immagine (scena + timbro + pollice + testo insieme), non la scena da sola con
  overlay aggiunto dopo — la generazione compositata in due passaggi si è rivelata
  più complicata da gestire che il prompt singolo ben scritto. Punti che hanno
  richiesto iterazione: (1) inquadratura stretta su UN'unica auto/azione, non su
  tutta la strada, altrimenti il concetto si perde nel caos generale della scena;
  (2) colori del brand indicati per nome + hex approssimato nel prompt (es. "verde
  brillante, colore simile a #27AE60"), mai come vincolo hex esatto isolato — i
  modelli immagine non seguono hex code alla lettera; (3) niente persone reali/
  riconoscibili nei meme satirici.
- **Caption**: struttura hook → corpo (elenco 🟢/🔴) → punchline → CTA a commentare →
  5 hashtag misti reach/nicchia (incluso uno branded, `#StreetSmart`). Con 533
  follower, 5 hashtag sono pochi per la resa ottimale (meglio 10-15, mix niche/medio/
  largo) — usati 5 solo perché richiesto esplicitamente per questo post.
- **Post mappa Napoli** (settembre 2026): a differenza del carousel "Logica Italiota"
  (immagini generate), qui il visual è uno screenshot reale della mappa — genuino,
  non un meme. Prodotto con Playwright: apre `index.html` in locale, seleziona
  Napoli, aspetta che i path SVG delle strade colorate siano renderizzati (non
  basta un timeout fisso, il caricamento tile/dati è a volte lento/flaky — meglio
  `waitForFunction` su `document.querySelectorAll('#map path').length > 500`),
  poi inietta via JS un card overlay brandizzato (logo SVG dell'header, "Napoli"
  in EB Garamond 64px, stat in badge verde pillola) posizionato sull'area vuota
  del Golfo di Napoli per non coprire le strade colorate, infine crop con PIL
  sulla porzione della mappa più densa (formato ~4:5 per IG). Stat scelta come
  hook: solo 7 strade su 2.681 hanno una pista ciclabile (0,3%) — dato reale dal
  CSV, non inventato. CTA nella caption punta ai commenti, non al tab Segnala
  in-app, perché per Napoli quel tab è disabilitato nella UI (vedi comunityFeatures
  in sezione Altre città). Hashtag finali ridotti a 5 su richiesta: `#StreetSmart
  #Napoli #NapoliInBici #ciclabili #mobilitasostenibile`. Scritta anche una
  versione LinkedIn dello stesso post, registro B2B (operatori/comuni/nav app,
  niente emoji, CTA verso `api.html` invece che verso i commenti).
- **Post mappa Roma** (settembre 2026): stesso schema del post Napoli, screenshot
  reale via Playwright con card overlay brandizzata. Differenze pratiche emerse:
  (1) Roma è già la città di default in `index.html`, non serve selezionare nulla;
  (2) con 15.791 strade la soglia di attesa path SVG va alzata (`> 3000` invece di
  `> 500`, altrimenti lo screenshot parte a mappa ancora incompleta); (3) dopo aver
  nascosto header/sidebar/nav via CSS e portato `#map` a piena pagina, servono
  **2-3 secondi** dopo `mapInstance.invalidateSize()` prima dello screenshot —
  con meno attesa la mappa risulta vuota (tile e strade non ancora ridisegnati sul
  contenitore ridimensionato, anche se il DOM path-count è già alto); (4) niente
  crop successivo con PIL: viewport Playwright impostato direttamente a 1080×1350
  (formato 4:5 IG) con `device_scale_factor=2`. Vista centrata su
  `mapInstance.setView([41.9028, 12.4964], 14)` (centro storico) per massimizzare
  densità e varietà di colori nell'inquadratura — a Roma non esiste un'area vuota
  tipo il Golfo di Napoli su cui posizionare la card, quindi la card usa uno sfondo
  travertino semi-opaco con ombra che resta leggibile sopra qualunque densità di
  strade sottostante. Stat scelta come hook: solo 168 strade su 15.791 hanno una
  pista ciclabile a Roma (1,1%) — dato reale dal CSV. Caption e post LinkedIn salvati
  in `social/2026-09-post-mappa-roma.md` (a differenza del post Napoli, non salvato
  su file): hashtag portati a 10 invece dei 5 usati per Napoli, seguendo la nota
  sulla resa ottimale per un account a 533 follower. CTA nei commenti punta anche
  al tab Segnala in-app (a differenza di Napoli, per Roma è abilitato).
- **Storia "Il sistema"** (ottobre 2026): legenda dei 5 colori in formato storia IG,
  rifatta col logo ufficiale (`streetsmart_logo.png`) dopo una prima versione con logo
  sbagliato. Testi, HTML sorgente e nota aperta in `social/2026-10-storia-il-sistema.md`:
  i testi di giallo ("senso unico") e rosso ("doppio senso") scelti per la storia
  divergono dalla classificazione reale del CSV — da riallineare se si riusa la legenda.

- **Lancio libro su IG + LinkedIn** (novembre 2026): kit completo in
  `social/2026-11-lancio-libro/` — `README.md` (bio IG + link, caption carousel e reel,
  format reel POV, post LinkedIn, piano di uscita su 2 settimane), `slide-1..8.png`
  (carousel 1080×1350), `linkedin.png`, sorgente `carousel.html`. Il reel POV riusa il
  format già collaudato (commento d'odio → POV nel traffico), ma al posto dei puntini colorati
  compaiono a schermo gli articoli del libro, e si chiude sul libro invece che sulla legenda.
  CTA "Commenta CODICE" → link in DM (consigliato ManyChat). Nota strategica: il canale
  di vendita con margine reale sono i tour (copie d'autore KDP vendute a mano), IG fa
  awareness; il link EN punta ancora alla ricerca Amazon finché manca `ASIN_EN`.
  Post LinkedIn disponibile anche in versione bilingue IT + EN (un solo post, IT sopra /
  EN sotto, citazioni EN prese testuali da `libro/index.html`); `linkedin.png` ha in fondo
  "IT + EN · Cartaceo e Kindle · Su Amazon" invece dell'handle IG (inutile su LinkedIn).
  Reel POV: tutto riassunto in `reel-pov.md` (prompt Gemini, caption IG + TikTok, note); copertina grafica 9:16 `reel-cover.png` (sorgente `reel-cover.html`), caption anche
  nel README. Versione fotorealistica (POV bici nel traffico, libro in mano) da generare con Gemini
  allegando `libro/cover-it.jpg`: se le scritte escono storpiate, sovrapporre la copertina vera in
  prospettiva sulla foto. Ancora da fare (novembre 2026): ricevere la foto e comporre la copertina finale.
  Immagine "Disponibile su Amazon" (1080×1350, copertina IT + bande colorate): `amazon-ad.png`,
  sorgente `amazon-ad.html` (render Playwright a deviceScaleFactor 2).

- **Carousel "Hai paura di andare in bici a Roma?"** (novembre 2026, libro): 5 slide, prompt Gemini
  in `social/2026-11-lancio-libro/carousel-amazon-prompts.md`, caption + 5 hashtag nel README della stessa
  cartella (sezione Post "Disponibile su Amazon"). Arco: domanda → "Hai ragione." → "Così ho scritto le
  regole." → "16 regole." → `amazon-ad.png` ("È uscito.", SEMPRE ultima slide, mai la prima). Perché del
  libro: a Roma tutti hanno paura di andare in bici, è un manuale per pedalare sicuri, soprattutto coi
  bambini (posizionato "da leggere insieme ai figli": il tono resta satirico, il compratore è il genitore).
  Lezioni: (1) stessa famiglia (padre giacca navy/zaino senape, bici verde scuro; figlia 9 anni impermeabile
  rosso, casco bianco, bici azzurra), stesso quartiere e luce in tutte le slide, generare nella stessa chat
  allegando la slide 1 come riferimento — prompt indipendenti davano foto incoerenti; (2) testo sulle foto
  obbligatorio e nel brand: fascia travertino #EDE8DF in alto, titolo serif tipo EB Garamond nero con parola
  chiave rosso mattone #B8352A, occhiello maiuscolo spaziato, banda 5 colori in fondo (come `amazon-ad.png`)
  — mai testo bianco sans-serif generico; (3) frasi ≤7 parole o Gemini le storpia. Stato: foto da generare.

- **Lancio navigatore** (21 dic 2026): `social/2026-12-lancio-app/` — carousel IG 5 slide da screenshot REALI
  (iPhone 13 + `?navsim=1`, sorgente `carousel.html?s=N`, render Playwright 1080×1350), immagine singola LinkedIn
  `linkedin.png` (`?s=7`), carousel PDF LinkedIn alternativo, caption IG + post LinkedIn finale nel README. Fare gli
  screenshot ha fatto trovare 2 bug (icona rotonda che sembrava ♂, etichetta "Partenza" ruotata in navigazione).
  Mai scrivere "15.000 strade verificate": la maggior parte è classificazione automatica OSM. Stato: da pubblicare.

- **Carousel di Natale "Ogni mamma ha diritto"** (24 dic 2026): `social/2026-12-natale/`, 4 slide + caption finale nel
  README. Concetto di Nikolai: ogni mamma ha diritto di portare il figlio a scuola in sicurezza → "allora ho fatto un
  navigatore" → percorso reale (un minuto in più, zero strade rosse) → auguri. Stile approvato: identità del brand
  (travertino, EB Garamond, banda 5 colori) + luminarie nei 5 colori della mappa + disegno a pastello. Scartati: solo
  testo su beige, cartone animato, quaderno a quadretti (fuori brand), "senza morire" e letterina a Babbo Natale.
  Mai promettere "strade sicure": "più tranquille" o "zero strade rosse". Stato: pronto, da pubblicare.
- **Idea assorbita dal carosello del 12 gennaio 2027**: carousel sulla paura di andare in bici a Roma ("In bici a Roma? Ma sei matto?" →
  mappa → percorso → avvisi → "qual è la strada che ti fa più paura?"). Slide non fatte, serve una foto POV nel traffico.
  "Waze" solo nella caption, mai in copertina (marchio altrui, fa pensare a segnalazioni in tempo reale). Non riusare
  "Hai paura di andare in bici a Roma?": è già il gancio del carousel del libro

- **Banca prompt copertine reel** (novembre 2026): `social/reel-cover-prompts.md` — 10 prompt Gemini
  POV bici a Roma (stagioni/meteo/ambienti diversi, terzo superiore libero per il titolo), da ruotare
  invece di rigenerarne di nuovi ogni volta. Colonna "Last used" per non ripetere.
  v2 dopo il primo test: solo giorno (max tramonto, mai notte), molto traffico/caos/ansia, strade
  reali con traffico italiano credibile (taxi BIANCHI, non gialli), niente Appia né Fori Imperiali
  (chiusi alle auto). Se Gemini inventa la strada: allegare una foto reale come riferimento.

## Libro — Il Codice della Sopravvivenza (ottobre 2026)
Libro satirico per ciclisti urbani di Nikolai, brandizzato StreetSmart, nato dai suoi tour in
bici a Roma: 16 articoli, Vantaggi/Rischi, cartelli parodia. Amazon KDP cartaceo (tascabile
5×8, 24 pagine) + Kindle, in italiano ("Il Codice della ~~Strada~~ Sopravvivenza") e in
inglese ("Italian ~~Driving~~ Cycling Survival Guide").
- **Sorgenti, file KDP/Kindle, volantini e QR**: NON in questo repo (è pubblico e servito da
  GitHub Pages, sarebbe il libro scaricabile gratis) ma nel repo privato `Nikolai-Life-`,
  cartella `libro-codice-sopravvivenza/`. Leggere il suo README.md prima di modificare
  qualunque cosa del libro: ci sono le scelte fatte, i comandi di build e i problemi noti.
- **Qui c'è solo** `libro/` (pagina promozionale in 6 lingue, target del QR dei volantini).
- Il **QR del libro** (rosso, logo con stella tricolore) è volutamente diverso dal **QR dell'app**
  (nero, logo originale): non unificarli.

## Altre città
- **Stato**: Roma è in produzione con dati curati (PWA + API commerciale). Napoli e
  Bologna sono collegate alla PWA tramite il selettore città e sono **prevalentemente
  classificazione automatica OSM** — qualità inferiore a Roma finché non c'è un giro di
  revisione manuale più ampio. Da luglio 2026 esiste però un primo layer di segnalazioni
  reali anche per Napoli (vedi sotto), stesso meccanismo di Roma: l'obiettivo dichiarato è
  portare Napoli allo stesso livello di dati "vivi" di Roma. L'API commerciale
  (`worker/`) serve solo i tile di Roma, non ancora estesa alle altre città.
- **Build**: `python scripts/build_city.py "<NomeCitta>" <PREFISSO>` (es. `"Napoli" NAP`)
  — fetcha OSM in bulk e classifica automaticamente con le stesse regole di Roma.
  Rilanciarlo rigenera tutto da zero (nuovo fetch OSM, ID rinumerati) — se nel
  frattempo sono state riconciliate segnalazioni reali, vanno riapplicate dopo.
  Prova 3 mirror Overpass in sequenza (mail.ru, overpass-api.de, kumi.systems) —
  overpass-api.de da solo si è dimostrato inaffidabile da alcuni ambienti di
  build. **Milano fatta** (settembre 2026) con `scripts/build_milano.py`, non
  `build_city.py`: la query sull'intera area amministrativa andava in
  timeout/504 su tutti i mirror per una città di quella scala, come previsto.
  Lo script spezza il bbox del comune in una griglia 4x4 (16 query, deduplica
  per id way) invece di interrogare l'area amministrativa in un colpo solo —
  5050 strade risultanti. Riusabile per altre città grandi che vanno in
  timeout con `build_city.py`.
- **Output**: `cities/<slug>/streetsmart_<slug>.csv` + `cities/<slug>/tiles/zona-*.geojson`
  (raggruppate per griglia geografica generata dinamicamente, non per municipio
  reale — non esiste una mappatura amministrativa per città non-Roma).
- **Segnalazioni reali per città non-Roma**: `cities/<slug>/segnalazioni_<slug>.csv`
  (log grezzo) + `scripts/reconcile_segnalazioni_<slug>.py` — stesso meccanismo di
  riconciliazione di Roma, ma patcha anche i tile già generati senza rifare il fetch
  OSM completo. Nota: il form Formspree di Segnala è raggiungibile anche da città
  diverse da Roma pur con `communityFeatures: false` in `index.html` (che disabilita
  solo l'accesso dalla UI PWA) — prima segnalazione reale ricevuta così: Via Medina,
  Napoli, luglio 2026. **Milano è l'eccezione**: `communityFeatures: true` fin
  dal lancio (settembre 2026) perché una Sentinella di Milano ha chiesto di poter
  segnalare strade — i tab Segnala/Sentinelle sono accessibili dalla UI PWA per
  questa città. **Da dicembre 2026 anche Napoli e Bologna** hanno `communityFeatures: true`
  (Segnala + Sentinelle attivi) e poi anche **"Tutte le città"**: ora ogni città ha
  `communityFeatures: true`. In "Tutte le città" il campo `citta` del form è la città più vicina al pin
  (o al centro della mappa di Segnala), via `CITY_CENTERS`/`segnalaCityLabel()`; la mappa di Segnala
  si apre dove l'utente sta guardando la mappa principale. Il form Segnala invia ora un campo
  nascosto `citta` (label della città scelta: nomi come "Via Roma" esistono ovunque) e la mappa di
  Segnala si centra sulla città selezionata (prima era fissa su Roma, anche per Milano). Non esiste ancora
  `cities/milano/segnalazioni_milano.csv` né uno script di riconciliazione — si
  creano, come per Napoli, al primo lotto di segnalazioni reali da processare.
- **Aggiungere una città al selettore PWA**: dopo aver girato `build_city.py`,
  aggiungere una entry a `CITIES` in `index.html` (tilesBase, tilePrefix,
  zoneLabel, hasZoneStats: false, communityFeatures: true se si vogliono Segnala/Sentinelle) e un `<option>`
  nel `#city-select`.
- **Anteprima standalone**: `cities/<slug>/preview.html`, pagina Leaflet
  indipendente, utile per guardare i dati prima di collegarli alla PWA.
- **Vista "Tutte le città"**: entry `tutte` in `CITIES` (index.html) con
  `cities: ['roma','napoli','bologna','milano']` invece di `tilesBase`/`tilePrefix`
  diretti — `loadCity()` fetcha e unisce i tile di ogni città elencata.
  Funziona senza deduplicare perché gli ID restano univoci tra città grazie
  ai prefissi diversi (SS-ROM-/SS-NAP-/SS-BOL-/SS-MIL-). Aggiungere una nuova città
  qui significa anche aggiungerla all'array `cities` di questa entry.
- **Audit dati città automatiche**: a differenza di Roma (CSV curato a mano nel
  tempo, ha accumulato ID duplicati e classificazioni non standard, corretti
  in questa sessione), Napoli, Bologna e Milano sono generate in un solo
  passaggio automatico (`build_city.py` o `build_milano.py`) — controllate
  (ID duplicati, classificazione fuori dalle 5 classi, mismatch score/colore,
  geometria mancante, coordinate fuori zona) e risultano pulite. Ripetere lo
  stesso controllo per ogni nuova città prima di fidarsi del dataset.

## Tutta Italia (dal 24 dic 2026)
Richiesta di Nikolai: mappare tutta l'Italia da soli, a piccoli lotti, consumando pochi token.
- **Automatico, zero token**: `.github/workflows/italia.yml` (attivo solo quando è su main) ogni notte (02:23 UTC, riserva 13:41 perché GitHub a volte salta; parte anche se cambiano le regole) lancia
  `python scripts/italia.py --next 40` (dal 25 dic 2026, prima 3; di nuovo 3 a Italia finita): province nell'ordine di `scripts/italia_province.json` (110, prima le città grandi),
  commit su main e avvio di Pages. Finite tutte, gira solo il lunedì e rigenera le più vecchie. Controllo fallito = provincia non
  pubblicata e run rosso; la notte dopo viene ritentata per prima
- **Fonte**: estratti provinciali OSM Italia `osmit-estratti.wmcloud.org` (giornalieri, ODbL), non Overpass; Geofabrik è bloccato
  dalle sessioni cloud. Udine, Gorizia, Pordenone e Reggio Emilia usano il file regionale; le province sarde nuove (112-119) hanno
  comuni coi codici vecchi, quindi valgono tutti i comuni del file
- **Dati** in `italia/`: `index.json`, `comuni.json`, `<istat provincia>/<cella 0,1°>.json` (~0,8 MB gzip a provincia). Colore =
  maggioranza dei METRI per via e comune; strade senza nome incluse; strade solo con sigla (SP12) colorate per tratto; sensi unici
  già dentro; autostrade, `motorroad` e strade private escluse; `bicycle=no` visibile ma mai usata dai percorsi (`nb`).
  Bologna rifatta così: 96% delle vie uguale al dataset attuale
- **Le correzioni vincono sempre**: `italia/correzioni.csv` (id stabile `SS-<istat>-<hash>`, visibile nei dati dell'app). Le
  segnalazioni dei comuni non curati vanno lì, poi `python scripts/italia.py <Provincia>`
- **App**: `italia.js`, voce "Altro comune…" nel selettore; col GPS fuori dalle 4 città passa da sola al comune giusto. Roma,
  Napoli, Bologna e Milano restano i dataset curati, esclusi da `italia/`
- **Aperto**: (1) FATTO 25 dic: terziarie e provinciali fuori dai centri abitati senza limite indicato = rosse (`rural_flags`, approvato);
  (2) FATTO 26 dic (mappa unica); (3) civici ANNCSU solo nelle 4 città (altrove Photon); (4) percorsi
  fino a 90 km in linea d'aria. Mai dire "verificate" per questi dati: sono classificazione automatica

- **Verifica della qualità dei colori** (26 dic 2026): `scripts/campione.py` ha estratto 200 punti a caso (pesati sui metri, per colore:
  70 gialli, 50 rossi, 35 verdi, 25 neri, 20 blu; escluse le 4 città curate) → `verifica/` (streetsmartnav.com/verifica/, non linkata).
  Si giudica con Street View senza vedere il nostro colore; risposte solo nel browser, da esportare in CSV. **Non rilanciare
  `campione.py` a verifica iniziata.** Stato: da compilare. Finché non c'è il risultato, mai dichiarare una percentuale di precisione

- **Limiti noti delle regole colore** (`classify_street` in `build_city.py`; da correggere in base ai risultati della verifica, non prima):
  giallo = colore di riserva (nessun segnale di pericolo su OSM, non "rischio medio"); verde generoso (include corsie condivise con auto
  o bus e ciclabili su un solo lato); provinciali con 70-90 km/h indicati = nere, senza limite = rosse; niente traffico reale né incidenti.
  Km per colore (26 dic 2026, 629.000 km senza le 4 città): giallo 67,3%, rosso 23,1%, nero 4,3%, verde 4,1%, blu 1,3%
- **Cosa è vendibile** (26 dic 2026): la clausola share-alike ODbL riguarda anche il NOSTRO database, perché deriva da OSM (Roma compresa), non
  solo i dati di stressinbici.it. Quindi niente promesse di dati esclusivi o licenza chiusa finché un avvocato esperto di licenze dati non ha
  controllato (**da fare prima di firmare contratti**). Da proporre: servizio (API, aggiornamenti, assistenza) e report per Comuni e mobility
  manager; l'Italia come vetrina. Segnalazioni dei ciclisti: tenerle in un archivio separato può aiutare, da confermare con l'avvocato

## Concorrenza — stressinbici.it
Mappa nazionale gratuita/open-source dello stress ciclistico (LTS 1-4,
progetto LTSBikePlan di Maurizio Napolitano/TOP-IX), copre tutta Italia
incluse Roma e Napoli, derivata algoritmicamente da tag OSM (no verifica
umana). Confronto fatto su alcune arterie di Roma (via i tile pmtiles
pubblici, licenza ODbL): il loro output sottostima il rischio dove OSM non
ha il tag giusto (es. Via Aurelia Antica non raggiunge mai lo score massimo)
ed esclude dalla rete le strade con `bicycle=no` invece di segnalarle come
pericolose (es. Circonvallazione Tiburtina, 95% dei segmenti esclusi così).
Punto di forza reale di StreetSmart verso questo tipo di concorrenza: dato
verificato da segnalazioni umane (Sentinelle), non solo inferenza da tag.
Sezione dedicata già in `api.html`.
**Importante — licenza ODbL**: i loro valori LTS calcolati NON si possono
copiare dentro il CSV commerciale — l'ODbL ha clausola share-alike, quindi
un database derivato dal loro andrebbe ripubblicato con la stessa licenza
(gratis), incompatibile col modello a pagamento. Uso legittimo: la loro
mappa come segnale su dove concentrare la revisione manuale — la
classificazione finale scritta nel CSV deve restare una conclusione
indipendente (OSM verificato a mano, segnalazione Sentinelle, giudizio
diretto), mai il loro numero copiato. Attribuzione OSM/ODbL al dataset
(non solo ai tile di sfondo mappa) aggiunta in `api.html` — obbligo
preesistente per tutto il DB (in gran parte derivato da OSM), non solo
per un eventuale uso dei loro dati.

## Regole GeoJSON
- Solo LineString/MultiLineString — niente Point, niente strade senza geometria
- Niente file unico col database intero servito in una richiesta sola (era scaricabile
  con un solo URL). La PWA fetcha `tiles/index.json` (elenco slug municipio) poi i
  tile `tiles/municipio-<slug>.geojson` in parallelo. `scripts/tiles.py` genera i
  tile da `dist/streetsmart_roma.geojson` (non pubblicato, gitignored) — chiamato
  automaticamente da `build_fast.py`/`build.py` a fine build.

## Struttura File
```
index.html              — PWA principale
api.html                — Landing B2B con form lead capture
report.html             — Report sicurezza ciclistica attorno a un indirizzo (Roma), stampabile in PDF
grazie.html             — Thank-you page post-lead
404.html                — Redirect PWA
privacy.html            — Informativa privacy IT+EN (richiesta da Google Play)
android/README.md       — Guida Google Play (TWA con Bubblewrap, package com.streetsmartnav.app,
                          scheda store, Data safety); a .well-known/assetlinks.json va aggiunto lo
                          SHA-256 della firma app di Play. .nojekyll serve a pubblicare .well-known/
libro/index.html        — Pagina del libro (Codice della Sopravvivenza / Italian Cycling Survival Guide)
                          in 6 lingue (IT/EN/FR/NL/ES/RU, auto da navigator.language, ?lang=xx forza),
                          target del QR sui volantini dei tour in bici. Link Amazon: costanti ASIN_IT/ASIN_EN;
                          IT Kindle live (B0HQ4WYSWS, novembre 2026), EN ancora ricerca per titolo finché
                          non arriva il suo ASIN
manifest.json / sw.js   — PWA
civici.js / civici/      — Ricerca indirizzi con numero civico (dati ANNCSU), vedi PWA
scripts/civici.py       — Scarica e rigenera i civici
nav.js                  — Navigatore passo-passo (stile Waze), vedi PWA
tiles/index.json        — elenco slug municipio
italia.js / celle/ / panorama/ — mappa unica d'Italia (scripts/unica.py)
lang.js                  — lingua del telefono e testi FR/ES/DE
salite.js                — altitudini per i percorsi
trip.js / arrivo.html    — tappe e arrivo condiviso
tiles/municipio-*.geojson — GeoJSON per municipio, servito dalla PWA
data/master/            — CSV source of truth + cache
scripts/build_fast.py   — Build GeoJSON (batch, principale)
scripts/tiles.py        — Divide il GeoJSON in tile per municipio
scripts/build_city.py   — Build automatico OSM per altre città (vedi Altre città)
scripts/import_osm_bulk.py — Import strade da OSM
scripts/parse_segnalazioni.py — Parse segnalazioni (vie nuove)
scripts/reconcile_segnalazioni_*.py — Riconcilia segnalazioni su vie esistenti (Roma e altre città)
cities/<slug>/           — Dataset altre città (es. cities/napoli/), vedi Altre città
cities/<slug>/segnalazioni_<slug>.csv — Log segnalazioni reali per città non-Roma
worker/                 — API commerciale (Cloudflare Worker), vedi API.md
API.md                  — Doc dell'API commerciale
```
