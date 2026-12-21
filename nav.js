/* StreetSmart — navigatore in-app passo-passo (stile Waze, per bici/e-bike/monopattino).
   Usa il percorso già calcolato da index.html (routeOpts[routeCurMode], dijkstra, routeGraph, routeEnd…).
   Segue il GPS, mappa orientata nella direzione di marcia, istruzioni di svolta, voce (speechSynthesis),
   avvisi sui tratti pericolosi, ricalcolo se fuori percorso, schermo sempre acceso (Wake Lock), arrivo.
   Limiti: niente navigazione a schermo bloccato o con un'altra app in primo piano (serve app nativa). */

Object.assign(I18N.it, {
  'nav.start': 'Avvia navigazione', 'nav.exit': 'Esci', 'nav.overview': 'Panoramica', 'nav.resume': 'Riprendi',
  'nav.mute': 'Voce', 'nav.eta': 'arrivo', 'nav.min': 'min', 'nav.km': 'km',
  'nav.safetyTitle': 'Prima di partire', 'nav.safetyText': 'Metti il telefono sul manubrio e non toccarlo mentre pedali: la voce ti dice dove girare. Le istruzioni sono un aiuto: segui sempre i cartelli e la strada.', 'nav.safetyOk': 'Ho capito, partiamo',
  'nav.noGps': 'Per navigare serve la posizione GPS: attivala nelle impostazioni del browser.', 'nav.waitGps': 'Cerco il GPS…',
  'nav.turn.right': 'Svolta a destra', 'nav.turn.left': 'Svolta a sinistra', 'nav.turn.slightRight': 'Tieni la destra', 'nav.turn.slightLeft': 'Tieni la sinistra',
  'nav.turn.sharpRight': 'Svolta stretta a destra', 'nav.turn.sharpLeft': 'Svolta stretta a sinistra', 'nav.turn.straight': 'Prosegui dritto', 'nav.turn.uturn': 'Fai inversione',
  'nav.onto': '{a} su {n}', 'nav.follow': 'Segui {n}', 'nav.arrive': 'Arrivo', 'nav.arrived': 'Sei arrivato!', 'nav.arrivedSub': 'Buona giornata, e grazie per pedalare sicuro.',
  'nav.in': 'Tra {d}, {i}', 'nav.then': 'Poi', 'nav.reroute': 'Ricalcolo il percorso', 'nav.rerouteFail': 'Nessun percorso da qui: torna su una strada vicina',
  'nav.started': 'Navigazione avviata. {i}', 'nav.dangerAhead': 'Attenzione: tra {d}, tratto pericoloso su {n}', 'nav.dangerNow': 'Tratto pericoloso: {n}', 'nav.dangerChip': 'Pericoloso tra {d}',
  'nav.m': '{n} metri', 'nav.kmv': '{n} chilometri', 'nav.close': 'Chiudi', 'nav.lockNote': 'Tieni lo schermo acceso e la PWA aperta: a schermo bloccato la navigazione si ferma.',
  'nav.walk': 'Qui scendi e porta la bici a mano',
});
Object.assign(I18N.en, {
  'nav.start': 'Start navigation', 'nav.exit': 'Exit', 'nav.overview': 'Overview', 'nav.resume': 'Resume',
  'nav.mute': 'Voice', 'nav.eta': 'arrival', 'nav.min': 'min', 'nav.km': 'km',
  'nav.safetyTitle': 'Before you go', 'nav.safetyText': 'Mount the phone on the handlebar and don\'t touch it while riding: the voice tells you where to turn. Directions are an aid: always follow road signs and traffic.', 'nav.safetyOk': 'Got it, let\'s go',
  'nav.noGps': 'Navigation needs your GPS position: enable it in your browser settings.', 'nav.waitGps': 'Looking for GPS…',
  'nav.turn.right': 'Turn right', 'nav.turn.left': 'Turn left', 'nav.turn.slightRight': 'Keep right', 'nav.turn.slightLeft': 'Keep left',
  'nav.turn.sharpRight': 'Sharp right', 'nav.turn.sharpLeft': 'Sharp left', 'nav.turn.straight': 'Continue straight', 'nav.turn.uturn': 'Make a U-turn',
  'nav.onto': '{a} onto {n}', 'nav.follow': 'Follow {n}', 'nav.arrive': 'Arrival', 'nav.arrived': 'You have arrived!', 'nav.arrivedSub': 'Have a good day, and thanks for riding safe.',
  'nav.in': 'In {d}, {i}', 'nav.then': 'Then', 'nav.reroute': 'Recalculating', 'nav.rerouteFail': 'No route from here: get back to a nearby street',
  'nav.started': 'Navigation started. {i}', 'nav.dangerAhead': 'Caution: in {d}, dangerous stretch on {n}', 'nav.dangerNow': 'Dangerous stretch: {n}', 'nav.dangerChip': 'Dangerous in {d}',
  'nav.m': '{n} meters', 'nav.kmv': '{n} kilometers', 'nav.close': 'Close', 'nav.lockNote': 'Keep the screen on and the app open: with the screen locked navigation stops.',
  'nav.walk': 'Get off and walk the bike here',
});

