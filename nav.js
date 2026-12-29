/* StreetSmart — navigatore in-app passo-passo (stile Waze, per bici/e-bike/monopattino).
   Usa il percorso già calcolato da index.html (routeOpts[routeCurMode], dijkstra, routeGraph, routeEnd…).
   Segue il GPS, mappa orientata nella direzione di marcia, istruzioni di svolta, voce (speechSynthesis),
   avvisi sui tratti pericolosi, ricalcolo se fuori percorso, schermo sempre acceso (Wake Lock), arrivo.
   Limiti: niente navigazione a schermo bloccato o con un'altra app in primo piano (serve app nativa). */

Object.assign(I18N.it, {
  'nav.start': 'Avvia navigazione', 'nav.exit': 'Esci', 'nav.overview': 'Panoramica', 'nav.resume': 'Riprendi',
  'nav.mute': 'Voce', 'nav.vAll': 'Tutte le indicazioni', 'nav.vAllSub': 'Svolte, pericoli e segnalazioni', 'nav.vAlerts': 'Solo avvisi', 'nav.vAlertsSub': 'Pericoli, segnalazioni, ricalcolo e arrivo. Niente svolte', 'nav.vOff': 'Voce spenta', 'nav.vOffSub': 'Solo schermo e vibrazione, se il telefono la supporta', 'nav.eta': 'arrivo', 'nav.min': 'min', 'nav.km': 'km',
  'nav.safetyTitle': 'Prima di partire', 'nav.safetyText': 'Metti il telefono sul manubrio e non toccarlo mentre pedali: la voce ti dice dove girare. Le istruzioni sono un aiuto: segui sempre i cartelli e la strada.', 'nav.safetyOk': 'Ho capito, partiamo',
  'nav.noGps': 'Per navigare serve la posizione GPS: attivala nelle impostazioni del browser.', 'nav.waitGps': 'Cerco il GPS…',
  'nav.turn.right': 'Svolta a destra', 'nav.turn.left': 'Svolta a sinistra', 'nav.turn.slightRight': 'Tieni la destra', 'nav.turn.slightLeft': 'Tieni la sinistra',
  'nav.turn.sharpRight': 'Svolta stretta a destra', 'nav.turn.sharpLeft': 'Svolta stretta a sinistra', 'nav.turn.straight': 'Prosegui dritto', 'nav.turn.uturn': 'Fai inversione',
  'nav.onto': '{a} su {n}', 'nav.follow': 'Segui {n}', 'nav.arrive': 'Arrivo', 'nav.arrived': 'Sei arrivato!', 'nav.arrivedSub': 'Buona giornata, e grazie per pedalare sicuro.',
  'nav.in': 'Tra {d}, {i}', 'nav.then': 'Poi', 'nav.reroute': 'Ricalcolo il percorso', 'nav.rerouteFail': 'Nessun percorso da qui: torna su una strada vicina',
  'nav.started': 'Navigazione avviata. {i}', 'nav.dangerAhead': 'Attenzione: tra {d}, tratto pericoloso su {n}', 'nav.dangerNow': 'Tratto pericoloso: {n}', 'nav.dangerChip': 'Pericoloso tra {d}',
  'nav.m': '{n} metri', 'nav.kmv': '{n} chilometri', 'nav.close': 'Chiudi', 'nav.lockNote': 'Telefono in tasca o in borsa? Tocca 🔒: lo schermo diventa nero ma la voce continua. Non premere il tasto laterale: a telefono bloccato la navigazione si ferma.',
  'nav.pocket': 'Modalità tasca', 'nav.pocketSub': 'La voce ti guida anche con la musica. Non premere il tasto laterale.', 'nav.pocketHold': 'Tieni premuto per tornare alla mappa', 'nav.pocketOn': 'Modalità tasca attiva', 'nav.pocketNoWake': '⚠️ Questo telefono può spegnere lo schermo da solo: allunga il blocco automatico nelle impostazioni.', 'nav.pocketMuted': 'La voce era spenta: l\'ho riaccesa',
  'nav.walk': 'Qui scendi e porta la bici a mano', 'nav.rep': 'Segnala', 'nav.repQ': 'Com\'è {n}?', 'nav.repNow': 'Ora sulla mappa: {c}',
  'nav.repListen': '🎤 Dimmi il colore… oppure tocca', 'nav.repTap': 'Tocca un colore', 'nav.repMic': '🎤 A voce (ferma la musica)', 'nav.repNoHear': 'Non ho capito: tocca un colore', 'nav.repThanks': 'Grazie! {n}: {c}. La verificheremo.',
  'nav.repQueued': 'Salvata: la invio appena c\'è campo', 'nav.repSay': 'Grazie, segnalata', 'nav.repNoStreet': 'Nessuna strada qui da segnalare', 'nav.rb': 'Alla rotonda', 'nav.rbAt': 'In {p}', 'nav.rbExit': '{at} prendi la {x} uscita', 'nav.rbExitOnto': '{at} prendi la {x} uscita su {n}', 'nav.exitSure': 'Esci?', 'nav.cancel': 'Annulla', 'nav.gpsWeak': 'GPS debole',
});
Object.assign(I18N.en, {
  'nav.start': 'Start navigation', 'nav.exit': 'Exit', 'nav.overview': 'Overview', 'nav.resume': 'Resume',
  'nav.mute': 'Voice', 'nav.vAll': 'All directions', 'nav.vAllSub': 'Turns, dangers and reports', 'nav.vAlerts': 'Alerts only', 'nav.vAlertsSub': 'Dangers, reports, rerouting and arrival. No turns', 'nav.vOff': 'Voice off', 'nav.vOffSub': 'Screen only, plus vibration if your phone supports it', 'nav.eta': 'arrival', 'nav.min': 'min', 'nav.km': 'km',
  'nav.safetyTitle': 'Before you go', 'nav.safetyText': 'Mount the phone on the handlebar and don\'t touch it while riding: the voice tells you where to turn. Directions are an aid: always follow road signs and traffic.', 'nav.safetyOk': 'Got it, let\'s go',
  'nav.noGps': 'Navigation needs your GPS position: enable it in your browser settings.', 'nav.waitGps': 'Looking for GPS…',
  'nav.turn.right': 'Turn right', 'nav.turn.left': 'Turn left', 'nav.turn.slightRight': 'Keep right', 'nav.turn.slightLeft': 'Keep left',
  'nav.turn.sharpRight': 'Sharp right', 'nav.turn.sharpLeft': 'Sharp left', 'nav.turn.straight': 'Continue straight', 'nav.turn.uturn': 'Make a U-turn',
  'nav.onto': '{a} onto {n}', 'nav.follow': 'Follow {n}', 'nav.arrive': 'Arrival', 'nav.arrived': 'You have arrived!', 'nav.arrivedSub': 'Have a good day, and thanks for riding safe.',
  'nav.in': 'In {d}, {i}', 'nav.then': 'Then', 'nav.reroute': 'Recalculating', 'nav.rerouteFail': 'No route from here: get back to a nearby street',
  'nav.started': 'Navigation started. {i}', 'nav.dangerAhead': 'Caution: in {d}, dangerous stretch on {n}', 'nav.dangerNow': 'Dangerous stretch: {n}', 'nav.dangerChip': 'Dangerous in {d}',
  'nav.m': '{n} meters', 'nav.kmv': '{n} kilometers', 'nav.close': 'Close', 'nav.lockNote': 'Phone in your pocket or bag? Tap 🔒: the screen goes black but the voice keeps going. Do not press the side button: when the phone is locked, navigation stops.',
  'nav.pocket': 'Pocket mode', 'nav.pocketSub': 'The voice guides you, even with music on. Do not press the side button.', 'nav.pocketHold': 'Press and hold to return to the map', 'nav.pocketOn': 'Pocket mode on', 'nav.pocketNoWake': '⚠️ This phone may turn its screen off by itself: set a longer auto-lock in Settings.', 'nav.pocketMuted': 'Voice was off: I turned it back on',
  'nav.walk': 'Get off and walk the bike here', 'nav.rep': 'Report', 'nav.repQ': 'How is {n}?', 'nav.repNow': 'Now on the map: {c}',
  'nav.repListen': '🎤 Say the color… or tap', 'nav.repTap': 'Tap a color', 'nav.repMic': '🎤 By voice (stops music)', 'nav.repNoHear': 'Didn\'t catch that: tap a color', 'nav.repThanks': 'Thanks! {n}: {c}. We\'ll check it.',
  'nav.repQueued': 'Saved: it will be sent when you have signal', 'nav.repSay': 'Thanks, reported', 'nav.repNoStreet': 'No street here to report', 'nav.rb': 'At the roundabout', 'nav.rbAt': 'At {p}', 'nav.rbExit': '{at}, take the {x} exit', 'nav.rbExitOnto': '{at}, take the {x} exit onto {n}', 'nav.exitSure': 'Exit?', 'nav.cancel': 'Cancel', 'nav.gpsWeak': 'Weak GPS',
});

const NAV = {
  on: false, r: null, D: null, man: [], dangers: [], idx: 0, along: 0, pos: null, acc: 999, heading: 0, rot: 0,
  follow: true, watch: null, wake: null, voiceMode: localStorage.getItem('ssNavVoice') || (localStorage.getItem('ssNavMute') === '1' ? 'off' : 'all'), // all | alerts | off
  said: {}, offCount: 0,
  lastReroute: 0, marker: null, layer: null, overviewTimer: null, saved: null, sim: null, gotFix: false,
};

/* ── geometria ── */
const navR = Math.PI / 180;
function navBearing(a, b) { // a,b = [lat,lng] → gradi da nord, in senso orario
  const y = Math.sin((b[1] - a[1]) * navR) * Math.cos(b[0] * navR);
  const x = Math.cos(a[0] * navR) * Math.sin(b[0] * navR) - Math.sin(a[0] * navR) * Math.cos(b[0] * navR) * Math.cos((b[1] - a[1]) * navR);
  return (Math.atan2(y, x) / navR + 360) % 360;
}
const navDist = (a, b) => haversine([a[1], a[0]], [b[1], b[0]]);
const navNorm = d => ((d + 540) % 360) - 180;
// punto lungo il percorso alla distanza s (metri dall'inizio)
function navPointAt(s) {
  const P = NAV.r.path, D = NAV.D;
  if (s <= 0) return P[0];
  if (s >= D[D.length - 1]) return P[P.length - 1];
  let lo = 0, hi = D.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (D[m] <= s) lo = m; else hi = m; }
  const f = (s - D[lo]) / ((D[hi] - D[lo]) || 1);
  return [P[lo][0] + (P[hi][0] - P[lo][0]) * f, P[lo][1] + (P[hi][1] - P[lo][1]) * f];
}

