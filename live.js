/* live.js — segnalazioni dal vivo stile Waze: buca, cantiere, auto sulla ciclabile, ostacolo.
   Dati nel Worker (GET/POST /live), con scadenza. Se il Worker non ha ancora /live tutto resta nascosto.
   Non cambiano MAI il colore delle strade: quello passa solo dalla verifica (vedi CLAUDE.md). */
Object.assign(I18N.it, {
  'live.buca': 'Buca', 'live.cantiere': 'Cantiere', 'live.auto': 'Auto sulla ciclabile', 'live.ostacolo': 'Ostacolo o vetri',
  'live.title': 'Cosa c\'è qui?', 'live.sub': 'Lo vedranno subito gli altri ciclisti', 'live.btn': 'Segnala un pericolo dove sei',
  'live.thanks': 'Segnalato, grazie!', 'live.err': 'Non inviato: riprova tra poco', 'live.limit': 'Hai già segnalato molto: riprova tra un\'ora',
  'live.gps': 'Serve la tua posizione: attiva il GPS', 'live.ask': '{x}: c\'è ancora?', 'live.yes': 'Sì', 'live.no': 'Non c\'è più',
  'live.voted': 'Grazie!', 'live.n1': 'segnalato da 1 persona', 'live.nn': 'segnalato da {n} persone', 'live.now': 'adesso',
  'live.min': '{n} min fa', 'live.h': '{n} h fa', 'live.d': '{n} giorni fa', 'live.ahead': 'Tra {d}, {x} sul percorso', 'live.or': 'Oppure un pericolo qui:',
});
Object.assign(I18N.en, {
  'live.buca': 'Pothole', 'live.cantiere': 'Roadworks', 'live.auto': 'Car on bike lane', 'live.ostacolo': 'Obstacle or glass',
  'live.title': 'What\'s here?', 'live.sub': 'Other riders will see it right away', 'live.btn': 'Report a hazard where you are',
  'live.thanks': 'Reported, thanks!', 'live.err': 'Not sent: try again shortly', 'live.limit': 'That\'s a lot of reports: try again in an hour',
  'live.gps': 'Your position is needed: turn on GPS', 'live.ask': '{x}: still there?', 'live.yes': 'Yes', 'live.no': 'It\'s gone',
  'live.voted': 'Thanks!', 'live.n1': 'reported by 1 person', 'live.nn': 'reported by {n} people', 'live.now': 'just now',
  'live.min': '{n} min ago', 'live.h': '{n} h ago', 'live.d': '{n} days ago', 'live.ahead': 'In {d}, {x} on your route', 'live.or': 'Or a hazard here:',
});
const LIVE_URL = STATS_URL.replace(/\/hit$/, '/live');
const LIVE_IC = { buca: '🕳️', cantiere: '🚧', auto: '🚗', ostacolo: '⚠️' };
const LIVE = { on: false, items: new Map(), layer: null, t: 0, cells: '', rev: 0, route: null };
const liveVoted = () => { try { return JSON.parse(localStorage.getItem('ssLiveVoted')) || []; } catch (e) { return []; } };
function liveMarkVoted(id) { localStorage.setItem('ssLiveVoted', JSON.stringify(liveVoted().concat(id).slice(-100))); }
const liveToast = m => (NAV.on ? navToast(m) : showToast(m));

