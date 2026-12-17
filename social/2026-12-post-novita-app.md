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

Ora StreetSmart ti porta a casa. Dalla strada più sicura. 🚲

Stanotte abbiamo aggiunto la funzione che ci chiedevate di più:

🟢 "Portami lì in sicurezza" — scrivi dove vuoi andare ("Colosseo", "Via Merulana 10", "Stazione Tiburtina") e l'app trova il percorso che evita le strade pericolose
⚖️ Tre opzioni: Più sicuro, Equilibrato, Più veloce. Scegli tu quanto allungare per stare tranquillo
🗺️ Apri il percorso su Google Maps e pedala con la navigazione che usi già
🏷️ Ogni strada ti dice se è verificata da segnalazioni reali o classificata in automatico
📍 Segnala ora funziona in tutte le città: Roma, Milano, Napoli, Bologna

Esempio vero: da Termini a Viale Europa. Il più veloce: 37 minuti. L'equilibrato: 43. Il più sicuro: 59. Bastano sei minuti in più per stare su strade più tranquille.

Gratis, nessuna registrazione. Link in bio.

Provalo sul tuo tragitto di tutti i giorni e dicci nei commenti: quanti minuti in più vale la tua tranquillità?

#StreetSmart #Roma #RomaInBici #bici #ciclabili #mobilitasostenibile #ciclisti #biketocommute #sicurezzastradale #Milano

---

## LinkedIn

StreetSmart non è più solo una mappa del rischio ciclistico: da oggi calcola percorsi.

Abbiamo rilasciato il routing sicuro A→B, costruito direttamente sul nostro layer di pericolosità (oltre 15.000 strade a Roma, più Milano, Napoli e Bologna):

- Ricerca per indirizzo o luogo, partenza da GPS o modificabile
- Tre profili di costo: più sicuro, equilibrato, più veloce. Il peso di ogni strada dipende dalla sua classe di rischio, non solo dalla lunghezza
- Export del percorso su Google Maps con punti di passaggio, per usarlo con la navigazione esistente
- Per ogni strada, la provenienza del dato: verificata da segnalazioni sul campo, aggiornata a mano o classificata in automatico da OSM

Un esempio su Roma, Termini → Viale Europa: 37 minuti sul percorso più rapido, 43 sul profilo equilibrato, 59 sul più sicuro. È esattamente il compromesso che un operatore di micromobilità o un'app di navigazione può offrire ai propri utenti.

Abbiamo anche fatto pulizia nel dataset: municipi riassegnati sui confini ufficiali, geometrie ripulite dagli omonimi fuori comune, nuove ciclabili aggiunte.

Il routing gira interamente sul nostro dato. Se lavorate su micromobilità, navigazione o pianificazione urbana e volete integrarlo, il layer è disponibile via API: nikolaifissenko.github.io/streetsmart-volt/api.html

#MicroMobilità #SmartCity #SicurezzaStradale #Mobilità #OpenData
