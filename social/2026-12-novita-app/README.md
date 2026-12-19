# Post novità app — 17 dicembre 2026

Novità uscite nella notte 16→17 dicembre (vedi `git log` 16-17 dic): percorso sicuro A→B con
tre opzioni ed export su Google Maps, ricerca per indirizzo/luogo, interfaccia semplificata
(legenda a parole, popup con "Portami qui"), badge di verifica, Segnala/Sentinelle in tutte
le città, pulizia dati (646 righe non-Roma archiviate, municipi corretti, nuove ciclabili).

Visual consigliato: carousel di screenshot reali della PWA (come i post mappa Roma/Napoli),
non immagini generate. 4 slide: (1) bottone verde "Portami lì in sicurezza" sulla mappa,
(2) risultato con le tre opzioni, (3) popup strada con badge "Verificata da N segnalazioni",
(4) percorso aperto su Google Maps.

---

## Instagram (carousel)

Ora puoi navigare con StreetSmart. 🚲 Sempre sulla strada più sicura.

Stanotte abbiamo aggiunto la funzione che ci chiedevate di più:

🟢 "Portami lì in sicurezza" — scrivi dove vuoi andare ("Colosseo", "Via Merulana 10", "Stazione Tiburtina") e l'app trova il percorso che evita le strade pericolose
⚖️ Tre opzioni: Più sicuro, Equilibrato, Più veloce. Scegli tu quanto allungare per stare tranquillo
🗺️ Apri il percorso su Google Maps e pedala con la navigazione che usi già
🏷️ Ogni strada ti dice se è verificata da segnalazioni reali o classificata in automatico
📍 Segnala ora funziona in tutte le città: Roma, Milano, Napoli, Bologna

Esempio vero: da Termini a Viale Europa. Il più veloce: 38 minuti, ma solo il 26% su strade sicure. L'equilibrato: 43 minuti, 70% su strade sicure. Il più sicuro: 59 minuti, 88%. Cinque minuti in più per pedalare quasi sempre tranquillo.

Gratis, nessuna registrazione. Link in bio.

Provalo sul tuo tragitto di tutti i giorni e dicci nei commenti: quanti minuti in più vale la tua tranquillità?

#StreetSmart #Roma #RomaInBici #bici #ciclabili #mobilitasostenibile #ciclisti #biketocommute #sicurezzastradale #Milano

---

## LinkedIn

Ora puoi navigare con StreetSmart. Non è più solo una mappa del rischio ciclistico: da oggi calcola percorsi.

Abbiamo rilasciato il routing sicuro A→B, costruito direttamente sul nostro layer di pericolosità (oltre 15.000 strade a Roma, più Milano, Napoli e Bologna):

- Ricerca per indirizzo o luogo, partenza da GPS o modificabile
- Tre profili di costo: più sicuro, equilibrato, più veloce. Il peso di ogni strada dipende dalla sua classe di rischio, non solo dalla lunghezza
- Export del percorso su Google Maps con punti di passaggio, per usarlo con la navigazione esistente
- Per ogni strada, la provenienza del dato: verificata da segnalazioni sul campo, aggiornata a mano o classificata in automatico da OSM

Un esempio su Roma, Termini → Viale Europa: 38 minuti sul percorso più rapido (26% della distanza su strade sicure), 43 sul profilo equilibrato (70%), 59 sul più sicuro (88%). È esattamente il compromesso che un operatore di micromobilità o un'app di navigazione può offrire ai propri utenti.

Abbiamo anche fatto pulizia nel dataset: municipi riassegnati sui confini ufficiali, geometrie ripulite dagli omonimi fuori comune, nuove ciclabili aggiunte.

Il routing gira interamente sul nostro dato. Se lavorate su micromobilità, navigazione o pianificazione urbana e volete integrarlo, il layer è disponibile via API: streetsmartnav.com/api.html

#MicroMobilità #SmartCity #SicurezzaStradale #Mobilità #OpenData

---

## Prompt Gemini — carousel "Portami lì in sicurezza" (5 slide, 4:5)