(() => {
  const st = document.createElement('style');
  st.textContent = `
  .live-btn { position: absolute; top: 56px; right: 10px; z-index: 1000; width: 36px; height: 36px; border-radius: 50%; border: 2px solid #fff; background: #F28C28; font-size: 1rem; line-height: 1; padding: 0; cursor: pointer; box-shadow: 0 2px 6px rgba(0,0,0,.25); }
  .live-btn::after { content: ''; position: absolute; inset: -6px; }
  body.nav-mode .live-btn { display: none; }
  .live-pin { background: #fff; border: 2px solid #F28C28; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 2px 6px rgba(0,0,0,.35); }
  .live-sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 3000; background: #fff; color: #222; border-radius: 22px 22px 0 0; padding: 16px 14px calc(env(safe-area-inset-bottom, 0px) + 16px); box-shadow: 0 -6px 24px rgba(0,0,0,.3); font-family: Inter, sans-serif; }
  .live-sheet h4 { margin: 0; font-size: 1.15rem; } .live-sheet p { margin: 2px 0 12px; font-size: .85rem; opacity: .7; }
  .live-sheet .x { position: absolute; top: 6px; right: 8px; width: 44px; height: 44px; border: 0; background: transparent; font-size: 1.6rem; color: inherit; opacity: .6; }
  .live-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-top: 6px; }
  .live-grid button { border: 0; border-radius: 14px; background: #FFF0DF; color: #3A2A14; font: 700 .72rem/1.15 Inter, sans-serif; padding: 10px 2px; min-height: 76px; cursor: pointer; }
  .live-grid span { display: block; font-size: 1.6rem; margin-bottom: 4px; }
  .live-ask { position: absolute; left: 12px; right: 12px; z-index: 3; background: #fff; color: #222; border-radius: 16px; padding: 12px; box-shadow: 0 4px 18px rgba(0,0,0,.35); font: 700 1rem Inter, sans-serif; text-align: center; }
  .live-vote { display: flex; gap: 8px; margin-top: 10px; } .live-vote button { flex: 1; min-height: 44px; border: 0; border-radius: 12px; font: 700 .9rem Inter, sans-serif; background: #27AE60; color: #fff; cursor: pointer; } .live-vote button + button { background: #EDE8DF; color: #3A3530; }
  @media (prefers-color-scheme: dark) { .live-sheet, .live-ask { background: #23201C; color: #eee; } .live-grid button { background: #3B2E1E; color: #FFE9CC; } }`;
  document.head.appendChild(st);
})();