/* ── istruzioni di svolta: dal cambio di nome della via + angolo tra entrata e uscita ── */
function navBuild(r) {
  NAV.r = r;
  const P = r.path, n = P.length, D = new Float64Array(n);
  for (let i = 1; i < n; i++) D[i] = D[i - 1] + navDist(P[i - 1], P[i]);
  NAV.D = D;
  const nm = [];
  const clean = x => (x || '').replace(/\s*\(.*\)\s*$/, '').trim(); // "Via X (tratto …)" → "Via X"
  for (let k = 0; k < r.names.length; k++) nm[k] = clean(r.names[k]);
  // tratti senza nome (rampe, bretelle): si annuncia la via a cui portano, non quella appena lasciata
  for (let k = r.names.length - 1, nx = ''; k >= 0; k--) { if (nm[k]) nx = nm[k]; else nm[k] = nx; }
  for (let k = 1; k < nm.length; k++) nm[k] = nm[k] || nm[k - 1];
  // rotonde e piazze circolari attraversate: "prendi la N-esima uscita", al posto delle svolte lungo l'anello
  const rb = navRoundabouts(r, D, nm);
  const inRb = at => rb.some(x => at >= x.from - 25 && at <= x.to + 25);
  const raw = [];
  for (let k = 1; k < n - 1; k++) {
    if (inRb(D[k])) continue;
    const inB = navBearing(navPointAt(Math.max(0, D[k] - 20)), P[k]);
    const outB = navBearing(P[k], navPointAt(Math.min(D[n - 1], D[k] + 20)));
    if (navDist(P[k], navPointAt(Math.max(0, D[k] - 20))) < 2 || navDist(P[k], navPointAt(D[k] + 20)) < 2) continue;
    const delta = navNorm(outB - inB), changed = nm[k] !== nm[k - 1];
    if (changed || Math.abs(delta) > 70) raw.push({ at: D[k], delta, name: nm[k] || '', k, from: D[k] });
  }
  // una curva viene vista da più nodi consecutivi (le finestre di ±20 m si sovrappongono): prima gli angoli venivano
  // SOMMATI e una svolta a sinistra di 95° diventava un'"inversione" di 177°. Ora si raggruppano i nodi vicini
  // (<40 m, o attraverso una piazza/largo <150 m) e si misura il cambio di direzione NETTO del gruppo:
  // direzione 20 m prima del primo nodo → direzione 20 m dopo l'ultimo
  const man = [];
  for (const m of raw) {
    const p = man[man.length - 1];
    const viaPiazza = p && /^(piazza|piazzale|largo|piazzetta|rotonda)\b/i.test(p.name) && m.at - p.at < 150;
    if (p && (m.at - p.at < 40 || viaPiazza)) { p.name = m.name; p.at = m.at; p.k = m.k; continue; }
    man.push({ ...m });
  }
  man.forEach(m => {
    const inB = navBearing(navPointAt(Math.max(0, m.from - 20)), navPointAt(m.from));
    const outB = navBearing(navPointAt(m.at), navPointAt(Math.min(D[n - 1], m.at + 20)));
    m.delta = navNorm(outB - inB);
  });
  rb.forEach(x => man.push({ at: x.from, type: 'roundabout', exit: x.exit, name: x.name, ring: x.ring, delta: 0 }));
  man.sort((a, b) => a.at - b.at);
  man.forEach(m => { if (m.type !== 'roundabout') m.type = navType(m.delta); });
  // niente "prosegui dritto" (attraversare una piazza, una via che cambia nome) né "tieni la destra/sinistra"
  // restando sulla stessa via: Waze parla solo quando c'è davvero da fare qualcosa
  NAV.man = []; let cur = nm[0] || '';
  for (const m of man) {
    if (m.type === 'straight' || (m.type.startsWith('slight') && m.name === cur)) continue;
    NAV.man.push(m); cur = m.name;
  }
  NAV.man.push({ at: D[n - 1], type: 'arrive', name: '' });
  NAV.firstName = nm[0] || ''; NAV.nm = nm;
  // tratti pericolosi (rosso/nero) contigui, per gli avvisi
  NAV.dangers = [];
  for (let k = 0; k < r.cls.length;) {
    if (r.cls[k] !== 'rosso' && r.cls[k] !== 'nero') { k++; continue; }
    let j = k; while (j < r.cls.length && (r.cls[j] === 'rosso' || r.cls[j] === 'nero')) j++;
    const len = D[Math.min(j, n - 1)] - D[k];
    if (len >= 40) NAV.dangers.push({ from: D[k], to: D[Math.min(j, n - 1)], name: navMainName(D[k], Math.min(D[k] + 200, D[Math.min(j, n - 1)])) || nm[k] || '' });
    k = j;
  }
  NAV.idx = 0; NAV.along = 0; NAV.said = {};
  NAV.E = [0]; for (let k = 0; k < n; k++) NAV.E.push(NAV.E[k] + (r.climbs[k] || 0) * SALITE.K() + (r.waits[k] || 0));
  viaNavBuild(); // tappe (trip.js)
}
// Anelli chiusi e circolari nei dati (perimetro 60-700 m, circolarità 4πA/P², soglie sotto): rotonde e piazze
// che si girano attorno. Calcolati una volta per città; le parti di una stessa via vengono unite prima del controllo
function navRingIndex() {
  if (NAV.ringsFor === ITALIA.net.v) return NAV.ringKey;
  const key = c => c[0].toFixed(6) + ',' + c[1].toFixed(6), ringKey = new Map(); NAV.ringName = [];
  ITALIA.net.features.forEach(f => {
    const g = f.geometry; if (!g) return;
    let parts = (g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : []).map(l => l.slice());
    // unisce le parti che si toccano agli estremi (una rotonda su OSM è spesso divisa in più way)
    for (let changed = true; changed;) { changed = false;
      for (let i = 0; i < parts.length && !changed; i++) for (let j = 0; j < parts.length && !changed; j++) {
        if (i === j) continue; const a = parts[i], b = parts[j];
        if (key(a[a.length - 1]) === key(b[0]) && key(a[0]) !== key(a[a.length - 1])) { parts[i] = a.concat(b.slice(1)); parts.splice(j, 1); changed = true; }
      } }
    parts.forEach(l => {
      if (l.length < 5 || key(l[0]) !== key(l[l.length - 1])) return;
      let P = 0, A = 0;
      for (let i = 1; i < l.length; i++) { P += haversine(l[i - 1], l[i]); A += l[i - 1][0] * l[i][1] - l[i][0] * l[i - 1][1]; }
      A = Math.abs(A / 2) * 111320 * 111320 * Math.cos(l[0][1] * navR);
      const circ = 4 * Math.PI * A / (P * P);
      // rotonda = molto circolare (≥0,85) di qualunque misura, oppure abbastanza circolare (≥0,62) e grande (≥180 m):
      // le piazze rettangolari del centro (Firenze 0,73, Campo Marzio 0,71, San Marcello 0,80) sono tutte < 120 m,
      // mentre rotonde vere ma irregolari (Bologna 0,64, Navigatori 0,72, Ungheria 0,74) sono grandi
      if (P < 60 || P > 700 || !(circ >= 0.85 || (circ >= 0.62 && P >= 180))) return;
      const id = NAV.ringName.length; NAV.ringName.push((f.properties.nome || '').replace(/\s*\(.*\)\s*$/, '').trim());
      l.forEach(c => { const k = key(c); if (!ringKey.has(k)) ringKey.set(k, id); });
    });
  });
  NAV.ringsFor = ITALIA.net.v; NAV.ringKey = ringKey;
  return ringKey;
}
function navRoundabouts(r, D, nm) {
  const ringKey = navRingIndex(), G = routeGraph, P = r.path, out = [];
  if (!ringKey.size || !G) return out;
  if (!G.keyIdx) { G.keyIdx = new Map(); G.coords.forEach((c, i) => G.keyIdx.set(c[0].toFixed(6) + ',' + c[1].toFixed(6), i)); }
  const pk = p => p[1].toFixed(6) + ',' + p[0].toFixed(6); // path = [lat,lng], chiavi = lng,lat come nel grafo
  const ringOf = k => { const a = ringKey.get(pk(P[k])), b = ringKey.get(pk(P[k + 1])); return a !== undefined && a === b ? a : -1; };
  for (let k = 0; k < P.length - 1;) {
    const id = ringOf(k); if (id < 0) { k++; continue; }
    let j = k; while (j < P.length - 1 && ringOf(j) === id) j++;
    // j = primo segmento fuori dall'anello; nodo d'uscita = P[j]. Serve un tratto vero sull'anello e un'uscita prima dell'arrivo
    if (D[j] - D[k] >= 15 && j < P.length - 1) {
      // uscite contate: nodi dell'anello dopo l'ingresso (uscita presa inclusa) con almeno una strada percorribile
      // che si allontana dall'anello (le entrate a senso unico non contano)
      // Non contano: i pezzi della piazza stessa (stesso nome dell'anello) e la stessa via che si stacca in due punti
      // vicini (Largo Vercelli a Re di Roma): chi pedala vede UNA uscita. L'uscita presa conta sempre
      let exit = 0, prev = '';
      const ringNm = NAV.ringName[id];
      for (let q = k + 1; q <= j; q++) {
        const u = G.keyIdx.get(pk(P[q])); if (u === undefined) continue;
        const names = [...new Set(G.adj[u].filter(e => !e[5] && ringKey.get(G.coords[e[0]][0].toFixed(6) + ',' + G.coords[e[0]][1].toFixed(6)) !== id)
          .map(e => String(e[4] || '').replace(/\s*\(.*\)\s*$/, '').trim()).filter(n => q === j || n !== ringNm))].sort().join('|');
        if (q === j) { exit++; break; }
        if (names && names !== prev) exit++;
        prev = names;
      }
      out.push({ from: D[k], to: D[j], exit: Math.max(1, exit), name: nm[j] || '', ring: NAV.ringName[id] });
    }
    k = j;
  }
  return out;
}
function navType(d) {
  const a = Math.abs(d), s = d > 0 ? 'Right' : 'Left';
  if (a < 25) return 'straight';
  if (a < 60) return 'slight' + s;
  if (a < 135) return s.toLowerCase();
  if (a < 170) return 'sharp' + s;
  return 'uturn';
}
const NAV_ARROW = { straight: 0, slightRight: 45, slightLeft: -45, right: 90, left: -90, sharpRight: 135, sharpLeft: -135 };
function navIcon(type) {
  if (type === 'arrive' || type === 'stop') return '<svg viewBox="0 0 24 24" width="44" height="44"><path d="M6 3v18M6 4h11l-2.5 3.5L17 11H6" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
  if (type === 'roundabout') return '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-7A5 5 0 1 0 7 10H2.5"/><path d="M5.5 7L2.5 10l3 3"/></svg>';
  if (type === 'uturn') return '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21V9a5 5 0 0 1 10 0v4"/><path d="M14 10l4 4 4-4"/></svg>';
  const r = NAV_ARROW[type] || 0;
  return `<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(${r} 12 12)"><path d="M12 21V4"/><path d="M6 10l6-6 6 6"/></g></svg>`;
}
function navInstr(m) {
  if (m.type === 'arrive') return t('nav.arrive');
  if (m.type === 'stop') return t('stop.nav', { n: m.name });
  if (m.type === 'roundabout') {
    const ord = ORDINAL(m.exit);
    const at = m.ring && !/rotatoria|rotonda/i.test(m.ring) ? t('nav.rbAt', { p: m.ring }) : t('nav.rb');
    return t(m.name && m.name !== m.ring ? 'nav.rbExitOnto' : 'nav.rbExit', { at, x: ord, n: m.name });
  }
  const a = t('nav.turn.' + m.type);
  return m.name ? t('nav.onto', { a, n: m.name }) : a;
}
function navFmtDist(d) {
  if (d < 100) return Math.max(10, Math.round(d / 10) * 10) + ' m';
  if (d < 1000) return Math.round(d / 50) * 50 + ' m';
  return (d / 1000).toFixed(1).replace('.', LANG === 'en' ? '.' : ',') + ' km';
}
function navSayDist(d) {
  if (d < 1000) return t('nav.m', { n: d < 100 ? Math.round(d / 10) * 10 : Math.round(d / 50) * 50 });
  return t('nav.kmv', { n: (d / 1000).toFixed(1).replace('.', LANG === 'en' ? '.' : ',') });
}

