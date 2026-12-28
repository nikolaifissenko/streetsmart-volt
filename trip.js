/* trip.js — tappe intermedie del percorso e condivisione dell'orario di arrivo.
   Tappe: routeVia (max 3), usate da index.html (computeRoute) e nav.js (ricalcolo) tramite routeSolve().
   Arrivo: il link apre arrivo.html. Al server va solo {codice casuale, orario previsto, stato}: mai posizione né destinazione
   (il nome della meta sta dopo il # del link, che i browser non inviano ai server). */
Object.assign(I18N.it, {
  'stop.add': '+ Tappa', 'stop.title': 'Dove ti fermi?', 'stop.max': 'Massimo {n} tappe', 'stop.fail': 'Non riesco a passare da lì', 'stop.remove': 'Togli {n}',
  'stop.nav': 'Tappa: {n}', 'stop.reached': 'Tappa raggiunta: {n}', 'stop.skip': 'Salta tappa: {n}',
  'trip.share': "Condividi l'arrivo", 'trip.text': 'Sto arrivando in bici: {n}, verso le {h}.', 'trip.textNo': 'Sto arrivando in bici, verso le {h}.', 'trip.on': 'Arrivo condiviso, si aggiorna da solo', 'trip.copied': "Link copiato: incollalo a chi ti aspetta",
});
Object.assign(I18N.en, {
  'stop.add': '+ Stop', 'stop.title': 'Where do you stop?', 'stop.max': '{n} stops at most', 'stop.fail': "Can't get through there", 'stop.remove': 'Remove {n}',
  'stop.nav': 'Stop: {n}', 'stop.reached': 'Stop reached: {n}', 'stop.skip': 'Skip stop: {n}',
  'trip.share': 'Share arrival', 'trip.text': "I'm on my way by bike: {n}, around {h}.", 'trip.textNo': "I'm on my way by bike, around {h}.", 'trip.on': 'Arrival shared, it updates itself', 'trip.copied': 'Link copied: paste it to whoever is waiting',
});
const VIA_MAX = 3;
(() => {
  const st = document.createElement('style');
  st.textContent = `
  .route-fromto .via { display: inline-block; border: 0; border-radius: 8px; background: #EDE8DF; color: #2E2820; font: 600 .78rem Inter, sans-serif; padding: 6px 8px; margin: 2px 0; max-width: 46vw; overflow: hidden; text-overflow: ellipsis; vertical-align: middle; cursor: pointer; }
  .route-fromto.has-via { white-space: normal; }
  .route-fromto .via-add { float: right; color: #1E8E4E; background: transparent; border: 1.5px solid #27AE60; padding: 4px 9px; margin: 0 0 2px 8px; }
  body.nav-mode .via-pin { font-size: 0; }
  .via-pin { display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 50%; background: #2E2820; color: #fff; border: 2px solid #fff; font: 700 .8rem Inter, sans-serif; box-shadow: 0 1px 4px rgba(0,0,0,.4); }
  #nav-share.on { background: #27AE60; }
  .nav-skip { display: none; } body.nav-ov .nav-skip.has { display: block; position: absolute; left: 50%; transform: translateX(-50%); max-width: 80vw; min-height: 44px; border: 0; border-radius: 22px; padding: 0 18px; background: #2E2820; color: #fff; font: 600 .92rem Inter, sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; box-shadow: 0 4px 14px rgba(0,0,0,.3); }
  @media (prefers-color-scheme: dark) { .route-fromto .via { background: #3A3530; color: #EDE8DF; } .route-fromto .via-add { background: transparent; color: #6FD39A; } }`;
  document.head.appendChild(st);
})();