function liveAgo(at) {
  const m = Math.round((Date.now() / 1000 - at) / 60);
  return m < 2 ? t('live.now') : m < 60 ? t('live.min', { n: m }) : m < 2880 ? t('live.h', { n: Math.round(m / 60) }) : t('live.d', { n: Math.round(m / 1440) });
}
const liveCell = (la, lo) => Math.floor(la * 2) + '_' + Math.floor(lo * 2); // celle di 0,5° (~50 km): la posizione esatta non parte
function liveCells() {
  const c = NAV.on && NAV.pos ? { lat: NAV.pos[0], lng: NAV.pos[1] } : mapInstance.getCenter(), s = new Set([liveCell(c.lat, c.lng)]);
  for (const dy of [-0.1, 0.1]) for (const dx of [-0.13, 0.13]) s.add(liveCell(c.lat + dy, c.lng + dx));
  return [...s].sort().join(',');
}
async function liveLoad(force) {
  const cells = liveCells();
  if (!force && cells === LIVE.cells && Date.now() - LIVE.t < 110000) return;
  LIVE.cells = cells; LIVE.t = Date.now();
  try {
    const r = await fetch(LIVE_URL + '?c=' + cells);
    if (!r.ok) return;
    const d = await r.json();
    if (!Array.isArray(d.r)) return;
    // le proprie appena inviate restano anche se il server le mostra con un minuto di ritardo
    const mine = [...LIVE.items.values()].filter(x => x.mine && Date.now() - x.mine < 120000);
    LIVE.items = new Map(d.r.filter(x => LIVE_IC[x.t] && isFinite(x.lat) && isFinite(x.lng)).concat(mine).map(x => [x.id, x]));
    LIVE.on = true; liveDraw();
  } catch (e) { /* offline: si riprova al prossimo giro */ }
}
function liveDraw() {
  LIVE.rev++;
  if (!document.getElementById('live-btn')) {
    const b = document.createElement('button');
    b.id = 'live-btn'; b.className = 'live-btn'; b.innerHTML = '📣'; b.title = t('live.btn'); b.setAttribute('aria-label', t('live.btn'));
    b.onclick = liveOpen;
    // sotto il bottone della posizione, che cambia altezza tra telefono, computer e modalità percorso
    const geo = document.querySelector('.btn-geolocate'), put = () => { if (geo.offsetHeight) b.style.top = geo.offsetTop + geo.offsetHeight + 10 + 'px'; };
    geo.after(b); put(); new ResizeObserver(put).observe(document.getElementById('map'));
  }
  if (!LIVE.layer) LIVE.layer = L.layerGroup().addTo(mapInstance); else LIVE.layer.clearLayers();
  LIVE.items.forEach(x => {
    // durante la navigazione la mappa è ruotata: si raddrizza l'icona in liveRotate()
    L.marker([x.lat, x.lng], { zIndexOffset: 900, icon: L.divIcon({ className: '', iconSize: [32, 32], iconAnchor: [16, 16],
      html: `<div class="live-pin" style="width:32px;height:32px">${LIVE_IC[x.t]}</div>` }) })
      .bindPopup(() => livePopup(x)).addTo(LIVE.layer);
  });
  liveRotate();
}
function liveRotate() {
  const r = NAV.on && NAV.follow ? -NAV.rot : 0;
  document.querySelectorAll('.live-pin').forEach(e => { e.style.transform = r ? `rotate(${r}deg)` : ''; });
}
function livePopup(x) {
  const voted = x.mine || liveVoted().includes(x.id);
  return `<b>${LIVE_IC[x.t]} ${t('live.' + x.t)}</b><br>${liveAgo(+x.at)} · ${+x.n > 1 ? t('live.nn', { n: +x.n }) : t('live.n1')}` +
    (voted ? '' : `<div class="live-vote"><button onclick="liveVote('${esc(x.id)}',1)">${t('live.yes')}</button><button onclick="liveVote('${esc(x.id)}',0)">${t('live.no')}</button></div>`);
}
const liveGrid = () => `<div class="live-grid">${Object.keys(LIVE_IC).map(k => `<button onclick="livePick('${k}')"><span>${LIVE_IC[k]}</span>${t('live.' + k)}</button>`).join('')}</div>`;
function liveOpen() {
  liveClose();
  const d = document.createElement('div');
  d.className = 'live-sheet'; d.id = 'live-sheet';
  d.innerHTML = `<button class="x" onclick="liveClose()" aria-label="${t('nav.close')}">&times;</button><h4>${t('live.title')}</h4><p>${t('live.sub')}</p>${liveGrid()}`;
  document.body.appendChild(d);
}
function liveClose() { const d = document.getElementById('live-sheet'); if (d) d.remove(); }
function livePick(k) { // si segnala solo dove si è davvero: niente segnalazioni a distanza
  if (NAV.on) { const p = NAV.rep && NAV.rep.pos || NAV.pos; navRepClose(); if (p) liveSend(k, p); return; }
  liveClose();
  if (!navigator.geolocation) return showToast(t('live.gps'));
  navigator.geolocation.getCurrentPosition(p => liveSend(k, [p.coords.latitude, p.coords.longitude]), () => showToast(t('live.gps')),
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 10000 });
}
async function livePost(path, body) { // text/plain: nessun preflight CORS
  const r = await fetch(LIVE_URL + path, { method: 'POST', body: JSON.stringify(body) });
  if (r.status === 429) throw new Error('limit');
  if (!r.ok) throw new Error('err');
  return r.json();
}
async function liveSend(k, p) {
  try {
    const { r } = await livePost('', { t: k, lat: +p[0].toFixed(5), lng: +p[1].toFixed(5) });
    LIVE.items.set(r.id, { ...r, mine: Date.now() }); liveMarkVoted(r.id); liveDraw();
    liveToast(t('live.thanks')); if (NAV.on) { navSay(t('live.thanks'), false, 'danger'); navBuzz(80); }
  } catch (e) { liveToast(t(e.message === 'limit' ? 'live.limit' : 'live.err')); }
}
async function liveVote(id, ok) {
  liveAskClose(); mapInstance.closePopup();
  try {
    const d = await livePost('/vote', { id, ok: !!ok });
    liveMarkVoted(id);
    if (d.gone) LIVE.items.delete(id); else if (d.r) LIVE.items.set(id, d.r);
    liveDraw(); liveToast(t('live.voted'));
  } catch (e) { liveToast(t(e.message === 'limit' ? 'live.limit' : 'live.err')); }
}