/* ── voce ── */
function navVoice() {
  if (NAV.voice) return NAV.voice;
  const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
  const c = vs.filter(v => v.lang.toLowerCase().replace('_', '-').startsWith(LANG));
  // voci migliori prima (Google/Siri/"enhanced"), poi quelle locali (funzionano anche senza rete)
  NAV.voice = c.find(v => /google|enhanced|premium|siri|alice|federica|luca|samantha/i.test(v.name)) || c.find(v => v.localService) || c[0] || null;
  return NAV.voice;
}
// kind: 'turn' sostituisce un'istruzione di svolta ormai vecchia; 'danger' e le altre si mettono in coda (prima un avviso
// di pericolo detto mentre la voce parlava andava perso); 'clear' (ricalcolo, arrivo) zittisce tutto il resto
function navSay(text, force, kind) {
  if (!force && (NAV.voiceMode === 'off' || (NAV.voiceMode === 'alerts' && kind === 'turn'))) return;
  try {
    if (!window.speechSynthesis) return;
    const busy = speechSynthesis.speaking || speechSynthesis.pending;
    NAV.pend = NAV.pend || [];
    let keep = [];
    if (kind === 'clear') { speechSynthesis.cancel(); NAV.pend = []; }
    else if (kind === 'turn' && busy && NAV.sayKind === 'turn') {
      // cancel() svuota anche la coda: gli avvisi non ancora detti vengono rimessi dopo la nuova svolta
      keep = NAV.pend; NAV.pend = []; speechSynthesis.cancel();
    }
    const mk = (txt, k) => {
      const u = new SpeechSynthesisUtterance(txt), v = navVoice();
      u.lang = LANG === 'en' ? 'en-US' : LOCALE; u.rate = 1.02; if (v) u.voice = v;
      u.onstart = () => { NAV.sayKind = k || ''; NAV.pend = NAV.pend.filter(x => x !== u); };
      if (k !== 'turn') NAV.pend.push(u);
      speechSynthesis.speak(u);
    };
    mk(text, kind);
    keep.forEach(u => mk(u.text, 'danger'));
  } catch (e) { /* voce non disponibile: restano le istruzioni a schermo */ }
}
function navBuzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