const NAV = {
  on: false, r: null, D: null, man: [], dangers: [], idx: 0, along: 0, pos: null, acc: 999, heading: 0, rot: 0,
  follow: true, watch: null, wake: null, muted: localStorage.getItem('ssNavMute') === '1', said: {}, offCount: 0,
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
  const nm = []; let last = '';
  const clean = x => (x || '').replace(/\s*\(.*\)\s*$/, '').trim(); // "Via X (tratto …)" → "Via X"
  for (let k = 0; k < r.names.length; k++) { const c = clean(r.names[k]); if (c) last = c; nm[k] = c || last; }
  for (let k = r.names.length - 1, nx = ''; k >= 0; k--) { if (nm[k]) nx = nm[k]; else nm[k] = nx; }
  const raw = [];
  for (let k = 1; k < n - 1; k++) {
    const inB = navBearing(navPointAt(Math.max(0, D[k] - 20)), P[k]);
    const outB = navBearing(P[k], navPointAt(Math.min(D[n - 1], D[k] + 20)));
    if (navDist(P[k], navPointAt(Math.max(0, D[k] - 20))) < 2 || navDist(P[k], navPointAt(D[k] + 20)) < 2) continue;
    const delta = navNorm(outB - inB), changed = nm[k] !== nm[k - 1];
    if (changed || Math.abs(delta) > 70) raw.push({ at: D[k], delta, name: nm[k] || '', k });
  }
  // svolte ravvicinate (incroci in due tempi, piazzette) → una sola istruzione con l'angolo totale
  const man = [];
  for (const m of raw) {
    const p = man[man.length - 1];
    // ravvicinate (<40 m), oppure attraverso una piazza/largo (<150 m): una sola istruzione, angolo netto, via d'uscita
    const viaPiazza = p && /^(piazza|piazzale|largo|piazzetta|rotonda)\b/i.test(p.name) && m.at - p.at < 150;
    if (p && (m.at - p.at < 40 || viaPiazza)) { p.delta = navNorm(p.delta + m.delta); p.name = m.name; p.at = m.at; p.k = m.k; continue; }
    man.push({ ...m });
  }
  man.forEach(m => { m.type = navType(m.delta); });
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
    if (len >= 40) NAV.dangers.push({ from: D[k], to: D[Math.min(j, n - 1)], name: nm[k] || '' });
    k = j;
  }
  NAV.idx = 0; NAV.along = 0; NAV.said = {};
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
  if (type === 'arrive') return '<svg viewBox="0 0 24 24" width="44" height="44"><path d="M6 3v18M6 4h11l-2.5 3.5L17 11H6" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
  if (type === 'uturn') return '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21V9a5 5 0 0 1 10 0v4"/><path d="M14 10l4 4 4-4"/></svg>';
  const r = NAV_ARROW[type] || 0;
  return `<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(${r} 12 12)"><path d="M12 21V4"/><path d="M6 10l6-6 6 6"/></g></svg>`;
}
function navInstr(m) {
  if (m.type === 'arrive') return t('nav.arrive');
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
function navSay(text, force) {
  if (NAV.muted && !force) return;
  try {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LANG === 'en' ? 'en-US' : 'it-IT'; u.rate = 1.02;
    speechSynthesis.speak(u);
  } catch (e) { /* voce non disponibile: restano le istruzioni a schermo */ }
}

/* ── interfaccia ── */
function navUI() {
  if (document.getElementById('nav-ui')) return;
  const css = document.createElement('style');
  css.textContent = `
  body.nav-mode #map { position: fixed !important; z-index: 1; pointer-events: none; transition: transform .6s linear; }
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
  .route-panel.min #route-result > .route-nav-start { display: block; }
  .route-panel.min #route-result > .route-gmaps { display: none; }
  #route-result .route-gmaps { background: transparent; color: #1A73E8 !important; border: 2px solid #1A73E8; padding: 9px; font-size: .95rem; }
  @media (prefers-color-scheme: dark) { .nav-bot { background: #23201C; color: #eee; } .nav-btn { background: #3A342C; color: #eee; } .nav-card { background: #23201C; color: #eee; } }
  `;
  document.head.appendChild(css);
  const ui = document.createElement('div'); ui.id = 'nav-ui';
  ui.innerHTML = `
    <div class="nav-top" id="nav-top"><div class="nav-ic"><div id="nav-icon"></div><div class="nav-d" id="nav-d"></div></div><div class="nav-txt" id="nav-txt"></div></div>
    <div class="nav-then" id="nav-then" style="display:none"></div>
    <div class="nav-chip" id="nav-chip" style="display:none"></div>
    <div class="nav-attr" id="nav-attr">© OpenStreetMap · Esri</div>
    <div class="nav-bot" id="nav-bot">
      <button class="nav-btn exit" onclick="navStop()">${t('nav.exit')}</button>
      <div class="nav-eta"><b id="nav-eta-t" data-l="${t('nav.eta')}"></b><div id="nav-eta-s"></div></div>
      <button class="nav-btn" id="nav-mute" onclick="navToggleMute()" aria-label="${t('nav.mute')}"></button>
      <button class="nav-btn" id="nav-ov" onclick="navOverview()" aria-label="${t('nav.overview')}">&#128506;&#65039;</button>
    </div>
    <div class="nav-modal" id="nav-modal" style="display:none"></div>`;
  document.body.appendChild(ui);
}
function navToggleMute() {
  NAV.muted = !NAV.muted; localStorage.setItem('ssNavMute', NAV.muted ? '1' : '0');
  if (NAV.muted) try { speechSynthesis.cancel(); } catch (e) {}
  navMuteBtn();
}
function navMuteBtn() { const b = document.getElementById('nav-mute'); b.innerHTML = NAV.muted ? '&#128263;' : '&#128266;'; b.classList.toggle('off', NAV.muted); }
function navLayout() {
  // il contenitore mappa è un quadrato grande quanto la diagonale dello schermo, ruotato: niente angoli vuoti
  const m = document.getElementById('map'), w = innerWidth, h = innerHeight, s = Math.ceil(Math.hypot(w, h));
  Object.assign(m.style, { width: s + 'px', height: s + 'px', left: (w - s) / 2 + 'px', top: (h - s) / 2 + 'px' });
  const bot = document.getElementById('nav-bot').offsetHeight;
  document.getElementById('nav-attr').style.bottom = bot + 4 + 'px';
  const top = document.getElementById('nav-top'), tb = top.getBoundingClientRect().bottom;
  document.getElementById('nav-then').style.top = tb - 2 + 'px';
  document.getElementById('nav-chip').style.top = tb + (document.getElementById('nav-then').style.display === 'none' ? 10 : 40) + 'px';
  mapInstance.invalidateSize({ pan: false });
}

/* ── avvio / uscita ── */
function navStart() {
  if (!routeOpts || !routeOpts[routeCurMode]) return;
  if (!navigator.geolocation) { alert(t('nav.noGps')); return; }
  navUI();
  // la prima frase va pronunciata dentro il tocco dell'utente (iOS sblocca la voce solo così)
  navSay(' ', true);
  if (!localStorage.getItem('ssNavSafety')) {
    const md = document.getElementById('nav-modal');
    md.innerHTML = `<div class="nav-card"><div style="font-size:2.2rem">&#128690;</div><h3>${t('nav.safetyTitle')}</h3><p>${t('nav.safetyText')}</p><p style="font-size:.85rem;opacity:.7">${t('nav.lockNote')}</p><button onclick="localStorage.setItem('ssNavSafety','1');document.getElementById('nav-modal').style.display='none';navGo()">${t('nav.safetyOk')}</button></div>`;
    md.style.display = '';
    document.body.classList.add('nav-mode');
    return;
  }
  navGo();
}
function navGo() {
  NAV.on = true; NAV.follow = true; NAV.offCount = 0; NAV.gotFix = false; NAV.lastReroute = 0;
  document.body.classList.add('nav-mode');
  NAV.saved = {};
  ['dragging', 'touchZoom', 'doubleClickZoom', 'scrollWheelZoom', 'boxZoom', 'keyboard'].forEach(h => {
    if (mapInstance[h]) { NAV.saved[h] = mapInstance[h].enabled(); mapInstance[h].disable(); }
  });
  // nasconde i pallini di partenza: si naviga dalla posizione reale
  if (routeLayer) routeLayer.eachLayer(l => { if (l instanceof L.CircleMarker) l.setStyle({ opacity: 0, fillOpacity: 0 }); });
  navBuild(routeOpts[routeCurMode]);
  navMuteBtn();
  navLayout();
  addEventListener('resize', navLayout);
  navWakeLock();
  document.addEventListener('visibilitychange', navWakeLock);
  const first = navInstrNow();
  navSay(t('nav.started', { i: first }));
  document.getElementById('nav-txt').textContent = t('nav.waitGps');
  document.getElementById('nav-d').textContent = '';
  document.getElementById('nav-icon').innerHTML = navIcon('straight');
  // vista iniziale: inizio percorso, orientata
  const p0 = NAV.r.path[0];
  NAV.heading = navBearing(p0, navPointAt(30));
  navApply(p0, false);
  if (/[?&]navsim=1/.test(location.search)) { navSimulate(); }
  else NAV.watch = navigator.geolocation.watchPosition(navOnPos, err => {
    if (err.code === 1) { alert(t('nav.noGps')); navStop(); }
  }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
  try { trackNav(); } catch (e) {}
}
function trackNav() { if (STATS_URL && navigator.sendBeacon) navigator.sendBeacon(STATS_URL, JSON.stringify({ ev: 'nav', city: currentCity })); }
function navInstrNow() {
  const m = NAV.man[0];
  if (NAV.firstName && m && m.at > 60) return t('nav.follow', { n: NAV.firstName });
  return m ? navInstr(m) : '';
}
function navStop() {
  NAV.on = false;
  if (NAV.watch !== null) { navigator.geolocation.clearWatch(NAV.watch); NAV.watch = null; }
  if (NAV.sim) { clearInterval(NAV.sim); NAV.sim = null; }
  clearTimeout(NAV.overviewTimer);
  try { speechSynthesis.cancel(); } catch (e) {}
  if (NAV.wake) { NAV.wake.release().catch(() => {}); NAV.wake = null; }
  document.removeEventListener('visibilitychange', navWakeLock);
  removeEventListener('resize', navLayout);
  document.body.classList.remove('nav-mode');
  document.getElementById('nav-modal').style.display = 'none';
  const m = document.getElementById('map');
  ['position', 'width', 'height', 'left', 'top', 'transform'].forEach(k => { m.style[k] = ''; });
  NAV.rot = 0;
  if (NAV.marker) { mapInstance.removeLayer(NAV.marker); NAV.marker = null; }
  Object.entries(NAV.saved || {}).forEach(([h, on]) => { if (on) mapInstance[h].enable(); });
  if (routeLayer) routeLayer.eachLayer(l => { if (l instanceof L.CircleMarker) l.setStyle({ opacity: 1, fillOpacity: 1 }); });
  mapInstance.invalidateSize({ pan: false });
  if (routeMode && routeOpts && routeOpts[routeCurMode]) routeFit(routeOpts[routeCurMode].path, 17);
}
async function navWakeLock() {
  if (!NAV.on || document.visibilityState !== 'visible' || !('wakeLock' in navigator)) return;
  try { NAV.wake = await navigator.wakeLock.request('screen'); } catch (e) { /* non supportato: pazienza */ }
}

/* ── posizione ── */
function navOnPos(pos) {
  if (!NAV.on) return;
  const c = pos.coords, p = [c.latitude, c.longitude];
  NAV.acc = c.accuracy || 30; NAV.gotFix = true;
  const P = NAV.r.path, D = NAV.D;
  // proiezione sul percorso, cercando prima vicino all'ultimo punto (niente salti indietro su strade parallele)
  let best = { d: Infinity, s: 0, i: 0 };
  const scan = (from, to) => {
    for (let i = Math.max(0, from); i < Math.min(P.length - 1, to); i++) {
      const a = P[i], b = P[i + 1], kx = Math.cos(a[0] * navR) * 111320, ky = 110540;
      const bx = (b[1] - a[1]) * kx, by = (b[0] - a[0]) * ky, px = (p[1] - a[1]) * kx, py = (p[0] - a[0]) * ky;
      const L2 = bx * bx + by * by, f = L2 ? Math.max(0, Math.min(1, (px * bx + py * by) / L2)) : 0;
      const d = Math.hypot(px - f * bx, py - f * by);
      if (d < best.d) best = { d, s: D[i] + f * (D[i + 1] - D[i]), i };
    }
  };
  scan(NAV.idx - 3, NAV.idx + 80);
  if (best.d > 40) scan(0, P.length);
  const tol = Math.min(60, Math.max(30, NAV.acc * 0.8));
  if (best.d > tol && NAV.acc < 60) {
    NAV.offCount++;
    // fuori percorso: freccia sulla posizione reale; dopo 2 letture consecutive si ricalcola
    if (c.heading != null && !isNaN(c.heading) && (c.speed || 0) > 1) NAV.heading = c.heading;
    navApply(p, true);
    if (NAV.offCount >= 2 && Date.now() - NAV.lastReroute > 6000) navReroute(p);
    return;
  }
  NAV.offCount = 0;
  if (best.s + 5 >= NAV.along || best.d < 15) { NAV.along = best.s; NAV.idx = best.i; }
  const snap = navPointAt(NAV.along);
  NAV.heading = navBearing(snap, navPointAt(NAV.along + 25));
  navApply(snap, true);
  navUpdate();
}
function navReroute(p) {
  NAV.lastReroute = Date.now();
  const G = routeGraph, s = nearestNode(G, p[1], p[0]);
  const a = (ROUTE_MODES.find(([k]) => k === routeCurMode) || ROUTE_MODES[0])[1];
  let r = s >= 0 ? dijkstra(G, s, routeEnd, a) : null;
  if (!r && s >= 0) r = dijkstra(G, s, routeEnd, a, true);
  if (!r) { navSay(t('nav.rerouteFail')); document.getElementById('nav-txt').textContent = t('nav.rerouteFail'); return; }
  navSay(t('nav.reroute'));
  routeStart = s; routeOpts[routeCurMode] = r;
  showRouteOption(routeCurMode, false); // ridisegna la linea (pannello nascosto durante la navigazione)
  if (routeLayer) routeLayer.eachLayer(l => { if (l instanceof L.CircleMarker) l.setStyle({ opacity: 0, fillOpacity: 0 }); });
  navBuild(r); NAV.offCount = 0;
  navOnPos({ coords: { latitude: p[0], longitude: p[1], accuracy: NAV.acc } });
}

/* ── mappa: segue la posizione, orientata nella direzione di marcia, utente nel terzo basso ── */
function navApply(p, animate) {
  NAV.pos = p;
  if (!NAV.marker) {
    NAV.marker = L.marker(p, { icon: L.divIcon({ className: 'nav-me', iconSize: [36, 36], iconAnchor: [18, 18],
      html: '<div><svg viewBox="0 0 36 36" width="36" height="36"><circle cx="18" cy="18" r="16" fill="#1A73E8" stroke="#fff" stroke-width="3"/><path d="M18 7l7 17-7-4-7 4z" fill="#fff"/></svg></div>' }),
      zIndexOffset: 2000, interactive: false }).addTo(mapInstance);
  } else NAV.marker.setLatLng(p);
  const inner = NAV.marker.getElement() && NAV.marker.getElement().firstChild;
  if (inner) inner.style.transform = `rotate(${NAV.heading}deg)`;
  if (!NAV.follow) return;
  // rotazione cumulativa: niente giro di 360° passando da 359 a 1
  const target = -NAV.heading;
  NAV.rot += navNorm(target - NAV.rot);
  document.getElementById('map').style.transform = `rotate(${NAV.rot}deg)`;
  const z = 17, top = document.getElementById('nav-top').getBoundingClientRect().bottom;
  const bot = document.getElementById('nav-bot').getBoundingClientRect().top;
  // l'utente sta al 72% dell'area libera tra i due pannelli
  const sy = top + (bot - top) * 0.72 - innerHeight / 2;
  // offset sullo schermo (0, sy) → nel riferimento della mappa ruotata v = Rot(heading)·(0, sy) = (−sy·sin h, sy·cos h)
  const h = NAV.heading * navR, pt = mapInstance.project(p, z);
  const c = L.point(pt.x + sy * Math.sin(h), pt.y - sy * Math.cos(h));
  mapInstance.setView(mapInstance.unproject(c, z), z, { animate: !!animate, duration: 0.8, easeLinearity: 1 });
}
function navOverview() {
  clearTimeout(NAV.overviewTimer);
  if (!NAV.follow) { NAV.follow = true; document.getElementById('nav-ov').innerHTML = '&#128506;&#65039;'; if (NAV.pos) navApply(NAV.pos, true); return; }
  NAV.follow = false;
  document.getElementById('nav-ov').innerHTML = '&#10148; ' + t('nav.resume');
  NAV.rot = 0; document.getElementById('map').style.transform = 'rotate(0deg)';
  const rest = NAV.r.path.slice(NAV.idx); if (NAV.pos) rest.unshift(NAV.pos);
  const top = document.getElementById('nav-top').getBoundingClientRect().bottom, bot = innerHeight - document.getElementById('nav-bot').getBoundingClientRect().top;
  const m = document.getElementById('map'), off = (m.offsetHeight - innerHeight) / 2, offx = (m.offsetWidth - innerWidth) / 2;
  setTimeout(() => mapInstance.fitBounds(L.latLngBounds(rest), { paddingTopLeft: [offx + 30, off + top + 20], paddingBottomRight: [offx + 30, off + bot + 20], maxZoom: 17 }), 650);
  NAV.overviewTimer = setTimeout(() => { if (NAV.on && !NAV.follow) navOverview(); }, 12000);
}

/* ── istruzioni, voce, avvisi, arrivo ── */
function navUpdate() {
  const s = NAV.along, man = NAV.man, total = NAV.D[NAV.D.length - 1];
  let i = man.findIndex(m => m.at > s + 3);
  if (i < 0) i = man.length - 1;
  const m = man[i], dist = Math.max(0, m.at - s);
  // arrivo
  if (m.type === 'arrive' && dist < 20) return navArrive();
  document.getElementById('nav-icon').innerHTML = navIcon(m.type);
  document.getElementById('nav-d').textContent = navFmtDist(dist);
  // svolta lontana: "Segui <via attuale>", come Waze
  const curName = NAV.nm[Math.min(NAV.idx, NAV.nm.length - 1)];
  const far = curName && dist > 400 && m.type !== 'arrive';
  document.getElementById('nav-txt').textContent = far ? t('nav.follow', { n: curName }) : navInstr(m);
  // "poi": istruzione successiva se è vicina (<150 m dopo questa)
  const nx = man[i + 1], then = document.getElementById('nav-then');
  if (nx && nx.at - m.at < 150) { then.innerHTML = `${t('nav.then')} ${navIcon(nx.type)}`; then.style.display = ''; } else then.style.display = 'none';
  // voce: annuncio lontano (~200 m, se c'è spazio) e vicino (~40 m)
  const key = i + ':' + Math.round(m.at);
  const vfar = routeVehicle === 'ebike' ? 280 : 200;
  if (dist <= vfar && dist > 90 && !NAV.said[key + 'f'] && m.type !== 'straight') {
    NAV.said[key + 'f'] = 1; navSay(t('nav.in', { d: navSayDist(dist), i: navInstr(m) }));
  } else if (dist <= 45 && !NAV.said[key + 'n']) {
    NAV.said[key + 'n'] = NAV.said[key + 'f'] = 1;
    navSay(m.type === 'arrive' ? t('nav.in', { d: navSayDist(dist), i: t('nav.arrive') }) : navInstr(m));
  }
  // tratti pericolosi: avviso prima (≤150 m) e durante
  const chip = document.getElementById('nav-chip'), top = document.getElementById('nav-top');
  const inD = NAV.dangers.find(d => s >= d.from && s < d.to);
  const nextD = NAV.dangers.find(d => d.from > s && d.from - s <= 150);
  top.classList.toggle('danger', !!inD);
  if (inD) { chip.textContent = '⚠️ ' + t('nav.dangerNow', { n: inD.name || '?' }); chip.style.display = ''; }
  else if (nextD) {
    chip.textContent = '⚠️ ' + t('nav.dangerChip', { d: navFmtDist(nextD.from - s) }) + (nextD.name ? ' · ' + nextD.name : '');
    chip.style.display = '';
    const dk = 'd' + Math.round(nextD.from);
    if (!NAV.said[dk] && !(window.speechSynthesis && speechSynthesis.speaking)) { NAV.said[dk] = 1; navSay(t('nav.dangerAhead', { d: navSayDist(nextD.from - s), n: nextD.name || '' })); }
  } else chip.style.display = 'none';
  // tempo e km residui, ora di arrivo
  const kmh = (ROUTE_VEHICLES.find(([k]) => k === routeVehicle) || ROUTE_VEHICLES[0])[1];
  const rem = Math.max(0, total - s), min = Math.max(1, Math.round(rem / 1000 / kmh * 60));
  const eta = new Date(Date.now() + min * 60000);
  document.getElementById('nav-eta-t').textContent = eta.toLocaleTimeString(LANG === 'en' ? 'en-GB' : 'it-IT', { hour: '2-digit', minute: '2-digit' });
  document.getElementById('nav-eta-s').textContent = `${min} ${t('nav.min')} · ${navFmtDist(rem)}`;
  navLayout2();
}
function navLayout2() { // il chip sotto il "poi" se presente
  const tb = document.getElementById('nav-top').getBoundingClientRect().bottom, then = document.getElementById('nav-then');
  then.style.top = tb - 2 + 'px';
  document.getElementById('nav-chip').style.top = tb + (then.style.display === 'none' ? 10 : 40) + 'px';
}
function navArrive() {
  navSay(t('nav.arrived'));
  const md = document.getElementById('nav-modal');
  md.innerHTML = `<div class="nav-card"><div style="font-size:2.4rem">&#127937;</div><h3>${t('nav.arrived')}</h3><p>${esc(routeEndLabel || '')}</p><p style="opacity:.75">${t('nav.arrivedSub')}</p><button onclick="navStop()">${t('nav.close')}</button></div>`;
  md.style.display = '';
  NAV.on = false;
  if (NAV.watch !== null) { navigator.geolocation.clearWatch(NAV.watch); NAV.watch = null; }
  if (NAV.sim) { clearInterval(NAV.sim); NAV.sim = null; }
}

/* ── simulazione (?navsim=1): percorre il tragitto a velocità bici, per demo e test senza uscire ── */
function navSimulate() {
  let s = 0; const total = NAV.D[NAV.D.length - 1], step = (/[?&]navspeed=(\d+)/.exec(location.search) || [0, 6])[1] * 1;
  NAV.sim = setInterval(() => {
    if (!NAV.on) return;
    s = Math.min(total, s + step);
    const p = navPointAt(s);
    navOnPos({ coords: { latitude: p[0], longitude: p[1], accuracy: 8, speed: step, heading: null } });
  }, 1000);
}

navUI();