/* ── percorso a tratte: partenza → tappe → arrivo ── */
function routeSolve(G, s, safe, walk, dangerK) {
  const ids = [s, ...routeVia.map(v => v.nid), routeEnd], out = { path: [], names: [], cls: [], lens: [], climbs: [], total: 0, up: 0, eff: 0, byCls: {}, stops: [] };
  for (let i = 0; i < ids.length - 1; i++) {
    const r = dijkstra(G, ids[i], ids[i + 1], safe, walk, dangerK);
    if (!r) return null;
    r.path.forEach((p, k) => { if (k || !i) out.path.push(p); }); // l'inizio di una tratta è la fine della precedente
    for (const k of ['names', 'cls', 'lens', 'climbs']) for (const x of r[k]) out[k].push(x);
    out.total += r.total; out.up += r.up; out.eff += r.eff;
    for (const c in r.byCls) out.byCls[c] = (out.byCls[c] || 0) + r.byCls[c];
    if (i < routeVia.length) out.stops.push({ i: out.path.length - 1, v: routeVia[i] });
  }
  return out;
}
function viaAsk() {
  if (routeVia.length >= VIA_MAX) return showToast(t('stop.max', { n: VIA_MAX }));
  routeAdding = true; routeCollapse(false);
  document.getElementById('route-result').style.display = 'none';
  document.getElementById('route-min').style.display = 'none';
  document.getElementById('route-ask').style.display = '';
  routeAskState(); routeMsg(innerWidth > 600 ? 'route.orTap' : '');
  document.getElementById('route-input').focus();
}
function viaDone() { // chiude la ricerca della tappa e torna al risultato
  routeAdding = false; savePlace = null;
  document.getElementById('route-result').style.display = '';
  document.getElementById('route-ask').style.display = 'none'; document.getElementById('route-input').blur();
}
function routeClose() { if (routeAdding) { viaDone(); showRouteOption(routeCurMode, true); } else toggleRouteMode(false); }
function viaInsert(n, nid) { // nel punto che allunga meno il giro
  const G = routeGraph, C = [routeStart, ...routeVia.map(v => v.nid), routeEnd].map(i => G.coords[i]), p = G.coords[nid];
  let at = 0, best = Infinity;
  for (let i = 0; i < C.length - 1; i++) { const d = haversine(C[i], p) + haversine(p, C[i + 1]) - haversine(C[i], C[i + 1]); if (d < best) { best = d; at = i; } }
  const v = { n, nid }, old = routeVia.slice();
  routeVia.splice(at, 0, v);
  viaDone(); routeMsg('route.computing');
  setTimeout(() => { if (!computeRoute(false)) { routeVia = old; showToast(t('stop.fail')); computeRoute(false); } }, 20);
}
function viaRemove(i) { routeVia.splice(i, 1); computeRoute(false); }
function viaRow() {
  return routeVia.map((v, i) => `<button class="via" onclick="viaRemove(${i})" aria-label="${esc(t('stop.remove', { n: v.n }))}">${i + 1}. ${esc(v.n)} &#10005;</button> <span>&rarr;</span> `).join('');
}
let viaPins = [];
function viaDraw() {
  viaPins.forEach(m => routeLayer && routeLayer.removeLayer(m));
  viaPins = routeVia.map((v, i) => { const c = routeGraph.coords[v.nid];
    return L.marker([c[1], c[0]], { icon: L.divIcon({ className: '', html: `<div class="via-pin">${i + 1}</div>`, iconSize: [24, 24], iconAnchor: [12, 12] }), zIndexOffset: 900, interactive: false }).addTo(routeLayer); });
}

