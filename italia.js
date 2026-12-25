/* italia.js — tutti i comuni d'Italia già mappati (dati: scripts/italia.py, cartella italia/).
   Carica solo le celle da 0,1° attorno al comune scelto: strade dei comuni vicini comprese, così i
   percorsi attraversano i confini. Usa i globali di index.html: CITIES, LANG, loadCity, esc, haversine. */
const ITALIA = (() => {
  const T = LANG === 'en'
    ? { title: 'Choose your town', ph: 'Town name…', none: 'Not mapped yet. We add new provinces every day.', streets: 'streets', close: 'Close', here: 'You are in {c}: showing its streets', done: '{p} provinces out of 110 mapped. Automatic classification from OpenStreetMap: ride with care.' }
    : { title: 'Scegli il tuo comune', ph: 'Nome del comune…', none: 'Non ancora mappato. Aggiungiamo nuove province ogni giorno.', streets: 'strade', close: 'Chiudi', here: 'Sei a {c}: ecco le sue strade', done: '{p} province su 110 mappate. Classificazione automatica da OpenStreetMap: pedala con attenzione.' };
  const CLS = ['', 'verde', 'blu', 'giallo', 'rosso', 'nero'];
  let ready = null;
  const init = () => ready || (ready = Promise.all(['index', 'comuni'].map(f => fetchJsonWithRetry('./italia/' + f + '.json')))
    .then(([index, comuni]) => ({ index, comuni })).catch(e => { ready = null; throw e; }));

  function decode(s) {
    const out = []; let i = 0, la = 0, lo = 0;
    const num = () => { let b, sh = 0, r = 0; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; };
    while (i < s.length) { la += num(); lo += num(); out.push([lo / 1e5, la / 1e5]); }
    return out;
  }

  // una strada divisa tra più celle torna una sola feature
  function unpack(cells) {
    const by = new Map();
    cells.forEach(d => d.s.forEach(([sid, nome, score, n, lanes, lines, ow, nb, nt]) => {
      let f = by.get(sid);
      if (!f) by.set(sid, f = { type: 'Feature', properties: { id: 'SS-' + sid, nome, quartiere: d.c[sid.slice(0, 6)], classificazione: CLS[score],
        score, note: d.n[n], n_corsie: String(lanes), n_testimonianze: String(nt || 0), ow: [], nb: [] }, geometry: { type: 'MultiLineString', coordinates: [] } });
      lines.forEach((l, i) => { f.geometry.coordinates.push(decode(l)); f.properties.ow.push(ow ? ow[i] : 0); f.properties.nb.push(nb ? nb[i] : 0); });
    }));
    return [...by.values()];
  }

  async function features(city) {
    const { index } = await init(), [s, w, n, e] = city.bbox, want = new Set();
    for (let a = Math.floor(s * 10); a <= Math.floor(n * 10); a++) for (let b = Math.floor(w * 10); b <= Math.floor(e * 10); b++) want.add(a + '_' + b);
    const urls = Object.entries(index).flatMap(([p, d]) => d.celle.filter(c => want.has(c)).map(c => `./italia/${p}/${c}.json`));
    const res = await Promise.allSettled(urls.map(u => fetchJsonWithRetry(u)));
    const ok = res.filter(r => r.status === 'fulfilled').map(r => r.value);
    if (!ok.length) throw new Error(t('map.noZonesLoaded'));
    if (ok.length < res.length) showToast(t('toast.tilesFailed', { n: res.length - ok.length }));
    return unpack(ok);
  }

  function choose(c, index) {
    const key = 'it' + c[4];
    if (!CITIES[key]) {
      CITIES[key] = { label: c[0], istat: c[4], bbox: c[6], updated: index[c[1]].data, zoneLabel: '', hasZoneStats: false, communityFeatures: true };
      const o = document.createElement('option'); o.value = key; o.textContent = c[0];
      const sel = document.getElementById('city-select'); sel.insertBefore(o, sel.querySelector('[value="altro"]'));
    }
    close(); loadCity(key);
  }

  const close = () => { const d = document.getElementById('italia-pick'); if (d) d.remove(); };
  async function open() {
    close();
    const d = document.createElement('div');
    d.id = 'italia-pick'; d.className = 'welcome'; d.style.display = 'flex';
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = `<div class="welcome-card it-card"><h2>${T.title}</h2><input id="italia-q" type="search" autocomplete="off" placeholder="${T.ph}" aria-label="${T.title}"><div id="italia-res"></div><p id="italia-note"></p><button id="italia-x">${T.close}</button></div>`;
    d.onclick = e => { if (e.target === d || e.target.id === 'italia-x') close(); };
    document.body.appendChild(d);
    const q = d.querySelector('#italia-q'), box = d.querySelector('#italia-res'); q.focus();
    let data;
    try { data = await init(); } catch (e) { box.textContent = t('map.error', { msg: e.message }); return; }
    d.querySelector('#italia-note').textContent = T.done.replace('{p}', Object.keys(data.index).length);
    const show = () => {
      const s = normName(q.value); box.innerHTML = '';
      if (s.length < 2) return;
      const hit = data.comuni.map(c => [c, normName(c[0])]).filter(([, n]) => n.startsWith(s) || n.includes(' ' + s))
        .sort((a, b) => (b[1] === s) - (a[1] === s) || b[1].startsWith(s) - a[1].startsWith(s) || b[0][5] - a[0][5]).slice(0, 6);
      if (!hit.length) box.textContent = T.none;
      hit.forEach(([c]) => { const b = document.createElement('button'); b.className = 'it-hit';
        b.innerHTML = `${esc(c[0])}<small>${esc(data.index[c[1]].nome)} · ${c[5].toLocaleString()} ${T.streets}</small>`;
        b.onclick = () => choose(c, data.index); box.appendChild(b); });
    };
    q.oninput = show;
    q.onkeydown = e => { if (e.key === 'Enter') { const b = box.querySelector('button'); if (b) b.click(); } };
  }

  // GPS fuori da Roma: passa da solo al comune giusto, se è mappato. true = città cambiata
  async function auto(lat, lng) {
    if (Object.values(CITY_CENTERS).some(([a, b]) => haversine([lng, lat], [b, a]) < 12000)) return false;
    const { index, comuni } = await init();
    const c = comuni.filter(({ 6: [s, w, n, e] }) => lat >= s && lat <= n && lng >= w && lng <= e)
      .sort((a, b) => haversine([lng, lat], [a[3], a[2]]) - haversine([lng, lat], [b[3], b[2]]))[0];
    if (!c || currentCity !== 'roma' || routeMode) return false;
    choose(c, index); showToast(T.here.replace('{c}', c[0]));
    return true;
  }
  return { open, features, auto, decode };
})();