/* ── interfaccia ── */
function navUI() {
  if (document.getElementById('nav-ui')) return;
  const css = document.createElement('style');
  css.textContent = `
  body.nav-mode #map { position: fixed !important; z-index: 1; touch-action: none; transition: transform .6s linear; }
  body.nav-mode #map path, body.nav-mode #map .leaflet-marker-icon { pointer-events: none !important; }
  body.nav-mode .leaflet-control-container, body.nav-mode .map-legend, body.nav-mode .btn-geolocate, body.nav-mode #route-panel, body.nav-mode #btn-route, body.nav-mode .map-loader { display: none !important; }
  body.nav-mode { overflow: hidden; }
  #nav-ui { position: fixed; inset: 0; z-index: 3000; pointer-events: none; font-family: 'Inter', sans-serif; display: none; }
  body.nav-mode #nav-ui { display: block; }
  #nav-ui > * { pointer-events: auto; }
  .nav-top { position: absolute; top: calc(env(safe-area-inset-top, 0px) + 10px); left: 10px; right: 10px; background: #1E6B45; color: #fff; border-radius: 18px; padding: 12px 14px; display: flex; gap: 12px; align-items: center; box-shadow: 0 6px 20px rgba(0,0,0,.3); }
  .nav-top.danger { background: #B3261E; }
  .nav-ic { flex: 0 0 auto; display: flex; flex-direction: column; align-items: center; min-width: 56px; }
  .nav-d { font-size: 1.05rem; font-weight: 700; margin-top: 2px; white-space: nowrap; }
  .nav-txt { font-size: 1.3rem; font-weight: 700; line-height: 1.2; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
  .nav-then { position: absolute; top: calc(env(safe-area-inset-top, 0px) + 10px); left: 22px; background: #154D31; color: #fff; border-radius: 0 0 12px 12px; padding: 6px 12px; font-size: .85rem; font-weight: 600; display: flex; gap: 6px; align-items: center; }
  .nav-then svg { width: 20px; height: 20px; }
  .nav-chip { position: absolute; left: 50%; transform: translateX(-50%); background: #B3261E; color: #fff; padding: 7px 14px; border-radius: 999px; font-weight: 700; font-size: .9rem; white-space: nowrap; box-shadow: 0 3px 10px rgba(0,0,0,.25); max-width: 92vw; overflow: hidden; text-overflow: ellipsis; }
  .nav-bot { position: absolute; left: 0; right: 0; bottom: 0; background: #fff; color: #222; border-radius: 20px 20px 0 0; padding: 12px 14px calc(env(safe-area-inset-bottom, 0px) + 12px); display: flex; align-items: center; gap: 10px; box-shadow: 0 -4px 18px rgba(0,0,0,.18); }
  .nav-eta { flex: 1; min-width: 0; }
  .nav-eta b { font-size: 1.45rem; color: #1E6B45; }
  .nav-eta b::after { content: attr(data-l); font-size: .8rem; font-weight: 600; opacity: .7; margin-left: 6px; color: #2E2820; }
  .nav-eta div { font-size: .9rem; opacity: .75; white-space: nowrap; }
  .nav-btn { border: 0; border-radius: 14px; padding: 12px 13px; font-weight: 700; font-size: .95rem; background: #EDE8DF; color: #2E2820; cursor: pointer; }
  .nav-btn.exit { background: #B3261E; color: #fff; }
  .nav-btn.off { opacity: .45; }
  /* mentre si naviga il percorso deve staccarsi: linea larga nei colori reali con contorno blu, le altre strade sottili e attenuate */
  body.nav-mode .ss-r-glow { stroke: #1A73E8; stroke-width: 26px; stroke-opacity: 1; } body.nav-mode .ss-r-case { stroke-width: 18px; }
  body.nav-mode .ss-r-line { stroke-width: 12px; } body.nav-mode .ss-r-done { stroke-width: 26px; }
  body.nav-mode .nav-corr { stroke-width: 2px; stroke-opacity: .25; }
  .nav-voices { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
  .nav-voices button { display: flex; align-items: center; gap: 14px; text-align: left; border: 2px solid transparent; border-radius: 16px; padding: 12px 14px; background: #EDE8DF; color: #2E2820; font: inherit; cursor: pointer; }
  .nav-voices button.cur { border-color: #1A73E8; } .nav-voices i { font-style: normal; font-size: 1.5rem; }
  .nav-voices b, .nav-voices small { display: block; } .nav-voices small { opacity: .75; font-size: .82rem; margin-top: 2px; }
  @media (prefers-color-scheme: dark) { .nav-voices button { background: #3A342C; color: #eee; } }
  .nav-modal { position: absolute; inset: 0; background: rgba(0,0,0,.55); display: flex; align-items: center; justify-content: center; padding: 20px; }
  .nav-card { background: #fff; color: #222; border-radius: 20px; padding: 22px; max-width: 380px; text-align: center; }
  .nav-card h3 { margin: 6px 0 10px; font-family: 'EB Garamond', serif; font-size: 1.6rem; }
  .nav-card p { margin: 0 0 16px; line-height: 1.45; }
  .nav-card button { width: 100%; padding: 14px; border: 0; border-radius: 14px; background: #27AE60; color: #fff; font-weight: 700; font-size: 1.05rem; }
  .nav-attr { position: absolute; right: 6px; font-size: 9px; opacity: .6; color: #333; background: rgba(255,255,255,.7); padding: 1px 4px; border-radius: 4px; }
  .nav-me { width: 36px; height: 36px; }
  .nav-me div { width: 36px; height: 36px; transition: transform .6s linear; }
  .route-nav-start { display: block; width: 100%; margin-top: 10px; padding: 15px; border: 0; border-radius: 14px; background: #27AE60; color: #fff; font-weight: 800; font-size: 1.15rem; cursor: pointer; box-shadow: 0 3px 10px rgba(39,174,96,.35); }
  .route-panel.min .route-nav-start { margin-top: 6px; padding: 11px; }
  .nav-txt { min-height: 2.4em; display: -webkit-box; align-items: center; }
  .nav-chip { white-space: normal; text-align: center; border-radius: 16px; line-height: 1.25; overflow: visible; left: 0; right: 0; margin: 0 auto; width: fit-content; max-width: calc(100vw - 32px); transform: none; }
  .nav-txt { -webkit-line-clamp: 3; }
  .nav-rep { position: absolute; right: 12px; width: 62px; height: 62px; border-radius: 50%; border: 0; background: #F28C28; color: #fff; font-size: 1.7rem; box-shadow: 0 4px 14px rgba(0,0,0,.3); cursor: pointer; }
  body.nav-ov .nav-rep, body.nav-ov .nav-lock { display: none; }
  .nav-lock { position: absolute; left: 12px; width: 54px; height: 54px; border-radius: 50%; border: 0; background: #2E2820; color: #fff; font-size: 1.4rem; box-shadow: 0 4px 14px rgba(0,0,0,.3); cursor: pointer; }
  body.nav-ov #nav-mute { display: none; }
  body.nav-ov #nav-ov { background: #1A73E8; color: #fff; }
  #nav-pocket { position: absolute; inset: 0; z-index: 9; background: #000; color: #8d8d8d; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 30px; text-align: center; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
  #nav-pocket > * { transition: opacity 1s; } #nav-pocket.dark > * { opacity: 0; }
  #nav-pocket b { font-size: 1.3rem; color: #cfcfcf; } #nav-pocket .bar { width: 180px; height: 6px; border-radius: 3px; background: #333; overflow: hidden; }
  #nav-pocket .bar i { display: block; height: 100%; width: 0; background: #27AE60; } #nav-pocket.hold .bar i { width: 100%; transition: width 1.2s linear; }
  .nav-sheet { position: absolute; left: 0; right: 0; bottom: 0; background: #fff; color: #222; border-radius: 22px 22px 0 0; padding: 16px 14px calc(env(safe-area-inset-bottom, 0px) + 14px); box-shadow: 0 -6px 24px rgba(0,0,0,.3); z-index: 2; }
  body.nav-mode .leaflet-tooltip { display: none; }
  .nav-sheet h4 { margin: 0 0 2px; font-size: 1.15rem; padding-right: 30px; } .nav-sheet .sub { font-size: .85rem; opacity: .7; margin-bottom: 10px; }
  .nav-sheet .hint { font-weight: 700; margin: 6px 0 10px; color: #1A73E8; }
  .rep-mic { display: inline-block; margin-left: 8px; border: 1.5px solid currentColor; border-radius: 14px; background: transparent; color: inherit; font: 600 .82rem Inter, sans-serif; padding: 7px 12px; cursor: pointer; }
  .nav-cols { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
  .nav-cols button { border: 0; border-radius: 16px; padding: 18px 2px 10px; color: #fff; font-weight: 800; font-size: .74rem; line-height: 1.1; overflow-wrap: anywhere; hyphens: auto; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; min-height: 78px; justify-content: flex-end; }
  .nav-cols button.cur { outline: 3px solid #1A73E8; outline-offset: 2px; }
  .nav-sheet .x { position: absolute; top: 10px; right: 12px; border: 0; background: transparent; font-size: 1.6rem; color: inherit; opacity: .6; }
  .nav-toast { position: absolute; left: 50%; transform: translateX(-50%); bottom: 120px; background: #2E2820; color: #fff; padding: 10px 16px; border-radius: 14px; font-weight: 600; max-width: 88vw; text-align: center; }
  @media (prefers-color-scheme: dark) { .nav-sheet { background: #23201C; color: #eee; } .nav-sheet .hint { color: #8AB4F8; } .nav-cols button.c-nero { box-shadow: inset 0 0 0 2px #777; } }
  @media (max-width: 360px) { .nav-cols button { font-size: .66rem; } }
  #nav-me { position: absolute; width: 44px; height: 44px; transform: translate(-50%, -50%); pointer-events: none !important; filter: drop-shadow(0 2px 4px rgba(0,0,0,.35)); }
  body.nav-ov #nav-me, body.nav-mode:not(.nav-ov) .leaflet-marker-pane .nav-me { display: none; }
  .nav-gps { position: absolute; right: 12px; background: #5F5A52; color: #fff; padding: 5px 10px; border-radius: 999px; font-size: .8rem; font-weight: 600; }
  .nav-btn.exit.armed { background: #7A1712; }
  #nav-safety { position: fixed; inset: 0; z-index: 3100; background: rgba(0,0,0,.55); display: flex; align-items: center; justify-content: center; padding: 20px; font-family: 'Inter', sans-serif; }
  #nav-safety .nav-cancel { background: transparent; color: inherit; opacity: .7; margin-top: 6px; font-weight: 600; }
  .route-panel.min #route-result > .route-nav-start { display: block; }
  .route-panel.min #route-result > .route-gmaps { display: none; }
  #route-result .route-gmaps { background: transparent; color: #1A73E8 !important; border: 2px solid #1A73E8; padding: 9px; font-size: .95rem; }
  @media (prefers-color-scheme: dark) {
    .nav-bot { background: #23201C; color: #eee; box-shadow: 0 -4px 18px rgba(0,0,0,.5); }
    .nav-btn { background: #3A342C; color: #eee; } .nav-btn.exit { background: #B3261E; color: #fff; }
    .nav-card { background: #23201C; color: #eee; }
    .nav-eta b { color: #4CD68A; } .nav-eta b::after { color: #eee; }
    .nav-attr { background: rgba(0,0,0,.55); color: #ddd; }
    .nav-top { background: #17573A; } .nav-then { background: #0F3F29; }
    #route-result .route-gmaps { color: #8AB4F8 !important; border-color: #8AB4F8; }
  }
  `;
  document.head.appendChild(css);
  const ui = document.createElement('div'); ui.id = 'nav-ui';
  ui.innerHTML = `
    <div class="nav-top" id="nav-top"><div class="nav-ic"><div id="nav-icon"></div><div class="nav-d" id="nav-d"></div></div><div class="nav-txt" id="nav-txt"></div></div>
    <div class="nav-then" id="nav-then" style="display:none"></div>
    <div class="nav-chip" id="nav-chip" style="display:none"></div>
    <div id="nav-me"><svg viewBox="0 0 44 44" width="44" height="44"><circle cx="22" cy="22" r="19" fill="#1A73E8" stroke="#fff" stroke-width="3.5"/><path d="M22 9l8.5 21-8.5-5-8.5 5z" fill="#fff"/></svg></div>
    <div class="nav-gps" id="nav-gps" style="display:none">&#128225; ${t('nav.gpsWeak')}</div>
    <div class="nav-attr" id="nav-attr">© OpenStreetMap · Esri</div>
    <div class="nav-bot" id="nav-bot">
      <button class="nav-btn exit" id="nav-exit" onclick="navExitTap()">${t('nav.exit')}</button>
      <div class="nav-eta"><b id="nav-eta-t" data-l="${t('nav.eta')}"></b><div id="nav-eta-s"></div></div>
      <button class="nav-btn" id="nav-mute" onclick="navVoiceOpen()" aria-label="${t('nav.mute')}"></button>
      <button class="nav-btn" id="nav-ov" onclick="navOverview()" aria-label="${t('nav.overview')}">&#128506;&#65039;</button>
    </div>
    <button class="nav-lock" id="nav-lock" onclick="navPocket(true)" aria-label="${t('nav.pocket')}">&#128274;</button>
    <button class="nav-lock" id="nav-share" onclick="tripShare()" aria-label="${t('trip.share')}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="13" r="8"/><path d="M10 8.5V13l3 2M16 3h5v5M21 3l-5 5"/></svg></button>
    <button class="nav-skip" id="nav-skip" onclick="viaSkip()"></button>
    <button class="nav-rep" id="nav-rep" onclick="navRepOpen()" aria-label="${t('nav.rep')}">&#128227;</button>
    <div class="nav-sheet" id="nav-sheet" style="display:none"></div>
    <div class="nav-toast" id="nav-toast" style="display:none"></div>
    <div class="nav-modal" id="nav-modal" style="display:none"></div>`;
  document.body.appendChild(ui);
}
// opzioni voce: tutte le indicazioni / solo avvisi (niente svolte) / spenta
const NAV_VOICES = [['all', '&#128266;', 'nav.vAll'], ['alerts', '&#9888;&#65039;', 'nav.vAlerts'], ['off', '&#128263;', 'nav.vOff']];
function navVoiceOpen() {
  navRepClose();
  const sh = document.getElementById('nav-sheet');
  sh.innerHTML = `<button class="x" onclick="navRepClose()" aria-label="${t('nav.close')}">&times;</button><h4>${t('nav.mute')}</h4>
    <div class="nav-voices">${NAV_VOICES.map(([k, ic, l]) => `<button class="${k === NAV.voiceMode ? 'cur' : ''}" aria-pressed="${k === NAV.voiceMode}" onclick="navVoicePick('${k}')"><i>${ic}</i><span><b>${t(l)}</b><small>${t(l + 'Sub')}</small></span></button>`).join('')}</div>`;
  sh.style.display = '';
  NAV.repTimer = setTimeout(navRepClose, 15000);
}
function navVoicePick(k) {
  navVoiceSet(k); navRepClose();
  if (k !== 'off') navSay(t(NAV_VOICES.find(v => v[0] === k)[2]), true); // conferma a voce: si sente subito se il volume va bene
  navToast(t(NAV_VOICES.find(v => v[0] === k)[2]));
}
function navVoiceSet(k) {
  NAV.voiceMode = k; localStorage.setItem('ssNavVoice', k);
  try { speechSynthesis.cancel(); } catch (e) {} NAV.pend = [];
  navMuteBtn();
}
function navMuteBtn() { const b = document.getElementById('nav-mute'); b.innerHTML = NAV_VOICES.find(v => v[0] === NAV.voiceMode)[1]; b.classList.toggle('off', NAV.voiceMode === 'off'); }

/* ── layout: il contenitore mappa è un quadrato centrato sul punto dell'utente sullo schermo (72% dell'area libera
   tra i pannelli), grande abbastanza da coprire lo schermo a qualunque rotazione. Così la mappa ruota attorno
   all'utente: rotazione e spostamento sono indipendenti e la freccia non salta mai fuori dal percorso in curva ── */
function navGeom() {
  const w = innerWidth, h = innerHeight;
  const barTop = document.getElementById('nav-top').getBoundingClientRect().bottom;
  const botTop = document.getElementById('nav-bot').getBoundingClientRect().top;
  const sx = w / 2, sy = barTop + (botTop - barTop) * 0.72;
  const D = Math.ceil(2 * Math.hypot(Math.max(sx, w - sx), Math.max(sy, h - sy))) + 4;
  return { w, h, sx, sy, D, left: sx - D / 2, top: sy - D / 2, barTop, barBot: h - botTop };
}
function navLayout() {
  const g = NAV.g = navGeom(), m = document.getElementById('map');
  Object.assign(m.style, { width: g.D + 'px', height: g.D + 'px', left: g.left + 'px', top: g.top + 'px' });
  const me = document.getElementById('nav-me'); me.style.left = g.sx + 'px'; me.style.top = g.sy + 'px';
  document.getElementById('nav-attr').style.bottom = g.barBot + 4 + 'px';
  document.getElementById('nav-rep').style.bottom = document.getElementById('nav-lock').style.bottom = g.barBot + 26 + 'px';
  document.getElementById('nav-share').style.bottom = g.barBot + 92 + 'px'; document.getElementById('nav-skip').style.bottom = g.barBot + 26 + 'px';
  navLayout2();
  mapInstance.invalidateSize({ pan: false });
  if (NAV.pos && NAV.follow) mapInstance.setView(NAV.pos, NAV.zoom, { animate: false });
}
function navLayout2() { // "poi", chip pericolo e badge GPS sotto il banner
  const tb = document.getElementById('nav-top').getBoundingClientRect().bottom, then = document.getElementById('nav-then');
  then.style.top = tb - 2 + 'px';
  const y = tb + (then.style.display === 'none' ? 10 : 40);
  document.getElementById('nav-chip').style.top = y + 'px';
  document.getElementById('nav-gps').style.top = y + (document.getElementById('nav-chip').style.display === 'none' ? 0 : 42) + 'px';
}

