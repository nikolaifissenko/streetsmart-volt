# Post lancio app — navigatore a voce + installazione (21 dicembre 2026)

Carousel IG 1080×1350, 5 slide (`slide-1..5.png`), da screenshot REALI della PWA (iPhone 13, simulazione
di percorso `?navsim=1`): nessuna immagine generata. Sorgente `carousel.html` (`?s=1..5`), screenshot
`shot-*.png`. Render: server locale nella root del repo + Playwright a 1080×1350, deviceScaleFactor 1.

1. Copertina: «Il navigatore per la bici. A voce.» (rotonda di Piazza dei Re di Roma, «prendi la 3ª uscita»)
2. «Più veloce o più sicuro: decidi tu.» (pannello percorso Termini → Colosseo, «Avvia navigazione»)
3. «Ti avvisa prima dei tratti pericolosi.» (banner svolta + avviso Piazza dei Cinquecento)
4. «Strada cambiata? Diccelo.» (bottone 📣 e i 5 colori)
5. «Mettila sulla Home in 3 tocchi.» (passi iPhone/Android, streetsmartnav.com, link in bio)

Nota: la mappa del navigatore ruota con la direzione, quindi le scritte dello sfondo possono apparire
capovolte (slide 1, "Giardino Fernando Masone"): è il comportamento reale dell'app.

---

## Caption Instagram

StreetSmart adesso è un navigatore. Per la bici. A voce. 🚲🔊

Scrivi dove vuoi andare e ti guida svolta per svolta, evitando le strade pericolose di Roma:

🟢 Scegli tu: più veloce, equilibrato o più sicuro
🔊 Ti dice dove girare, anche nelle rotonde («prendi la 3ª uscita»), così gli occhi restano sulla strada
⚠️ Ti avvisa prima di ogni tratto pericoloso
📣 Strada cambiata? Tocca il megafono e di' «gialla», «pericolosa»… Ogni mese la mappa si aggiorna con le vostre segnalazioni
🔄 Sbagli strada? Ricalcola da solo

È gratis, senza registrazione e senza store: la metti sulla Home come un'app.
📱 iPhone: apri il link in Safari → Condividi → Aggiungi alla schermata Home
🤖 Android: apri il link → Installa

👉 Link in bio. Se lo apri da Instagram, tocca ··· → «Apri nel browser» prima di installarla.

Provala sul tuo tragitto di domani e dicci nei commenti: qual è la strada di Roma che eviti sempre?

#StreetSmart #Roma #RomaInBici #bici #ciclabili #navigatore #mobilitasostenibile #ciclisti #sicurezzastradale #biketocommute

## Testo alternativo (accessibilità, slide 1)

Telefono con la mappa di Roma: il navigatore StreetSmart dice «In Piazza dei Re di Roma prendi la 3ª uscita su
Via Appia Nuova» e avvisa «Tratto pericoloso: Via Appia Nuova».

## Storia (stesso giorno)

Slide 1 come storia + sticker link a https://streetsmartnav.com/ + sondaggio «Useresti un navigatore a voce in bici?
Sì / Già lo uso».

---

## LinkedIn

Due opzioni per il visual (stesso testo sotto):
- **Immagine singola** `linkedin.png` (2160×2700, 4:5; sorgente `carousel.html?s=7`): titolo, 4 punti, telefono col navigatore, link API.
- **Carousel PDF** `linkedin-carousel.pdf` (slide 1-4 + `slide-6.png` di chiusura B2B al posto di «link in bio»),
  da caricare come "Documento" (titolo: «StreetSmart: il navigatore per la bici»).

StreetSmart non è più solo una mappa del rischio ciclistico: da oggi è un navigatore per la bici, con guida vocale.

Il routing è costruito direttamente sul nostro layer di pericolosità (oltre 15.000 strade a Roma, più Milano, Napoli e Bologna). Ogni strada pesa in base alla sua classe di rischio, non solo alla lunghezza, e l'utente sceglie tra percorso più veloce, equilibrato o più sicuro.

Cosa abbiamo rilasciato:
- Navigazione passo-passo con istruzioni vocali, comprese le rotonde con il numero d'uscita
- Avvisi prima di ogni tratto classificato pericoloso
- Ricalcolo automatico se si esce dal percorso, con gli stessi limiti di tempo del pianificatore
- Sensi unici rispettati: se l'unica via è contromano, l'app chiede di portare la bici a mano
- Segnalazione a un tocco o a voce durante la corsa: il ciclista dice «gialla» o «pericolosa» e la segnalazione entra nel ciclo di aggiornamento mensile del dato

L'ultimo punto è quello che conta per chi usa il dato. Ogni corsa può diventare una verifica sul campo, e la classificazione si aggiorna ogni mese con una regola fissa: almeno due segnalazioni concordi negli ultimi tre mesi. Più persone pedalano con StreetSmart, più il dato diventa affidabile. È la differenza rispetto alle mappe derivate solo dai tag OpenStreetMap.

È tutto gratuito per i ciclisti, come web app installabile senza store.

Per operatori di micromobilità, app di navigazione e amministrazioni, lo stesso layer è disponibile via API con licenza commerciale: streetsmartnav.com/api

Se lavorate su sicurezza stradale o mobilità urbana e volete vedere il dato sulla vostra città, scrivetemi.

#mobilitàsostenibile #sicurezzastradale #micromobilità #smartcity #ciclabilità #opendata #Roma
