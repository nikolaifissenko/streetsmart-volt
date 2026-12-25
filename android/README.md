# StreetSmart su Google Play (TWA)

L'app Android è una Trusted Web Activity: un guscio che apre https://streetsmartnav.com/ a tutto
schermo. Ogni push su `main` aggiorna anche l'app, senza ripubblicare su Play (si ripubblica solo per
cambiare icona, nome o package).

Pronto (22 dic 2026): pacchetto `.aab` 1.0.0 compilato e firmato (Android 16 / API 36, consegnato a
Nikolai insieme a keystore e password, che NON stanno in questo repo), `privacy.html`, `assetlinks.json`
con l'impronta della chiave di caricamento (fa funzionare l'APK di prova), grafica in `android/store/`.

## 1. Account (lo fa Nikolai)
- play.google.com/console → account **personale**, 25 $ una tantum, verifica identità.
- **Trader UE (DSA)**: se dichiari che sei un'attività, nome, indirizzo, telefono ed email vengono
  mostrati pubblicamente sulla scheda. Decidi prima quali dati usare (es. indirizzo della partita IVA).
- Account personali nuovi: obbligatorio **test chiuso con almeno 12 tester per 14 giorni
  consecutivi** prima di poter chiedere la produzione. Tester = account Google (email) di
  Sentinelle/amici; devono installare l'app dal link di test e tenerla per 14 giorni.

## 2. Pacchetto Android (già compilato)
Configurazione in `twa-manifest.json`, compilato con Bubblewrap 1.28.1 (`@bubblewrap/core`, `TwaGenerator`) e
Gradle + SDK 36 (JDK 21). Note per rifarlo dal cloud: servire le icone da un server locale e, in
`build.gradle`, sostituire `jcenter()` col mirror
`https://maven-central.storage-download.googleapis.com/maven2/` (Maven Central risponde 429).
Il GPS passa dalla delega di posizione. **Conservare `signing.keystore` e password**: servono per ogni
aggiornamento; se persi, si chiede a Play il reset della chiave di caricamento.

## 3. Collegare dominio e app (assetlinks)
- Play Console → app → Test e rilascio → Configurazione → **Firma dell'app** → copia
  "Certificato chiave di firma dell'app" **SHA-256** (non quello della chiave di caricamento).
- Mandalo a Claude: va **aggiunto** alla lista in `.well-known/assetlinks.json` (senza togliere quello
  già presente, della chiave di caricamento), poi push su `main`.
- Se l'app mostra una barra con l'URL in alto, il fingerprint è sbagliato.

## 4. Scheda dello store
- **Nome**: StreetSmart – Bici sicura (max 30)
- **Breve (IT)**: Strade colorate per pericolosità e percorsi in bici che le evitano. (max 80)
- **Breve (EN)**: Streets coloured by cycling danger, and bike routes that avoid them.
- **Descrizione (IT)**:
  > Ogni strada ha un colore in base a quanto è pericolosa in bici: verde sicura, blu tranquilla,
  > giallo attenzione, rosso pericolosa, nero da evitare. Oltre 15.000 strade a Roma, più Napoli,
  > Bologna e Milano.
  >
  > Scrivi dove vuoi andare e scegli il percorso: più veloce, equilibrato o più sicuro. Vedi subito
  > quali tratti pericolosi incontri, poi parti con il navigatore: indicazioni a voce, mappa che ti
  > segue e avviso prima dei tratti pericolosi. Per bici, e-bike e monopattino.
  >
  > I colori partono dai dati di OpenStreetMap e vengono corretti dalle segnalazioni di chi pedala
  > davvero. Una strada è colorata male? Segnalala dall'app.
  >
  > Nessun account, nessuna pubblicità. La posizione serve al percorso e viene inviata solo se segnali
  > una strada mentre navighi; per la ricerca dei luoghi si usa una posizione approssimata.
  >
  > I colori sono indicativi: rispetta sempre la segnaletica e il Codice della strada. Il navigatore
  > funziona con lo schermo acceso.