/* ── strade attorno al percorso: durante la navigazione le 15.000 strade vengono sostituite da quelle entro ~250 m
   dal percorso. Ridisegnarle tutte a ogni posizione GPS bloccava un telefono medio ~200 ms al secondo (scatti) ── */
function navCorridor(r) {
  if (NAV.corr) { mapInstance.removeLayer(NAV.corr); NAV.corr = null; }
  const P = r.path, boxes = [], By = 0.0023, Bx = 0.003;
  for (let i = 0; i < P.length - 1; i += 12) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (let j = i; j <= Math.min(P.length - 1, i + 12); j++) { a = Math.min(a, P[j][0]); b = Math.min(b, P[j][1]); c = Math.max(c, P[j][0]); d = Math.max(d, P[j][1]); }
    boxes.push([a - By, b - Bx, c + By, d + Bx]);
  }
  const feats = ITALIA.net.features.filter(f => {
    if (!f.geometry) return false;
    if (!f._bb) { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
      const walk = x => { if (typeof x[0] === 'number') { b = Math.min(b, x[0]); a = Math.min(a, x[1]); d = Math.max(d, x[0]); c = Math.max(c, x[1]); } else x.forEach(walk); };
      walk(f.geometry.coordinates); f._bb = [a, b, c, d]; }
    const q = f._bb;
    return boxes.some(k => q[0] <= k[2] && q[2] >= k[0] && q[1] <= k[3] && q[3] >= k[1]);
  });
  NAV.corr = L.geoJSON({ type: 'FeatureCollection', features: feats }, { interactive: false,
    style: f => ({ color: (COLORS[f.properties.classificazione] || COLORS.giallo).stroke, weight: 3, opacity: 1, className: 'nav-corr' }) }).addTo(mapInstance);
  NAV.corr.bringToBack();
}

