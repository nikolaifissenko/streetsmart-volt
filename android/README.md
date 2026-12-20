# StreetSmart su Google Play (TWA)

L'app Android è una Trusted Web Activity: un guscio che apre https://streetsmartnav.com/ a tutto
schermo. Ogni push su `main` aggiorna anche l'app, senza ripubblicare su Play (si ripubblica solo per
cambiare icona, nome o package).

Già pronto nel repo (20 dic 2026): `privacy.html` (IT+EN, linkata da mappa e api.html),
`manifest.json` con `id`/`scope`/`categories`, `.nojekyll` (sennò GitHub Pages non pubblica
`.well-known/`), `.well-known/assetlinks.json` con il fingerprint DA COMPILARE.

## 1. Account (lo fa Nikolai)
- play.google.com/console → account **personale**, 25 $ una tantum, verifica identità.
- **Trader UE (DSA)**: se dichiari che sei un'attività, nome, indirizzo, telefono ed email vengono
  mostrati pubblicamente sulla scheda. Decidi prima quali dati usare (es. indirizzo della partita IVA).
- Account personali nuovi: obbligatorio **test chiuso con almeno 12 tester per 14 giorni
  consecutivi** prima di poter chiedere la produzione. Tester = account Google (email) di
  Sentinelle/amici; devono installare l'app dal link di test e tenerla per 14 giorni.

## 2. Pacchetto Android (PWABuilder, 5 minuti, dal browser)
1. pwabuilder.com → inserisci `https://streetsmartnav.com` → Package for stores → Android.
2. Opzioni (importante che coincidano con `assetlinks.json`):
   - Package ID: `com.streetsmartnav.app`
   - App name: `StreetSmart – Bici sicura` · Short name: `StreetSmart`
   - Host: `streetsmartnav.com` · Start URL: `/`
   - Version code 1, version name 1.0.0
   - Status bar / nav bar color: `#F7F2EA` · Splash: `#EDE8DF`
   - Display: standalone · Notifications: off · Location delegation: **on** (il GPS passa a Chrome)
   - Signing key: **Create new**
3. Scarica lo zip: dentro ci sono `.aab` (da caricare), `signing.keystore` + `signing-key-info.txt`.
   **Salva keystore e password in un posto sicuro (non in questo repo, è pubblico).** Se li perdi,
   si recupera con un reset della chiave di caricamento da Play, ma è lento.

## 3. Collegare dominio e app (assetlinks)
- Play Console → app → Test e rilascio → Configurazione → **Firma dell'app** → copia
  "Certificato chiave di firma dell'app" **SHA-256** (non quello della chiave di caricamento).
- Mandalo a Claude (o sostituisci `REPLACE_WITH_PLAY_APP_SIGNING_SHA256` in
  `.well-known/assetlinks.json`), push su `main`, verifica che
  https://streetsmartnav.com/.well-known/assetlinks.json risponda.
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
  > Premi "Portami lì in sicurezza": scegli tra il percorso più veloce, equilibrato o più sicuro,
  > vedi quanti tratti pericolosi incontri e aprilo in Google Maps. Bici, e-bike o monopattino.
  >
  > I colori sono verificati dalle Sentinelle, ciclisti che segnalano le strade dal vivo. Vedi una
  > strada colorata male? Segnalala dall'app.
  >
  > Nessun account, nessuna pubblicità. La posizione resta sul telefono.
- **Descrizione (EN)**: stessa struttura, traduci il testo sopra (l'app è già in inglese se il
  telefono è in inglese).
- **Categoria**: Mappe e navigazione · **Email di contatto**: obbligatoria (pubblica)
- **Privacy policy**: https://streetsmartnav.com/privacy.html
- **Grafica**: icona 512×512 (`icon-512.png`), feature graphic 1024×500, almeno 2 screenshot
  telefono (mappa colorata, percorso con opzioni). Claude può generarli con Playwright.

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
  - Posizione **precisa**: raccolta solo nelle segnalazioni (punto scelto sulla mappa), funzionalità
    dell'app, facoltativa. (Il GPS per il percorso resta sul dispositivo: non va dichiarato.)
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
- Nuovo `.aab` solo per cambiare icona/nome/colori del guscio: PWABuilder con lo **stesso keystore**
  e `version code` +1.