/* ── tappe durante la navigazione ── */
function viaNavBuild() { // dopo navBuild: aggiunge le tappe alle istruzioni
  NAV.stops = (NAV.r.stops || []).filter(x => routeVia.includes(x.v)).map(x => ({ at: NAV.D[x.i], i: x.i, v: x.v }));
  NAV.minIdx = 0;
  NAV.stops.forEach(x => { const k = NAV.man.findIndex(m => m.at >= x.at); NAV.man.splice(k, 0, { at: x.at, type: 'stop', name: x.v.n }); });
  viaNavSkip();
}
function viaNavPass(p) { // tappa raggiunta: vicino al punto, oppure arrivati lì lungo il percorso
  const x = NAV.stops && NAV.stops[0]; if (!x) return;
  if (navDist(p, NAV.r.path[x.i]) > 25 && NAV.along < x.at - 10) return;
  NAV.stops.shift(); routeVia = routeVia.filter(v => v !== x.v); NAV.viaPassed = true;
  NAV.minIdx = Math.min(x.i, NAV.r.path.length - 2); NAV.idx = NAV.minIdx; NAV.along = x.at;
  viaDraw(); viaNavSkip(); navSay(t('stop.reached', { n: x.v.n }), false, 'danger'); navToast(t('stop.reached', { n: x.v.n })); navBuzz([200, 100, 200]);
}
function viaNavSkip() {
  const b = document.getElementById('nav-skip'), x = NAV.stops && NAV.stops[0];
  b.classList.toggle('has', !!x); if (x) b.textContent = t('stop.skip', { n: x.v.n });
}
function viaSkip() {
  const x = NAV.stops && NAV.stops[0]; if (!x || !NAV.pos) return;
  routeVia = routeVia.filter(v => v !== x.v); NAV.viaPassed = true; viaDraw();
  if (!NAV.follow) navOverview();
  navReroute(NAV.pos);
}
function viaNavEnd() { // uscendo a metà, con tappe già fatte, il pannello mostra il percorso che resta
  if (!NAV.viaPassed) return;
  NAV.viaPassed = false;
  if (!NAV.lastPos || NAV.arrived) return;
  const s = nearestNode(routeGraph, NAV.lastPos[1], NAV.lastPos[0]);
  if (s >= 0) { routeStart = s; computeRoute(false); }
}

/* ── condivisione dell'arrivo ── */
const TRIP_URL = STATS_URL.replace(/\/hit$/, '/trip');
let TRIP = null; // { id, k, sent: orario (ms) comunicato per ultimo, at: quando }
const tripRnd = () => [...crypto.getRandomValues(new Uint8Array(9))].map(b => b.toString(16).padStart(2, '0')).join('');
const tripEta = () => NAV.eta || Date.now() + routeStats(NAV.r).min * 60000;
function tripShare() {
  const eta = tripEta(), n = routeEndLabel && routeEndLabel !== t('route.mapPoint') ? routeEndLabel : '';
  const T = TRIP || { id: tripRnd(), k: tripRnd(), sent: 0, at: 0 };
  const url = location.origin + location.pathname.replace(/[^/]*$/, '') + 'arrivo.html#' + [T.id, Math.round(eta / 60000).toString(36), encodeURIComponent(n).replace(/[.!'()*]/g, c => '%' + c.charCodeAt(0).toString(16))].join('.');
  const text = t(n ? 'trip.text' : 'trip.textNo', { n, h: new Date(eta).toLocaleTimeString(LANG === 'en' ? 'en-GB' : 'it-IT', { hour: '2-digit', minute: '2-digit' }) });
  const ok = msg => { if (!NAV.on) return; TRIP = T; document.getElementById('nav-share').classList.add('on'); navToast(t(msg)); tripSend('go', true); };
  if (navigator.share) navigator.share({ title: 'StreetSmart', text, url }).then(() => ok('trip.on'), () => {}); // annullato: non parte nulla
  else if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text + ' ' + url).then(() => ok('trip.copied'), () => prompt('', url));
  else prompt('', url);
}
// pochi invii: solo se l'orario cambia di almeno 2 minuti, più un segno di vita ogni 10 minuti
function tripSend(st, now) {
  if (!TRIP) return;
  const T = TRIP, eta = st === 'go' ? tripEta() : Date.now(), dt = Date.now() - T.at;
  if (st === 'go' && !now && (dt < 120000 || (Math.abs(eta - T.sent) < 120000 && dt < 600000))) return;
  const old = [T.sent, T.at]; T.sent = eta; T.at = Date.now();
  const post = left => fetch(TRIP_URL, { method: 'POST', keepalive: true, body: JSON.stringify({ id: T.id, k: T.k, eta: Math.round(eta / 1000), st }) })
    .then(r => { if (!r.ok && r.status !== 404) throw 0; })
    .catch(() => { if (st === 'go') [T.sent, T.at] = [old[0], Date.now() - 90000]; else if (left) setTimeout(() => post(left - 1), 15000); }); // senza campo: si riprova
  post(4);
  if (st !== 'go') { TRIP = null; document.getElementById('nav-share').classList.remove('on'); }
}