/* ── avvio / uscita ── */
function navStart() {
  if (!routeOpts || !routeOpts[routeCurMode]) return;
  if (!navigator.geolocation) { alert(t('nav.noGps')); return; }
  // la prima frase va pronunciata dentro il tocco dell'utente (iOS sblocca la voce solo così)
  navAudio('transient');
  navSay(' ', true);
  if (localStorage.getItem('ssNavSafety')) return navGo();
  const md = document.createElement('div'); md.id = 'nav-safety';
  md.innerHTML = `<div class="nav-card"><div style="font-size:2.2rem">&#128690;</div><h3>${t('nav.safetyTitle')}</h3><p>${t('nav.safetyText')}</p><p style="font-size:.85rem;opacity:.7">${t('nav.lockNote')}</p><button id="nav-safety-ok">${t('nav.safetyOk')}</button><button class="nav-cancel" id="nav-safety-no">${t('nav.cancel')}</button></div>`;
  document.body.appendChild(md);
  document.getElementById('nav-safety-ok').onclick = () => { localStorage.setItem('ssNavSafety', '1'); md.remove(); navSay(' ', true); navGo(); };
  document.getElementById('nav-safety-no').onclick = () => { md.remove(); navAudio('auto'); };
}
function navGo() {
  Object.assign(NAV, { on: true, follow: true, offCount: 0, lastReroute: 0, rerouted: false, zoom: 17, panDur: 1, lastFixT: 0, hist: [], trk: [], course: null, exitArm: false, arrived: false, viaPassed: false, eta: 0, lastPos: null });
  document.body.classList.add('nav-mode'); document.body.classList.remove('nav-ov');
  document.getElementById('nav-modal').style.display = 'none';
  document.getElementById('nav-ov').innerHTML = '&#128506;&#65039;';
  NAV.saved = {};
  ['dragging', 'touchZoom', 'doubleClickZoom', 'scrollWheelZoom', 'boxZoom', 'keyboard'].forEach(h => {
    if (mapInstance[h]) { NAV.saved[h] = mapInstance[h].enabled(); mapInstance[h].disable(); }
  });
  mapInstance.closePopup();
  if (typeof userLocationMarker !== 'undefined' && userLocationMarker) mapInstance.removeLayer(userLocationMarker); // posizione vecchia, la freccia è quella vera
  // nasconde i pallini di partenza: si naviga dalla posizione reale
  if (routeLayer) routeLayer.eachLayer(l => { if (l instanceof L.CircleMarker) l.setStyle({ opacity: 0, fillOpacity: 0 }); });
  NAV.hadMain = !!(mainGeoLayer && mapInstance.hasLayer(mainGeoLayer));
  if (NAV.hadMain) mapInstance.removeLayer(mainGeoLayer);
  navBuild(routeOpts[routeCurMode]);
  navCorridor(NAV.r);
  navDone();
  navMuteBtn();
  navLayout();
  addEventListener('resize', navLayout);
  navWakeLock();
  document.addEventListener('visibilitychange', navWakeLock);
  navRepFlush(); // segnalazioni rimaste in coda da un giro senza campo
  if (NAV.voiceMode === 'all') navSay(t('nav.started', { i: navInstrNow() }), false, 'clear');
  document.getElementById('nav-txt').textContent = t('nav.waitGps');
  document.getElementById('nav-d').textContent = '';
  document.getElementById('nav-icon').innerHTML = navIcon('straight');
  // vista iniziale: inizio percorso, orientata
  const p0 = NAV.r.path[0];
  NAV.heading = navBearing(p0, navPointAt(30));
  navApply(p0, false);
  clearInterval(NAV.gpsTimer);
  NAV.gpsTimer = setInterval(navGpsCheck, 3000);
  if (/[?&]navsim=1/.test(location.search)) { navSimulate(); }
  else NAV.watch = navigator.geolocation.watchPosition(navOnPos, err => {
    if (err.code === 1) { alert(t('nav.noGps')); navStop(); }
  }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
  try { trackNav(); } catch (e) {}
}
function trackNav() { if (STATS_URL && navigator.sendBeacon) navigator.sendBeacon(STATS_URL, JSON.stringify({ ev: 'nav', city: statCity() })); }
// via da nominare tra due punti del percorso: quella con più metri (non la piazza che si sta per lasciare)
function navMainName(from, to) {
  const m = {}; let best = '';
  for (let k = 0; k < NAV.nm.length && NAV.D[k] < to; k++) {
    const len = Math.min(to, NAV.D[k + 1]) - Math.max(from, NAV.D[k]), n = NAV.nm[k];
    if (len > 0 && n) { m[n] = (m[n] || 0) + len; if (!best || m[n] > m[best]) best = n; }
  }
  return best;
}
function navInstrNow() {
  const m = NAV.man[0];
  if (NAV.firstName && m && m.at > 60) return t('nav.follow', { n: navMainName(0, m.at) || NAV.firstName });
  return m ? navInstr(m) : '';
}
// "Esci" va toccato due volte: un tocco accidentale (buca, guanto) non deve chiudere la navigazione mentre pedali
function navExitTap() {
  const b = document.getElementById('nav-exit');
  if (NAV.exitArm || !NAV.on) return navStop();
  NAV.exitArm = true; b.textContent = t('nav.exitSure'); b.classList.add('armed');
  clearTimeout(NAV.exitTimer);
  NAV.exitTimer = setTimeout(() => { NAV.exitArm = false; b.textContent = t('nav.exit'); b.classList.remove('armed'); }, 3000);
}
function navStop() {
  navPocket(false); navFree(false); navAudio('auto'); liveAskClose(); setTimeout(liveRotate, 0);
  NAV.on = false; NAV.exitArm = false; tripSend('end'); setTimeout(viaNavEnd, 0); navRepClose(); navRepFlush();
  const eb = document.getElementById('nav-exit'); eb.textContent = t('nav.exit'); eb.classList.remove('armed');
  if (NAV.watch !== null && NAV.watch !== undefined) { navigator.geolocation.clearWatch(NAV.watch); NAV.watch = null; }
  if (NAV.sim) { clearInterval(NAV.sim); NAV.sim = null; }
  clearInterval(NAV.gpsTimer); clearTimeout(NAV.overviewTimer);
  try { speechSynthesis.cancel(); } catch (e) {}
  if (NAV.wake) { NAV.wake.release().catch(() => {}); NAV.wake = null; }
  document.removeEventListener('visibilitychange', navWakeLock);
  removeEventListener('resize', navLayout);
  document.body.classList.remove('nav-mode', 'nav-ov');
  document.getElementById('nav-modal').style.display = 'none';
  document.getElementById('nav-gps').style.display = 'none';
  const m = document.getElementById('map');
  ['position', 'width', 'height', 'left', 'top', 'transform'].forEach(k => { m.style[k] = ''; });
  NAV.rot = 0; NAV.pos = null;
  if (NAV.marker) { mapInstance.removeLayer(NAV.marker); NAV.marker = null; }
  if (NAV.corr) { mapInstance.removeLayer(NAV.corr); NAV.corr = null; }
  if (NAV.done) { mapInstance.removeLayer(NAV.done); NAV.done = null; }
  ITALIA.update();
  if (routeLayer) routeLayer.eachLayer(l => l.bringToFront && l.bringToFront()); // sopra le strade appena riaggiunte
  Object.entries(NAV.saved || {}).forEach(([h, on]) => { if (on) mapInstance[h].enable(); });
  if (routeLayer) routeLayer.eachLayer(l => { if (l instanceof L.CircleMarker) {
    // dopo un ricalcolo la partenza vecchia non c'entra più: il pallino va dove è ripartito il percorso
    if (NAV.rerouted) routeLayer.removeLayer(l); else l.setStyle({ opacity: 1, fillOpacity: 1 });
  } });
  if (NAV.rerouted && routeStart !== null) routeDot(routeStart, 'gps');
  mapInstance.invalidateSize({ pan: false });
  if (routeMode && routeOpts && routeOpts[routeCurMode]) routeFit(routeOpts[routeCurMode].path, 17);
}
async function navWakeLock() {
  if (!NAV.on || document.visibilityState !== 'visible' || !('wakeLock' in navigator) || (NAV.wake && !NAV.wake.released)) return;
  try { NAV.wake = await navigator.wakeLock.request('screen'); } catch (e) { /* non supportato: pazienza */ }
}
function navGpsCheck() { // nessuna posizione da 10 s (gallerie, palazzi alti): lo diciamo invece di restare fermi in silenzio
  if (!NAV.on) return;
  const weak = !NAV.lastFixT || Date.now() - NAV.lastFixT > 10000;
  const el = document.getElementById('nav-gps');
  if ((el.style.display !== 'none') !== weak) { el.style.display = weak ? '' : 'none'; navLayout2(); }
}

/* ── posizione ── */
function navOnPos(pos) {
  if (!NAV.on) return;
  const c = pos.coords, p = [c.latitude, c.longitude], now = Date.now();
  // la mappa scorre in continuo: ogni spostamento dura quanto l'intervallo tra due posizioni GPS
  if (NAV.lastFixT) NAV.panDur = Math.max(0.3, Math.min(1.2, (now - NAV.lastFixT) / 1000));
  NAV.lastFixT = now; NAV.acc = c.accuracy || 30; NAV.lastPos = p;
  viaNavPass(p);
  if (document.getElementById('nav-gps').style.display !== 'none') navGpsCheck();
  const P = NAV.r.path, D = NAV.D;
  // proiezione sul percorso, cercando prima vicino all'ultimo punto (niente salti indietro su strade parallele)
  let best = { d: Infinity, s: 0, i: 0 };
  const scan = (from, to) => {
    // mai oltre la prossima tappa né prima dell'ultima fatta: andata e ritorno sulla stessa via non si confondono
    const cap = NAV.stops.length ? NAV.stops[0].i : P.length - 1;
    for (let i = Math.max(NAV.minIdx, from); i < Math.min(P.length - 1, to, Math.max(cap, NAV.minIdx + 1)); i++) {
      const a = P[i], b = P[i + 1], kx = Math.cos(a[0] * navR) * 111320, ky = 110540;
      const bx = (b[1] - a[1]) * kx, by = (b[0] - a[0]) * ky, px = (p[1] - a[1]) * kx, py = (p[0] - a[0]) * ky;
      const L2 = bx * bx + by * by, f = L2 ? Math.max(0, Math.min(1, (px * bx + py * by) / L2)) : 0;
      const d = Math.hypot(px - f * bx, py - f * by);
      if (d < best.d) best = { d, s: D[i] + f * (D[i + 1] - D[i]), i };
    }
  };
  scan(NAV.idx - 3, NAV.idx + 80);
  if (best.d > 40) scan(0, P.length);
  // direzione di marcia vera, dagli ultimi metri fatti (o dal GPS se la dà): serve al ricalcolo
  if (!NAV.trk.length || navDist(NAV.trk[NAV.trk.length - 1], p) > 4) NAV.trk.push(p);
  if (NAV.trk.length > 12) NAV.trk.shift();
  const from = NAV.trk.slice().reverse().find(q => navDist(q, p) >= 12);
  if (c.heading != null && !isNaN(c.heading) && (c.speed || 0) > 1.5) NAV.course = c.heading; else if (from) NAV.course = navBearing(from, p);
  const tol = Math.min(60, Math.max(25, NAV.acc * 1.2));
  if (best.d > tol && NAV.acc >= 60) return; // posizione troppo imprecisa: né avanti né ricalcolo
  if (best.d > tol) {
    NAV.offCount++;
    // fuori percorso: freccia sulla posizione reale; dopo 3 letture consecutive si ricalcola
    if (NAV.course !== null) NAV.heading = NAV.course;
    navApply(p, true);
    if (NAV.offCount >= 3 && now - NAV.lastReroute > 6000) navReroute(p);
    return;
  }
  NAV.offCount = 0;
  if (best.s + 5 >= NAV.along || best.d < 15) { NAV.along = best.s; NAV.idx = best.i; }
  const snap = navPointAt(NAV.along);
  // fermi al semaforo il GPS "balla": la direzione cambia solo se ci si è mossi davvero
  const ahead = navBearing(snap, navPointAt(NAV.along + 25));
  if (!NAV.pos || navDist(NAV.pos, snap) > 1.5 || NAV.heading === undefined) NAV.heading = ahead;
  NAV.hist.push([now, navEff(NAV.along)]);
  while (NAV.hist.length && now - NAV.hist[0][0] > 180000) NAV.hist.shift();
  navApply(snap, true);
  navDone();
  navUpdate();
}
// Punto di partenza del ricalcolo: la posizione SULLA strada, non l'incrocio più vicino (che può essere alle spalle o su una
// parallela). Un verso opposto a quello di marcia costa NAV_UTURN metri: si torna indietro solo se conviene davvero
const NAV_UTURN = 250;
const navOff = (a, b, course) => Math.abs(((navBearing([a[1], a[0]], [b[1], b[0]]) - course) % 360 + 540) % 360 - 180);
// inversione nei primi metri (anche saltando sulla carreggiata opposta): dijkstra la fa pagare una volta sola
const navOpposite = (G, u, v, course) => navOff(G.coords[u], G.coords[v], course) > 135;
function navSeeds(G, p, course) {
  if (!G.comp) routeComponents(G);
  const cx = Math.floor(p[1] / G.cell), cy = Math.floor(p[0] / G.cell), kx = Math.cos(p[0] * navR) * 111320, ky = 110540, R = Math.max(40, Math.min(80, NAV.acc * 1.5));
  let out = [], dmin = Infinity;
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) (G.grid.get((cx + dx) + ',' + (cy + dy)) || []).forEach(a => {
    if (!G.main.has(G.comp[a])) return;
    const A = G.coords[a], ax = (A[0] - p[1]) * kx, ay = (A[1] - p[0]) * ky;
    G.adj[a].forEach(([b, len, w, cls, nm, wrong, climb = 0, up = 0, steep = 0]) => {
      const B = G.coords[b], bx = (B[0] - A[0]) * kx, by = (B[1] - A[1]) * ky, l2 = bx * bx + by * by;
      const f = l2 ? Math.max(0, Math.min(1, -(ax * bx + ay * by) / l2)) : 0, d = Math.hypot(ax + f * bx, ay + f * by);
      if (d > R) return;
      dmin = Math.min(dmin, d);
      const off = course === null ? 0 : navOff(A, B, course);
      out.push({ d, j: b, len: len * (1 - f), w, cls, nm, wrong, climb: climb * (1 - f), up: up * (1 - f), steep: steep * (1 - f),
        extra: d * 3 + (off > 120 ? NAV_UTURN : off > 60 ? 40 : 0), pt: [A[1] + (B[1] - A[1]) * f, A[0] + (B[0] - A[0]) * f] });
    });
  });
  out = out.filter(q => q.d <= dmin + 15);
  return out.length ? { seeds: out, course } : null;
}
// metri equivalenti in piano fino a s (salite comprese): per l'ora di arrivo
function navEff(s) {
  const k = Math.min(NAV.idx, NAV.E.length - 2), seg = NAV.D[k + 1] - NAV.D[k];
  return s + NAV.E[k] + (seg > 0 ? Math.max(0, Math.min(1, (s - NAV.D[k]) / seg)) : 0) * (NAV.E[k + 1] - NAV.E[k]);
}
function navReroute(p, retried) {
  NAV.lastReroute = Date.now();
  const G = routeGraph, node = nearestNode(G, p[1], p[0]), s = node < 0 ? -1 : navSeeds(G, p, NAV.course) || node;
  if (s === -1 && !retried) { // uscito dalla zona caricata: si scaricano le strade attorno e si riprova
    ITALIA.prep([[p[1], p[0]], ...routeVia.map(v => G.coords[v.nid]), G.coords[routeEnd]]).then(() => { if (NAV.on) navReroute(NAV.lastPos || p, true); }, () => {}); return;
  }
  const a = (ROUTE_MODES.find(([k]) => k === routeCurMode) || ROUTE_MODES[0])[1];
  // stessi tetti di tempo del pianificatore (routeMaxLen): prima il ricalcolo "più sicuro" poteva allungare molto il giro
  let walk = false, r = s !== -1 ? routeSolve(G, s, a) : null;
  if (!r && s !== -1) { r = routeSolve(G, s, a, true); walk = !!r; }
  if (r && a > 0) {
    const fast = routeSolve(G, s, 0, walk);
    if (fast && r.eff > routeMaxLen(fast.eff)) {
      const maxLen = routeMaxLen(fast.eff); let lo = 0, hi = a, best = fast;
      for (let it = 0; it < 5; it++) {
        const mid = (lo + hi) / 2, x = routeSolve(G, s, mid, walk);
        if (x && x.eff <= maxLen) { best = x; lo = mid; } else hi = mid;
      }
      r = best;
    }
    if (fast && routeCurMode === 'safe') r = kidsRoute(r, s, routeMaxLen(fast.eff), walk);
  }
  if (!r) { navSay(t('nav.rerouteFail'), false, 'clear'); document.getElementById('nav-txt').textContent = t('nav.rerouteFail'); return; }
  navSay(t('nav.reroute'), false, 'clear'); navBuzz(60);
  routeStart = node; routeOpts[routeCurMode] = r; NAV.rerouted = true;
  showRouteOption(routeCurMode, false); // ridisegna la linea (pannello nascosto durante la navigazione)
  if (routeLayer) routeLayer.eachLayer(l => { if (l instanceof L.CircleMarker) l.setStyle({ opacity: 0, fillOpacity: 0 }); });
  navBuild(r); navCorridor(r); NAV.offCount = 0;
  // il percorso nuovo parte alle spalle: va detto, altrimenti si continua dritti e si ricalcola all'infinito
  if (NAV.course !== null && r.total > 60 && Math.abs(((navBearing(r.path[0], navPointAt(20)) - NAV.course) % 360 + 540) % 360 - 180) > 120
    && !(NAV.man[0] && NAV.man[0].at < 20)) NAV.man.unshift({ at: 15, type: 'uturn', name: '' });
  NAV.hist = [];
  if (NAV.done) { mapInstance.removeLayer(NAV.done); NAV.done = null; }
  navOnPos({ coords: { latitude: p[0], longitude: p[1], accuracy: NAV.acc } });
}
// tratto già percorso in grigio, come Waze: si vede subito quanto manca
function navDone() {
  const P = NAV.r.path, pts = P.slice(0, NAV.idx + 1).concat([navPointAt(NAV.along)]);
  if (!NAV.done) NAV.done = L.polyline(pts, { color: '#9A948A', weight: 5, opacity: 1, lineCap: 'round', interactive: false, className: 'ss-route ss-r-done' }).addTo(mapInstance);
  else NAV.done.setLatLngs(pts);
}

