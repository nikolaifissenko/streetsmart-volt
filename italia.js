/* italia.js — mappa unica d'Italia: nessuna città da scegliere, si carica solo la zona che si guarda.
   Dati in celle da 0,1°: celle/<città>/ (Roma, Napoli, Bologna, Milano curate) + italia/<provincia>/ (automatiche),
   tutte generate da scripts/unica.py e scripts/italia.py. Da lontano si vedono le immagini di panorama/.
   allGeoFeatures = strade sullo schermo; ITALIA.net = strade del percorso (può essere molto più grande). */
Object.assign(I18N.it, { 'it.town': 'comune', 'it.far': 'È troppo lontano per un percorso in bici: massimo {n} km in linea d\'aria.', 'it.zoom': 'Avvicinati con la mappa per vedere l\'elenco delle strade.', 'it.offline': 'Non riesco a caricare le strade. Controlla la connessione.' });
Object.assign(I18N.en, { 'it.town': 'town', 'it.far': 'Too far for a bike route: {n} km at most as the crow flies.', 'it.zoom': 'Zoom in on the map to see the list of streets.', 'it.offline': "Can't load the streets. Check your connection." });
const ITALIA = (() => {
  const CLS = ['', 'verde', 'blu', 'giallo', 'rosso', 'nero'];
  const NEAR = 12, MAX_CELLS = 40, MAX_KM = 90; // da questo zoom strade vere, prima immagini; celle insieme sullo schermo; percorsi
  const CURATED = { roma: 13000, napoli: 6000, bologna: 6000, milano: 8000 }; // raggio indicativo del comune (m)

  function decode(s) {
    const out = []; let i = 0, la = 0, lo = 0;
    const num = () => { let b, sh = 0, r = 0; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; };
    while (i < s.length) { la += num(); lo += num(); out.push([lo / 1e5, la / 1e5]); }
    return out;
  }

  /* ── celle ── */
  let idx = null, starting = null, towns = null;
  const init = () => starting || (starting = Promise.all(['italia', 'celle'].map(d => fetchJsonWithRetry(`./${d}/index.json`))).then(([it, cu]) => {
    const cells = new Map(), add = (dir, d) => d.celle.forEach(c => { if (!cells.has(c)) cells.set(c, []); cells.get(c).push(`./${dir}/${c}.json`); });
    Object.entries(it).forEach(([p, d]) => add('italia/' + p, d)); Object.entries(cu).forEach(([p, d]) => add('celle/' + p, d));
    const sum = k => Object.values(it).concat(Object.values(cu)).reduce((a, d) => a + (d[k] || 0), 0);
    return (idx = { cells, streets: sum('strade'), verified: sum('verificate'), date: Object.values(it).map(d => d.data).sort().pop() });
  }).catch(e => { starting = null; throw e; }));
  let names = null;
  const loadNames = () => names || (names = fetchJsonWithRetry('./italia/nomi.json').then(l => (names.list = Object.keys(CURATED).map(k => ({ n: CITIES[k].label, lat: CITY_CENTERS[k][0], lng: CITY_CENTERS[k][1], k: 1e6, id: k }))
    .concat(l.map(c => ({ n: c[0], lat: c[1], lng: c[2], k: c[3], id: c[4] }))))).catch(e => { names = null; throw e; }));
  const loadTowns = () => towns || (towns = Promise.all([fetchJsonWithRetry('./italia/comuni.json'), loadNames()]).then(([l, nm]) => { const at = new Map(nm.map(c => [c.id, c])); // il centro vero del paese sta in nomi.json
    return (towns.list = l.map(c => ({ n: c[0], lat: (at.get(c[4]) || { lat: c[2] }).lat, lng: (at.get(c[4]) || { lng: c[3] }).lng, k: c[5], b: c[6], q: normName(c[0]) }))
    .concat(Object.keys(CURATED).map(k => ({ n: CITIES[k].label, lat: CITY_CENTERS[k][0], lng: CITY_CENTERS[k][1], k: 1e6, cur: k, q: normName(CITIES[k].label) })))); }).catch(e => { towns = null; throw e; }));

  const cache = new Map(); // url → Promise; le più vecchie si buttano
  function cell(url) {
    let p = cache.get(url);
    if (p) cache.delete(url);
    else { p = fetchJsonWithRetry(url).then(unpack); p.catch(() => cache.delete(url)); }
    cache.set(url, p);
    if (cache.size > 160) cache.delete(cache.keys().next().value);
    return p;
  }
  function unpack(d) {
    if (d.f) return { add: d.add, ow: d.ow, features: d.f.map(([p, lines, ow]) => ({ type: 'Feature', properties: { note: '', quartiere: '', ...p, ow: ow || 0 }, geometry: { type: 'MultiLineString', coordinates: lines.map(decode) } })) };
    return { add: [], ow: [], features: d.s.map(([sid, nome, score, n, lanes, lines, ow, nb, nt]) => ({ type: 'Feature', properties: { id: 'SS-' + sid, nome, quartiere: d.c[sid.slice(0, 6)],
      classificazione: CLS[score], score, note: d.n[n], n_corsie: String(lanes), n_testimonianze: String(nt || 0), ow: ow || 0, nb: nb || 0 }, geometry: { type: 'MultiLineString', coordinates: lines.map(decode) } })) };
  }
  // una strada divisa tra più celle torna una sola
  function merge(parts) {
    const by = new Map(), list = v => n => Array.isArray(v) ? v : Array(n).fill(v || 0);
    parts.forEach(d => d.features.forEach(f => {
      const o = by.get(f.properties.id);
      if (!o) { by.set(f.properties.id, f); return; }
      const a = o.geometry.coordinates, b = f.geometry.coordinates, join = k => list(o.properties[k])(a.length).concat(list(f.properties[k])(b.length));
      by.set(f.properties.id, { type: 'Feature', properties: { ...o.properties, ow: join('ow'), nb: join('nb') }, geometry: { type: 'MultiLineString', coordinates: a.concat(b) } });
    }));
    return { type: 'FeatureCollection', features: [...by.values()] };
  }

  /* ── quello che si vede ── */
  mapInstance.createPane('streets').style.zIndex = 390; // sotto il percorso e i segnaposti
  mapInstance.createPane('far').style.zIndex = 380;
  const canvas = L.canvas({ pane: 'streets', padding: 0.3, tolerance: 6 }); // migliaia di linee: molto più leggero di SVG
  const ITALY = L.latLngBounds([35.4, 6.5], [47.2, 18.7]);
  const far = L.tileLayer('./panorama/{z}/{x}/{y}.webp', { pane: 'far', tileSize: 512, zoomOffset: -1, minZoom: 5, maxNativeZoom: 11, maxZoom: 19, bounds: ITALY,
    errorTileUrl: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7' });
  mainGeoLayer = L.layerGroup();
  const shown = new Map(); // url → { d, l }
  let seq = 0, timer = null;
  const loader = (on, html) => { const el = document.getElementById('map-loader'); clearTimeout(loader.t); if (!on) return el.classList.add('hidden');
    loader.t = setTimeout(() => { el.innerHTML = html || '<div class="spinner"></div><span>' + t('map.loading') + '</span>'; el.classList.remove('hidden'); }, html ? 0 : 400); };
  const layerOf = d => L.geoJSON({ type: 'FeatureCollection', features: d.features }, { renderer: canvas, pane: 'streets', style: styleFeature,
    filter: f => activeFilters.has(f.properties.classificazione),
    onEachFeature: (f, l) => { l.bindPopup(() => makePopup(f.properties), { maxWidth: 280 }); l.on('click', routeStreetClick); } });
  function urlsIn(s, w, n, e) {
    const out = [];
    for (let a = Math.floor(s * 10); a <= Math.floor(n * 10); a++) for (let b = Math.floor(w * 10); b <= Math.floor(e * 10); b++) out.push(...(idx.cells.get(a + '_' + b) || []));
    return out;
  }
  /* ── nomi dei comuni sopra i colori: prima i più grandi, mai uno sull'altro ── */
  mapInstance.createPane('names').style.zIndex = 395;
  const labels = new Map(), nameLayer = L.layerGroup().addTo(mapInstance);
  function drawNames() {
    if (!names || !names.list) return;
    const z = mapInstance.getZoom(), taken = [], want = new Set(), b = mapInstance.getBounds().pad(0.25);
    if (z < 14) for (const c of names.list) { // già in ordine di importanza
      if (want.size >= 90) break;
      if (!b.contains([c.lat, c.lng])) continue;
      const big = c.k >= 1e6 ? 3 : c.k >= 2500 ? 2 : c.k >= 600 || z >= 11 ? 1 : 0;
      if (z < 7 && big < 2 || z < 9 && big < 1) continue;
      const p = mapInstance.project([c.lat, c.lng], z), w = c.n.length * (5.6 + big) / 2 + 8, h = 10 + (z < 9 ? 1 : 0);
      if (taken.some(t => Math.abs(t[0] - p.x) < t[2] + w && Math.abs(t[1] - p.y) < t[3] + h)) continue;
      taken.push([p.x, p.y, w, h]); const key = c.id + big; want.add(key);
      if (!labels.has(key)) { const el = document.createElement('span'); el.textContent = c.n;
        labels.set(key, L.marker([c.lat, c.lng], { pane: 'names', interactive: false, keyboard: false, icon: L.divIcon({ className: 'town-name t' + big, html: el, iconSize: [0, 0] }) }).addTo(nameLayer)); }
    }
    for (const [k, m] of labels) if (!want.has(k)) { nameLayer.removeLayer(m); labels.delete(k); }
  }
  const farOn = on => { if (on && activeFilters.size === CLS.length - 1) far.addTo(mapInstance); else far.remove(); };
  async function update() {
    if (typeof NAV !== 'undefined' && NAV.on && !NAV.free) return;
    if (!idx) return;
    const me = ++seq, b = mapInstance.getBounds(), p = 0.012;
    const urls = mapInstance.getZoom() >= NEAR ? urlsIn(b.getSouth() - p, b.getWest() - p, b.getNorth() + p, b.getEast() + p) : null;
    if (!urls || urls.length > MAX_CELLS) { farOn(true); mainGeoLayer.remove(); loader(false); return; }
    if (urls.some(u => !shown.has(u))) loader(true);
    let failed = 0;
    await Promise.all(urls.map(u => shown.has(u) ? 0 : cell(u).then(d => {
      if (me !== seq || shown.has(u)) return;
      const l = layerOf(d); shown.set(u, { d, l }); mainGeoLayer.addLayer(l);
    }, () => { failed++; })));
    if (me !== seq) return;
    loader(false);
    if (failed) showToast(t('it.offline'));
    const keep = new Set(urls); let changed = !allGeoFeatures || keep.size !== update.n; update.n = keep.size;
    // le celle uscite dallo schermo restano finché non sono troppe: tornare indietro è immediato
    if (shown.size > MAX_CELLS) for (const [u, x] of shown) if (!keep.has(u)) { mainGeoLayer.removeLayer(x.l); shown.delete(u); changed = true; }
    if (typeof NAV !== 'undefined' && NAV.on && !NAV.free) return;
    if (!mapInstance.hasLayer(mainGeoLayer)) mainGeoLayer.addTo(mapInstance);
    mainGeoLayer.eachLayer(l => l.setStyle(styleFeature));
    farOn(false);
    if (changed || shown.size !== update.s) { update.s = shown.size; allGeoFeatures = merge([...shown.values()].map(x => x.d)); panel(); }
  }
  function panel() { // filtri ed elenco: quello che c'è sullo schermo
    const counts = {}; currentFeatures = allGeoFeatures.features;
    currentFeatures.forEach(f => { const c = f.properties.classificazione; counts[c] = (counts[c] || 0) + 1; });
    buildFilters(counts);
    const q = document.getElementById('desktop-search').value;
    if (q) filterStreetList(q); else buildStreetList(sortFeatures(currentFeatures, currentSort));
  }
  function redraw() { // filtri cambiati
    for (const x of shown.values()) { mainGeoLayer.removeLayer(x.l); x.l = layerOf(x.d); mainGeoLayer.addLayer(x.l); }
    update();
  }
  const findLayer = id => { for (const x of shown.values()) { const l = x.l.getLayers().find(y => y.feature.properties.id === id); if (l) return l; } return null; };

  /* ── strade per calcolare i percorsi: le celle lungo la linea partenza → tappe → arrivo ── */
  const net = { type: 'FeatureCollection', features: [] };
  let cover = new Set();
  function needed(pts) {
    const out = new Set(), KX = 111.32 * Math.cos(pts[0][1] * Math.PI / 180), KY = 110.54;
    for (let i = 0; i < Math.max(1, pts.length - 1); i++) {
      const a = pts[i], b = pts[i + 1] || a, len = haversine(a, b) / 1000, m = 4 + len * 0.08, n = Math.max(1, Math.ceil(len / 2));
      for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; urlsIn(y - m / KY, x - m / KX, y + m / KY, x + m / KX).forEach(u => out.add(u)); }
    }
    return out;
  }
  async function prep(pts) {
    await init();
    for (let i = 1; i < pts.length; i++) if (haversine(pts[i - 1], pts[i]) > MAX_KM * 1000) throw new Error('far');
    const want = needed(pts), ele = SALITE.load(pts); // altitudini (salite.js), in parallelo alle strade
    if (routeGraph && [...want].every(u => cover.has(u))) { await ele; return; }
    const res = await Promise.allSettled([...want].map(cell)), ok = res.filter(r => r.status === 'fulfilled').map(r => r.value);
    if (!ok.length && want.size) throw new Error('offline');
    if (ok.length < want.size) showToast(t('it.offline'));
    const at = i => i === null ? null : routeGraph.coords[i], old = [at(routeStart), at(routeEnd), routeVia.map(v => at(v.nid))];
    net.features = merge(ok).features; net.v = (net.v || 0) + 1;
    routeExtra = { add: ok.flatMap(d => d.add), ow: ok.flatMap(d => d.ow) };
    await ele;
    routeGraph = buildRouteGraph(); SALITE.apply(routeGraph);
    cover = new Set([...want].filter((u, i) => res[i].status === 'fulfilled'));
    const again = c => c && nearestNode(routeGraph, c[0], c[1]); // i numeri dei nodi cambiano: si ritrovano per coordinate
    if (old[0]) routeStart = again(old[0]); if (old[1]) routeEnd = again(old[1]); routeVia.forEach((v, i) => { v.nid = again(old[2][i]); });
  }

  /* ── luoghi ── */
  const nearCurated = (lat, lng, r) => Object.keys(CURATED).find(k => haversine([lng, lat], [CITY_CENTERS[k][1], CITY_CENTERS[k][0]]) < (r || CURATED[k]));
  function place(lat, lng) { // nome del comune, per le segnalazioni: quello della strada più vicina, altrimenti dal riquadro
    let best = null, bd = 0.005 ** 2; const cz = Math.cos(lat * Math.PI / 180);
    for (const f of (allGeoFeatures ? allGeoFeatures.features : []).concat(net.features)) for (const l of f.geometry.coordinates) for (const p of l) {
      const x = (p[0] - lng) * cz, y = p[1] - lat, q = x * x + y * y; if (q < bd) { bd = q; best = f.properties; }
    }
    if (best) return { ROM: 'Roma', NAP: 'Napoli', BOL: 'Bologna', MIL: 'Milano' }[best.id.slice(3, 6)] || best.quartiere;
    const d = c => haversine([lng, lat], [c.lng, c.lat]), k = nearCurated(lat, lng);
    const c = ((towns && towns.list) || []).filter(c => c.b && lat >= c.b[0] && lng >= c.b[1] && lat <= c.b[2] && lng <= c.b[3]).sort((a, b) => d(a) - d(b))[0];
    if (k && (!c || d(c) > d({ lat: CITY_CENTERS[k][0], lng: CITY_CENTERS[k][1] }) / 2)) return CITIES[k].label;
    return c ? c.n : '';
  }
  async function findTowns(q) {
    await loadTowns(); const s = normName(q); if (s.length < 2) return [];
    return towns.list.filter(c => c.q.startsWith(s)).sort((a, b) => (b.q === s) - (a.q === s) || b.k - a.k).slice(0, 4);
  }
  const goTown = c => mapInstance.setView([c.lat, c.lng], 14);

  /* ── avvio: ultima zona guardata, altrimenti tutta l'Italia; poi il GPS ── */
  function start() {
    mapInstance.setMinZoom(5);
    let v = null; try { v = JSON.parse(localStorage.getItem('ssView')); } catch (e) {}
    if (v && v.length === 3 && v.every(Number.isFinite) && ITALY.contains([v[0], v[1]])) mapInstance.setView([v[0], v[1]], v[2], { animate: false });
    else mapInstance.fitBounds([[36.6, 6.7], [47.05, 18.5]], { animate: false });
    farOn(true);
    mapInstance.on('moveend', () => {
      clearTimeout(timer); timer = setTimeout(update, 120); drawNames();
      if (!NAV.on) { const c = mapInstance.getCenter(); localStorage.setItem('ssView', JSON.stringify([+c.lat.toFixed(4), +c.lng.toFixed(4), mapInstance.getZoom()])); }
    });
    buildFilters({}); loader(false); loadNames().then(drawNames).catch(() => {});
    document.getElementById('street-list').innerHTML = `<div class="no-geom-note">${t('it.zoom')}</div>`;
    init().then(i => {
      document.getElementById('stat-total').textContent = i.streets.toLocaleString(LANG === 'en' ? 'en-GB' : 'it-IT');
      document.getElementById('stat-verified').textContent = i.verified;
      document.getElementById('no-geom-note').textContent = t('meta.updated', { d: new Date(i.date + 'T12:00:00').toLocaleDateString(LANG === 'en' ? 'en-GB' : 'it-IT') });
      update(); setTimeout(() => loadTowns().catch(() => {}), 1500);
    }).catch(() => loader(true, `<span style="color:#e53935">${t('it.offline')}</span>`));
    geolocateOnLoad();
  }
  addEventListener('DOMContentLoaded', start);
  return { decode, prep, net, update, redraw, findLayer, place, findTowns, goTown, nearCurated, MAX_KM, bounds: ITALY };
})();