Regole (lezioni dai carousel precedenti): generare TUTTE le slide nella stessa chat, allegando la
slide 1 come riferimento dalla 2 in poi; frasi ≤7 parole; solo giorno, traffico romano credibile
(taxi BIANCHI); niente loghi Google veri (Gemini li storpia e c'è il rischio di usare un marchio
altrui): Google Maps si nomina solo nel testo della fascia. Sullo schermo del telefono niente testo
leggibile: se serve la UI vera, sovrapporre dopo uno screenshot reale della PWA.

**Blocco stile (incollare in coda a ogni prompt):**
> Formato verticale 4:5 (1080×1350), foto realistica, luce naturale di mattina a Roma. Protagonista
> sempre lo stesso: ragazza sui 30 anni, giacca verde oliva, casco bianco, bici da città verde scuro
> con supporto per telefono sul manubrio. Fascia piena color travertino chiaro (simile a #EDE8DF) nel
> terzo superiore con: in alto una piccola scritta maiuscola spaziata grigio scuro "STREETSMART";
> sotto il titolo in un font serif elegante tipo EB Garamond, nero, con la parola chiave in rosso
> mattone (simile a #B8352A). In fondo all'immagine una sottile banda orizzontale divisa in 5 colori:
> verde, blu, giallo ocra, rosso, nero. Nessun altro testo nell'immagine.

1. **Hook** — titolo: "Dove vai in bici **oggi**?"
   > Ciclista ferma a un semaforo rosso in una via trafficata di Roma (stile Via Nazionale): auto,
   > un taxi bianco, motorini vicinissimi. Lei guarda il telefono sul manubrio, un po' tesa.
   > Inquadratura stretta su di lei e sulla bici, traffico sfocato attorno.

2. **Destinazione** — titolo: "Scrivi dove vuoi **andare**."
   > Primo piano del telefono sul supporto del manubrio, il pollice della ciclista tocca lo schermo.
   > Sullo schermo una mappa chiara della città con linee colorate verdi, gialle e rosse e un grande
   > bottone verde arrotondato in basso, senza testo leggibile. Sfondo: strada romana sfocata.

3. **Tre opzioni** — titolo: "Sicuro, equilibrato o **veloce**."
   > Illustrazione vista dall'alto, stile mappa minimale su fondo color travertino: tre percorsi da
   > un punto A a un punto B, uno verde lungo e sinuoso, uno azzurro intermedio, uno grigio dritto
   > che attraversa strade rosse e nere. Tre piccole icone bici sui percorsi. Nessuna scritta sulla mappa.

4. **Google Maps** — titolo: "Poi pedali con **Google Maps**."
   > La ciclista pedala su una strada tranquilla con alberi (stile lungotevere), il telefono sul
   > manubrio mostra una navigazione con linea blu e freccia di svolta, senza loghi né testo
   > leggibile. Espressione rilassata, movimento leggero dello sfondo.

5. **Arrivo + CTA** — titolo: "Arrivi **tranquilla**." · occhiello: "GRATIS · LINK IN BIO"
   > La ciclista scende dalla bici e sorride, togliendosi il casco, davanti a un edificio razionalista
   > dell'EUR in una giornata di sole. Bici appoggiata accanto. Atmosfera di sollievo.

Variante consigliata: sostituire lo schermo della slide 2 con lo screenshot reale del bottone
"🚲 Portami lì in sicurezza" e la slide 3 con lo screenshot delle tre opzioni (dato vero: Termini →
Viale Europa 59/43/38 min, 88/70/26% su strade sicure).

## Screenshot reali (17 dic 2026)

`1-bottone.png` (mappa Termini, bottone "Portami lì in sicurezza") e `2-opzioni.png` (Termini →
Viale Europa, tre opzioni). Playwright, iPhone 13 emulato, locale it-IT, GPS simulato a Termini,
service worker bloccato. Nota tecnica: `page.evaluate(() => mapInstance.setView(...))` va scritto
con corpo `{ ...; }` — restituire l'oggetto mappa fa crashare il contesto ("context destroyed").

## Prompt Gemini pronti da incollare (v2, con screenshot reali)

Ordine carousel: 1 Gemini · 2 Gemini + `1-bottone.png` sullo schermo · 3 Gemini + `2-opzioni.png`
sullo schermo · 4 Gemini · 5 Gemini. Le slide 2 e 3 hanno lo schermo verde pieno (#00FF00), da
sostituire con lo screenshot (Canva: rimuovi sfondo o metti lo screenshot sopra lo schermo).
Prompt completi in chat del 17 dic 2026, stessi testi qui sotto in forma breve:
1 "Dove vai in bici oggi?" · 2 "Scrivi dove vuoi andare." · 3 "Scegli quanto rischiare." ·
4 "Poi pedali con Google Maps." · 5 "Arrivi tranquilla." + "GRATIS · LINK IN BIO".

## Caption IG v2 — carousel tutorial (definitiva)

Ora puoi navigare con StreetSmart. 🚲

Ti diamo il percorso più sicuro per arrivare dove vuoi in bici, evitando le strade pericolose. Funziona così:

1️⃣ Tocca "Portami lì in sicurezza"
2️⃣ Scrivi dove vuoi andare: una via, un indirizzo, un luogo ("Colosseo", "Stazione Termini")
3️⃣ Scegli il percorso: più sicuro, equilibrato o più veloce
4️⃣ Si apre su Google Maps con il nostro percorso. Tu pedali.

Da Termini all'EUR: il percorso più veloce ci mette 29 minuti, ma solo il 33% è su strade sicure. Il più sicuro ci mette 45 minuti, con l'82% su strade sicure.
Un quarto d'ora in più. Molta meno ansia.

Gratis, senza registrazione. Funziona a Roma, Milano, Napoli e Bologna.
👉 streetsmartnav.com (link in bio)

Salva il post per quando ti serve e scrivi nei commenti il tragitto che fai ogni giorno: lo proviamo noi.

#StreetSmart #RomaInBici #ciclabili #mobilitasostenibile #sicurezzastradale

## Post LinkedIn v2 — "Il Waze delle bici" (19 dic 2026)

Immagine: `linkedin.png` (1200×1500, sorgente `linkedin.html`, screenshot `4-percorso-sicuro.png`:
Termini → Viale Europa, Più sicuro selezionato). Numeri reali al 19 dic 2026: più veloce 29 min,
equilibrato 30, più sicuro 45 min con l'82% su strade sicure (cambiati dopo i tetti di tempo e il
default "Più veloce": caption IG v2 riallineata il 19 dic: 29/30/45 min, 33/48/82% su strade sicure; screenshot 1-3 rifatti con la UI attuale).

Sto costruendo il Waze delle bici. La prima versione è online.

Chi va in bici a Roma lo sa: i navigatori ti portano per la via più corta, anche se è uno stradone a quattro corsie. Nessuno ti dice quale strada è pericolosa e quale no.

StreetSmart nasce da qui. Ogni strada della città ha un colore, dal verde (pista ciclabile) al nero (scorrimento veloce, da evitare). Oltre 15.000 strade solo a Roma, con classificazioni verificate e corrette da chi le pedala ogni giorno.

Da questa settimana StreetSmart ti porta anche a destinazione:
1. Scrivi dove vuoi andare
2. Scegli tra il percorso più veloce, equilibrato o più sicuro
3. Il percorso si apre su Google Maps e pedali

Un esempio reale: dalla stazione Termini all'EUR, il percorso più sicuro richiede 45 minuti invece di 29, ma l'82% del tragitto è su strade sicure. È una scelta che oggi nessun navigatore ti fa fare.

Funziona per bici, e-bike e monopattino, a Roma, Milano, Napoli e Bologna. È gratuito e non serve registrarsi: streetsmartnav.com

Come Waze, cresce con chi lo usa: ogni segnalazione migliora la mappa per tutti.

È una prima versione e cerco feedback: se pedali in città, provala sul tuo tragitto e dimmi cosa cambieresti. Se lavori nella micromobilità, nella mobilità urbana o in una pubblica amministrazione, scrivimi: il dato è disponibile anche come API.

#MobilitàSostenibile #Bici #Roma #SmartCity #Startup