/* ── mappa: segue la posizione, orientata nella direzione di marcia ── */
function navApply(p, animate) {
  NAV.pos = p;
  // marcatore sulla mappa solo per la panoramica; seguendo, la freccia è fissa sullo schermo (#nav-me)
  if (!NAV.marker) {
    NAV.marker = L.marker(p, { icon: L.divIcon({ className: 'nav-me', iconSize: [36, 36], iconAnchor: [18, 18],
      html: '<div><svg viewBox="0 0 36 36" width="36" height="36"><circle cx="18" cy="18" r="16" fill="#1A73E8" stroke="#fff" stroke-width="3"/><path d="M18 7l7 17-7-4-7 4z" fill="#fff"/></svg></div>' }),
      zIndexOffset: 2000, interactive: false }).addTo(mapInstance);
  } else NAV.marker.setLatLng(p);
  const inner = NAV.marker.getElement() && NAV.marker.getElement().firstChild;
  if (inner) inner.style.transform = `rotate(${NAV.heading}deg)`;
  if (!NAV.follow || NAV.pocket) return; // in tasca non si ridisegna: meno batteria
  // rotazione cumulativa: niente giro di 360° passando da 359 a 1
  NAV.rot += navNorm(-NAV.heading - NAV.rot);
  document.getElementById('map').style.transform = `rotate(${NAV.rot}deg)`;
  mapInstance.setView(p, NAV.zoom, { animate: !!animate, duration: NAV.panDur, easeLinearity: 1 });
}
function navOverview() {
  clearTimeout(NAV.overviewTimer);
  const b = document.getElementById('nav-ov');
  if (!NAV.follow) {
    navFree(false); NAV.follow = true; document.body.classList.remove('nav-ov'); b.innerHTML = '&#128506;&#65039;';
    if (NAV.pos) navApply(NAV.pos, false);
    return;
  }
  NAV.follow = false; document.body.classList.add('nav-ov');
  b.innerHTML = '&#10148; ' + t('nav.resume');
  NAV.rot = Math.round(NAV.rot / 360) * 360; // nord in alto, girando dal lato più corto
  document.getElementById('map').style.transform = `rotate(${NAV.rot}deg)`;
  const rest = NAV.r.path.slice(NAV.idx + 1); if (NAV.pos) rest.unshift(NAV.pos);
  const g = NAV.g, x0 = -g.left, y0 = -g.top; // area visibile dentro il contenitore (più grande dello schermo)
  setTimeout(() => { if (!NAV.on || NAV.follow || NAV.free) return; mapInstance.fitBounds(L.latLngBounds(rest), { paddingTopLeft: [x0 + 30, y0 + g.barTop + 20],
    paddingBottomRight: [g.D - x0 - g.w + 30, g.D - y0 - g.h + g.barBot + 20], maxZoom: 17 }); }, 650);
  navBackSoon(12000);
}
function navBackSoon(ms) {
  clearTimeout(NAV.overviewTimer);
  NAV.overviewTimer = setTimeout(() => { if (NAV.on && !NAV.follow) navOverview(); }, ms);
}

/* ── mappa libera: trascinando o pizzicando si guarda altrove (stile Waze), nord in alto e tutte le strade colorate;
   la voce continua. "Riprendi", o 20 s senza toccare, riporta alla posizione. Il PRIMO gesto lo gestiamo noi: la mappa
   è ruotata e il trascinamento di Leaflet andrebbe nella direzione sbagliata; dai successivi ci pensa Leaflet ── */
function navFree(on) {
  if (!!NAV.free === on) return;
  NAV.free = on;
  const m = document.getElementById('map');
  ['dragging', 'touchZoom', 'scrollWheelZoom', 'doubleClickZoom'].forEach(h => { if (mapInstance[h]) mapInstance[h][on ? 'enable' : 'disable'](); });
  clearTimeout(NAV.mainTimer);
  if (on) {
    NAV.follow = false; document.body.classList.add('nav-ov');
    document.getElementById('nav-ov').innerHTML = '&#10148; ' + t('nav.resume');
    m.style.transition = 'none'; NAV.rot = Math.round(NAV.rot / 360) * 360; m.style.transform = `rotate(${NAV.rot}deg)`;
    // tutte le strade solo quando serve (ridisegnarle pesa) e mai a metà del gesto
    const show = () => {
      if (!NAV.free) return;
      if (NAV.ptr && NAV.ptr.size) { NAV.mainTimer = setTimeout(show, 200); return; }
      ITALIA.update();
    };
    NAV.mainTimer = setTimeout(show, 250);
  } else {
    m.style.transition = '';
    if (NAV.on && mainGeoLayer && mapInstance.hasLayer(mainGeoLayer)) mapInstance.removeLayer(mainGeoLayer);
  }
}
(function navGestures() {
  const m = document.getElementById('map'), P = NAV.ptr = new Map();
  let start = null, own = false, d0 = 0;
  const gap = () => { const [a, b] = [...P.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  m.addEventListener('pointerdown', e => {
    if (!NAV.on) return;
    P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 1) { start = [e.clientX, e.clientY]; own = false; }
    if (P.size === 2) d0 = gap();
    if (!NAV.follow) { if (!NAV.free) navFree(true); navBackSoon(20000); }
  }, true);
  addEventListener('pointermove', e => {
    const q = P.get(e.pointerId); if (!q || !NAV.on) return;
    if (NAV.follow && start && (P.size > 1 || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 10)) { own = true; navFree(true); }
    if (own && P.size === 1) mapInstance.panBy([q[0] - e.clientX, q[1] - e.clientY], { animate: false });
    P.set(e.pointerId, [e.clientX, e.clientY]);
    if (NAV.free) navBackSoon(20000);
  }, true);
  const up = e => {
    if (!P.has(e.pointerId)) return;
    if (own && P.size === 2 && d0) { const dz = Math.round(Math.log2(gap() / d0)); if (dz) mapInstance.setZoom(mapInstance.getZoom() + dz); d0 = 0; }
    P.delete(e.pointerId); if (!P.size) own = false;
  };
  addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
})();

/* ── modalità tasca: schermo nero e protetto dai tocchi, ma acceso. Un sito web NON può leggere il GPS né parlare a
   telefono bloccato (limite di iOS e Android): così la voce continua lo stesso, con poca batteria sugli OLED ── */
function navPocket(on) {
  const old = document.getElementById('nav-pocket');
  if (!on) { if (old) old.remove(); clearTimeout(NAV.dimTimer); if (NAV.pocket) { NAV.pocket = false; if (NAV.on && NAV.pos) navApply(NAV.pos, false); } return; }
  if (old || !NAV.on) return;
  NAV.pocket = true;
  const was = NAV.voiceMode === 'off'; if (was) navVoiceSet('all'); // senza voce la modalità tasca non serve a niente
  const d = document.createElement('div'); d.id = 'nav-pocket';
  d.innerHTML = `<b>&#128274; ${t('nav.pocket')}</b><div>${t('nav.pocketSub')}</div><div id="nav-pocket-w"></div>${was ? `<div>${t('nav.pocketMuted')}</div>` : ''}<div>${t('nav.pocketHold')}</div><div class="bar"><i></i></div>`;
  document.getElementById('nav-ui').appendChild(d);
  let hold = null;
  const dim = () => { clearTimeout(NAV.dimTimer); d.classList.remove('dark'); NAV.dimTimer = setTimeout(() => d.classList.add('dark'), 6000); };
  d.addEventListener('pointerdown', e => { e.preventDefault(); dim(); d.classList.add('hold'); clearTimeout(hold); hold = setTimeout(() => navPocket(false), 1200); });
  ['pointerup', 'pointercancel'].forEach(k => d.addEventListener(k, () => { clearTimeout(hold); d.classList.remove('hold'); }));
  d.addEventListener('contextmenu', e => e.preventDefault());
  dim(); navSay(t('nav.pocketOn'), true);
  navWakeLock().then(() => { const w = document.getElementById('nav-pocket-w'); if (w && !(NAV.wake && !NAV.wake.released)) w.textContent = t('nav.pocketNoWake'); });
}
// Safari (iOS 16.4+): 'transient' = la voce si sovrappone alla musica invece di fermarla; altrove non fa nulla
function navAudio(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) {} }

/* ── istruzioni, voce, avvisi, arrivo ── */
function navUpdate() {
  const s = NAV.along, man = NAV.man, total = NAV.D[NAV.D.length - 1];
  let i = man.findIndex(m => m.at > s + 3);
  if (i < 0) i = man.length - 1;
  const m = man[i], dist = Math.max(0, m.at - s);
  if (m.type === 'arrive' && dist < 20) return navArrive();
  // zoom: più vicino quando arriva la svolta, più largo sui rettilinei lunghi (si vede più avanti)
  NAV.zoom = dist < 250 ? 17 : dist > 600 ? 16 : NAV.zoom;
  // svolta lontana: "Segui <via attuale>" con freccia dritta, come Waze
  const curName = navMainName(s, Math.min(m.at, s + 400)) || NAV.nm[Math.min(NAV.idx, NAV.nm.length - 1)];
  const far = curName && dist > 400 && !['arrive', 'stop'].includes(m.type);
  document.getElementById('nav-icon').innerHTML = navIcon(far ? 'straight' : m.type);
  document.getElementById('nav-d').textContent = navFmtDist(dist);
  const txt = far ? t('nav.follow', { n: curName }) : navInstr(m), te = document.getElementById('nav-txt');
  if (te.textContent !== txt) { te.textContent = txt; te.style.fontSize = txt.length > 40 ? '1.02rem' : txt.length > 28 ? '1.15rem' : ''; }
  // "poi": istruzione successiva se è vicina (<150 m dopo questa)
  const nx = man[i + 1], then = document.getElementById('nav-then');
  if (nx && nx.at - m.at < 150) { then.innerHTML = `${t('nav.then')} ${navIcon(nx.type)}`; then.style.display = ''; } else then.style.display = 'none';
  // voce: annuncio lontano (~200 m, se c'è spazio) e vicino (~45 m) + vibrazione
  const key = i + ':' + Math.round(m.at);
  const vfar = routeVehicle === 'ebike' ? 280 : 200;
  if (dist <= vfar && dist > 90 && !NAV.said[key + 'f'] && m.type !== 'straight') {
    NAV.said[key + 'f'] = 1; navSay(t('nav.in', { d: navSayDist(dist), i: navInstr(m) }), false, 'turn');
  } else if (dist <= 45 && !NAV.said[key + 'n']) {
    NAV.said[key + 'n'] = NAV.said[key + 'f'] = 1;
    navSay(m.type === 'arrive' ? t('nav.in', { d: navSayDist(dist), i: t('nav.arrive') }) : navInstr(m), false, 'turn');
    if (m.type !== 'arrive') navBuzz([120, 80, 120]);
  }
  // tratti pericolosi: avviso prima (≤150 m) e durante
  const chip = document.getElementById('nav-chip'), top = document.getElementById('nav-top');
  const inD = NAV.dangers.find(d => s >= d.from && s < d.to);
  const nextD = NAV.dangers.find(d => d.from > s && d.from - s <= 150);
  top.classList.toggle('danger', !!inD);
  if (inD) { chip.textContent = '⚠️ ' + t('nav.dangerNow', { n: navMainName(s, Math.min(inD.to, s + 200)) || inD.name || '?' }); chip.style.display = ''; }
  else if (nextD) {
    chip.textContent = '⚠️ ' + t('nav.dangerChip', { d: navFmtDist(nextD.from - s) }) + (nextD.name ? ' · ' + nextD.name : '');
    chip.style.display = '';
    const dk = 'd' + Math.round(nextD.from);
    if (!NAV.said[dk]) { NAV.said[dk] = 1; navSay(t('nav.dangerAhead', { d: navSayDist(nextD.from - s), n: nextD.name || '' }), false, 'danger'); navBuzz(300); }
  } else chip.style.display = 'none';
  liveNav(s); // segnalazioni dal vivo (live.js)
  // tempo residuo: velocità nominale del mezzo, corretta dal ritmo reale degli ultimi minuti (semafori inclusi)
  const kmh = routeKmh(), nom = kmh / 3.6;
  let v = nom;
  const h = NAV.hist, dt = h.length > 1 ? (h[h.length - 1][0] - h[0][0]) / 1000 : 0;
  if (dt > 90 && h[h.length - 1][1] - h[0][1] > 150) v = Math.max(0.6 * nom, Math.min(1.4 * nom, (h[h.length - 1][1] - h[0][1]) / dt));
  const rem = Math.max(0, navEffEnd() - navEff(s)), min = Math.max(1, Math.round(rem / v / 60));
  const eta = new Date(Date.now() + min * 60000); NAV.eta = +eta; tripSend('go');
  document.getElementById('nav-eta-t').textContent = eta.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
  document.getElementById('nav-eta-s').textContent = `${min} ${t('nav.min')} · ${navFmtDist(Math.max(0, total - s))}`;
  navLayout2();
}
const navEffEnd = () => NAV.D[NAV.D.length - 1] + NAV.E[NAV.E.length - 1];
function navArrive() {
  NAV.arrived = true; tripSend('arr');
  navPocket(false); if (!NAV.follow) navOverview();
  navSay(t('nav.arrived'), false, 'clear'); navBuzz([200, 100, 200, 100, 400]);
  const md = document.getElementById('nav-modal');
  md.innerHTML = `<div class="nav-card"><div style="font-size:2.4rem">&#127937;</div><h3>${t('nav.arrived')}</h3><p>${esc(routeEndLabel || '')}</p><p style="opacity:.75">${t('nav.arrivedSub')}</p><button onclick="navStop()">${t('nav.close')}</button></div>`;
  md.style.display = '';
  NAV.on = false;
  if (NAV.watch !== null && NAV.watch !== undefined) { navigator.geolocation.clearWatch(NAV.watch); NAV.watch = null; }
  if (NAV.sim) { clearInterval(NAV.sim); NAV.sim = null; }
  clearInterval(NAV.gpsTimer);
  document.getElementById('nav-gps').style.display = 'none';
  if (NAV.wake) { NAV.wake.release().catch(() => {}); NAV.wake = null; }
}