/* ── durante la navigazione: avviso prima, "c'è ancora?" dopo averla superata ── */
function liveOnRoute() {
  if (LIVE.route && LIVE.route.r === NAV.r && LIVE.route.rev === LIVE.rev) return LIVE.route.list;
  const P = NAV.r.path, D = NAV.D, list = [];
  LIVE.items.forEach(x => {
    let best = 25, at = -1; const kx = Math.cos(x.lat * navR) * 111320, ky = 110540;
    for (let i = 0; i < P.length - 1; i++) {
      const ax = (P[i][1] - x.lng) * kx, ay = (P[i][0] - x.lat) * ky, bx = (P[i + 1][1] - P[i][1]) * kx, by = (P[i + 1][0] - P[i][0]) * ky;
      const l2 = bx * bx + by * by, f = l2 ? Math.max(0, Math.min(1, -(ax * bx + ay * by) / l2)) : 0, d = Math.hypot(ax + f * bx, ay + f * by);
      if (d < best) { best = d; at = D[i] + f * (D[i + 1] - D[i]); }
    }
    if (at >= 0) list.push({ x, at });
  });
  list.sort((a, b) => a.at - b.at);
  LIVE.route = { r: NAV.r, rev: LIVE.rev, list };
  return list;
}
function liveNav(s) {
  if (!LIVE.on) return;
  liveLoad(); liveRotate();
  const list = liveOnRoute(), nx = list.find(h => h.at > s && h.at - s <= 200 && !h.x.mine);
  if (nx) {
    const c = document.getElementById('nav-chip'), name = t('live.' + nx.x.t);
    c.textContent = `${LIVE_IC[nx.x.t]} ${name} · ${navFmtDist(nx.at - s)}`; c.style.display = '';
    if (!NAV.said['L' + nx.x.id]) { NAV.said['L' + nx.x.id] = 1; navSay(t('live.ahead', { d: navSayDist(nx.at - s), x: name.toLowerCase() }), false, 'danger'); navBuzz(200); }
  }
  const past = list.find(h => s - h.at > 15 && s - h.at < 80 && NAV.said['L' + h.x.id] && !NAV.said['A' + h.x.id]);
  if (past) { NAV.said['A' + past.x.id] = 1; if (!NAV.pocket && !liveVoted().includes(past.x.id)) liveAsk(past.x); }
}
function liveAsk(x) {
  liveAskClose();
  const d = document.createElement('div');
  d.className = 'live-ask'; d.id = 'live-ask';
  d.style.bottom = innerHeight - document.getElementById('nav-me').getBoundingClientRect().top + 12 + 'px' /* sopra la freccia */;
  d.innerHTML = `${LIVE_IC[x.t]} ${t('live.ask', { x: t('live.' + x.t) })}<div class="live-vote"><button onclick="liveVote('${esc(x.id)}',1)">${t('live.yes')}</button><button onclick="liveVote('${esc(x.id)}',0)">${t('live.no')}</button></div>`;
  document.getElementById('nav-bot').parentNode.appendChild(d);
  LIVE.askT = setTimeout(liveAskClose, 9000); // si chiude da sola: niente obbligo di toccare in bici
}
function liveAskClose() { clearTimeout(LIVE.askT); const d = document.getElementById('live-ask'); if (d) d.remove(); }

setTimeout(() => {
  liveLoad(true);
  mapInstance.on('moveend', () => { if (!NAV.on && LIVE.on) liveLoad(); });
  setInterval(() => { if (LIVE.on && !NAV.on && document.visibilityState === 'visible') liveLoad(); }, 120000);
}, 1500);