- **Descrizione (EN)**:
  > Every street has a colour showing how dangerous it is by bike: green safe, blue quiet, yellow
  > caution, red dangerous, black avoid. Over 15,000 streets in Rome, plus Naples, Bologna and Milan.
  >
  > Type where you want to go and choose your route: fastest, balanced or safest. See the dangerous
  > stretches on the way, then start navigation: voice directions, a map that follows you and a warning
  > before dangerous stretches. For bikes, e-bikes and e-scooters.
  >
  > Colours start from OpenStreetMap data and are corrected by reports from people who actually ride.
  > Is a street the wrong colour? Report it from the app.
  >
  > No account, no ads. Your location is used for the route and is sent only if you report a street
  > while navigating; place search uses an approximate location.
  >
  > Colours are indicative: always follow road signs and traffic law. Navigation works while the
  > screen is on.
- **Categoria**: Mappe e navigazione · **Email di contatto**: obbligatoria (pubblica)
- **Privacy policy**: https://streetsmartnav.com/privacy.html
- **Grafica** (in repo): icona `icon-512.png`; feature graphic `android/store/feature-graphic.png`;
  screenshot telefono, in ordine: `android/store/1-mappa.png`, poi da `social/2026-12-lancio-app/`:
  `shot-route.png`, `shot-nav.png`, `shot-danger.png`.

## 5. Questionari (risposte)
- **Accesso all'app**: tutto accessibile senza login.
- **Annunci**: no.
- **Classificazione contenuti** (IARC): categoria "Utilità/Produttività/Comunicazione/Altro"; nessuna
  violenza/sesso/linguaggio; gli utenti **possono** inviare contenuti (segnalazioni) ma non li vedono
  altri utenti in forma di testo libero → risposta "no" a interazione tra utenti → PEGI 3 atteso.
- **Pubblico di destinazione**: 18+ (evita gli obblighi della norma "Famiglie").
- **App di notizie**: no. **App governativa**: no. **Funzionalità finanziarie / salute**: no.
- **Sicurezza dei dati** (Data safety):
  - Dati raccolti e condivisi: **sì**. Crittografati in transito: **sì** (HTTPS). Richiesta di
    cancellazione: **sì** (via contatti della privacy policy). Nessun account → nessun link di
    cancellazione account richiesto.
  - Posizione **approssimativa**: condivisa (geocoder Photon/Nominatim), funzionalità dell'app,
    non memorizzata da noi, facoltativa.
  - Posizione **precisa**: raccolta solo con le segnalazioni (punto scelto sulla mappa, oppure posizione
    GPS quando si preme il bottone 📣, anche per le segnalazioni dal vivo, visibili a tutti e a scadenza), funzionalità dell'app, facoltativa.
    Il GPS usato per percorso e navigazione resta sul dispositivo.
  - Informazioni personali → **Nome** e **Altri ID** (username Instagram): raccolti, facoltativi,
    funzionalità dell'app e comunicazioni con lo sviluppatore.
  - Contenuti generati dagli utenti → **Altro** (note delle segnalazioni): raccolti, facoltativi.
  - Attività nell'app / Analisi: **Altre azioni** (contatore percorsi anonimo) → raccolto, analisi;
    Cloudflare Web Analytics è anonimo e senza cookie, dichiararlo comunque come "Analisi".
- **Permessi**: solo posizione (delegata a Chrome dalla TWA). Niente posizione in background.

## 6. Pubblicazione
1. Test chiuso → crea traccia, carica `.aab`, aggiungi i 12+ tester, pubblica.
2. Dopo 14 giorni con 12 tester attivi → "Richiedi accesso alla produzione" (domande sul test).
3. Revisione Google: di solito 1-7 giorni.

## Aggiornamenti futuri
- Contenuti e funzioni: solo push su `main`, come sempre.
- Nuovo `.aab` solo per cambiare icona/nome/colori del guscio: ricompilare con lo **stesso keystore**
  e `version code` +1.