/* ── simulazione (?navsim=1&navspeed=m/s): percorre il tragitto, per demo e test senza uscire ── */
function navSimulate() {
  let s = 0; const total = NAV.D[NAV.D.length - 1], step = (/[?&]navspeed=(\d+)/.exec(location.search) || [0, 6])[1] * 1;
  NAV.sim = setInterval(() => {
    if (!NAV.on) return;
    s = Math.min(total, s + step);
    const p = navPointAt(s);
    navOnPos({ coords: { latitude: p[0], longitude: p[1], accuracy: 8, speed: step, heading: null } });
  }, 1000);
}

/* ── segnalazione del colore mentre si pedala (stile Waze): un tocco su 📣, poi si DICE il colore oppure si tocca
   un bottone grande. Va allo stesso Formspree del tab Segnala (form_type=segnalazione, fonte=navigatore), quindi
   finisce nel normale flusso di riconciliazione: la mappa non cambia subito. Senza campo resta in coda
   (localStorage.ssNavReports) e parte al prossimo invio o all'uscita dalla navigazione ── */
const NAV_COLS = ['verde', 'blu', 'giallo', 'rosso', 'nero'];
const NAV_COL_WORDS = { // parole riconosciute a voce (IT, EN, FR, ES, DE), anche le descrizioni della legenda
  verde: ['verde', 'green', 'sicura', 'sicuro', 'ciclabile', 'safe', 'bike lane', 'vert', 'verte', 'sûre', 'segura', 'grün', 'sicher'],
  blu: ['blu', 'blue', 'azzurro', 'azzurra', 'tranquilla', 'tranquillo', 'pedonale', 'ztl', 'quiet', 'calm', 'bleu', 'bleue', 'calme', 'azul', 'tranquila', 'blau', 'ruhig'],
  giallo: ['giallo', 'gialla', 'yellow', 'attenzione', 'caution', 'careful', 'jaune', 'attention', 'amarillo', 'amarilla', 'atención', 'gelb', 'vorsicht'],
  rosso: ['rosso', 'rossa', 'red', 'pericolosa', 'pericoloso', 'dangerous', 'danger', 'rouge', 'dangereuse', 'dangereux', 'rojo', 'roja', 'peligrosa', 'rot', 'gefährlich'],
  nero: ['nero', 'nera', 'black', 'da evitare', 'evitare', 'avoid', 'pericolosissima', 'pericolosissimo', 'noir', 'noire', 'à éviter', 'negro', 'negra', 'evitar', 'schwarz', 'meiden'],
};
function navColorFromSpeech(txt) {
  txt = ' ' + txt.toLowerCase().replace(/[.,!?]/g, ' ').replace(/\s+/g, ' ') + ' ';
  let best = null, bl = 0; // la frase più lunga vince: "da evitare" su "evitare", "pericolosissima" su "pericolosa"
  for (const c of NAV_COLS) for (const w of NAV_COL_WORDS[c]) if (w.length > bl && txt.includes(' ' + w + ' ')) { best = c; bl = w.length; }
  return best;
}
function navRepOpen() {
  if (!NAV.r || !NAV.pos) return;
  const k = Math.min(NAV.idx, NAV.nm.length - 1), name = NAV.nm[k] || '';
  if (!name && !LIVE.on) return navToast(t('nav.repNoStreet'));
  NAV.rep = { name, cur: NAV.r.cls[k] || '', pos: NAV.pos.slice() };
  const sh = document.getElementById('nav-sheet');
  sh.innerHTML = `<button class="x" onclick="navRepClose()" aria-label="${t('nav.close')}">&times;</button>
    <h4>${name ? t('nav.repQ', { n: esc(name) }) : t('live.title')}</h4>
    <div class="sub">${NAV.rep.cur ? t('nav.repNow', { c: t('color.' + NAV.rep.cur + '.desc') }) : ''}</div>
    ${LIVE.on ? liveGrid() : ''}<div${name ? '' : ' style="display:none"'}>
    <div class="hint" id="nav-rep-hint">${t('nav.repTap')}${navRecog() ? ` <button class="rep-mic" onclick="navRepListen()">${t('nav.repMic')}</button>` : ''}</div>
    <div class="nav-cols">${NAV_COLS.map(c => `<button class="c-${c}${c === NAV.rep.cur ? ' cur' : ''}" style="background:${COLORS[c].stroke}${c === 'giallo' ? ';color:#2E2820' : ''}" onclick="navRepSend('${c}')">${t('color.' + c + '.desc')}</button>`).join('')}</div></div>`;
  sh.style.display = '';
  clearTimeout(NAV.repTimer); NAV.repTimer = setTimeout(navRepClose, 15000); // si chiude da solo: niente da toccare
}
function navRecog() { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }
function navRepListen() {
  const R = navRecog(); if (!R) return;
  // solo se richiesto: aprire il microfono ferma la musica (iPhone)
  document.getElementById('nav-rep-hint').textContent = t('nav.repListen'); clearTimeout(NAV.repTimer); NAV.repTimer = setTimeout(navRepClose, 15000);
  navAudio('auto'); // il microfono non funziona con una sessione di sola riproduzione
  try {
    try { speechSynthesis.cancel(); } catch (e) {} // la voce del navigatore non deve finire nel microfono
    const rec = new R(); NAV.rec = rec;
    rec.lang = LANG === 'en' ? 'en-US' : LOCALE; rec.interimResults = false; rec.maxAlternatives = 3;
    rec.onresult = ev => {
      const alts = [...ev.results[0]].map(a => a.transcript);
      const c = alts.map(navColorFromSpeech).find(Boolean);
      if (c) navRepSend(c); else { const h = document.getElementById('nav-rep-hint'); if (h) h.textContent = t('nav.repNoHear'); }
    };
    rec.onerror = () => { const h = document.getElementById('nav-rep-hint'); if (h) h.textContent = t('nav.repTap'); };
    rec.start();
  } catch (e) { const h = document.getElementById('nav-rep-hint'); if (h) h.textContent = t('nav.repTap'); }
}
function navRepClose() {
  clearTimeout(NAV.repTimer);
  if (NAV.rec) { try { NAV.rec.abort(); } catch (e) {} NAV.rec = null; if (NAV.on) navAudio('transient'); }
  const sh = document.getElementById('nav-sheet'); if (sh) sh.style.display = 'none';
}
function navToast(msg) {
  const el = document.getElementById('nav-toast'); el.textContent = msg; el.style.display = '';
  clearTimeout(NAV.toastTimer); NAV.toastTimer = setTimeout(() => { el.style.display = 'none'; }, 3500);
}
function navRepSend(c) {
  const rep = NAV.rep; if (!rep) return;
  const spoken = !!NAV.rec; NAV.rep = null; navRepClose();
  const data = { form_type: 'segnalazione', fonte: 'navigatore', citta: ITALIA.place(rep.pos[0], rep.pos[1]), strada: rep.name, classificazione: c,
    latitudine: rep.pos[0].toFixed(6), longitudine: rep.pos[1].toFixed(6),
    note: `Dal navigatore, in bici, ${new Date().toISOString().slice(0, 16).replace('T', ' ')}` + (rep.cur && rep.cur !== c ? ` (sulla mappa era ${rep.cur})` : '') };
  const q = JSON.parse(localStorage.getItem('ssNavReports') || '[]'); q.push(data);
  localStorage.setItem('ssNavReports', JSON.stringify(q));
  navToast(t('nav.repThanks', { n: rep.name, c: t('color.' + c + '.desc') }));
  if (spoken) navSay(t('nav.repSay'), false, 'danger'); navBuzz(80); // toccando basta la scritta: la voce abbasserebbe la musica
  navRepFlush();
}
async function navRepFlush() {
  let q; try { q = JSON.parse(localStorage.getItem('ssNavReports') || '[]'); } catch (e) { q = []; }
  if (!q.length || NAV.flushing) return;
  NAV.flushing = true;
  const left = [];
  for (const d of q) {
    try {
      const fd = new FormData(); Object.entries(d).forEach(([k, v]) => fd.append(k, v));
      const res = await fetch('https://formspree.io/f/mrernnwd', { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
      if (!res.ok && res.status >= 500) left.push(d); // 4xx: dato rifiutato, inutile riprovare
    } catch (e) { left.push(d); }
  }
  localStorage.setItem('ssNavReports', JSON.stringify(left));
  NAV.flushing = false;
  if (left.length && NAV.on) navToast(t('nav.repQueued'));
}

if (window.speechSynthesis) try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => { NAV.voice = null; navVoice(); }; } catch (e) {}
navUI();
