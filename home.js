/* home.js — schermata iniziale stile Waze: "Dove vai?" in basso con Casa/Lavoro/recenti, menu ☰ su telefono.
   Casa e Lavoro restano solo sul dispositivo (localStorage.ssPlaces), mai inviati. */
Object.assign(I18N.it, {
  'home.where': 'Dove vai?', 'home.home': 'Casa', 'home.work': 'Lavoro', 'home.menu': 'Menu', 'home.pick': 'Scegli sulla mappa',
  'home.setHome': 'Dove abiti?', 'home.setWork': 'Dove lavori?', 'home.edit': 'Modifica {x}', 'home.saved': '{x} salvato su questo telefono',
  'home.tapMap': 'Tocca il punto sulla mappa', 'home.arr': 'arrivo {h}',
});
Object.assign(I18N.en, {
  'home.where': 'Where to?', 'home.home': 'Home', 'home.work': 'Work', 'home.menu': 'Menu', 'home.pick': 'Choose on the map',
  'home.setHome': 'Where do you live?', 'home.setWork': 'Where do you work?', 'home.edit': 'Edit {x}', 'home.saved': '{x} saved on this phone',
  'home.tapMap': 'Tap the spot on the map', 'home.arr': 'arrive {h}',
});
const PLACES = { home: '🏠', work: '💼' };
let savePlace = null; // 'home' | 'work' mentre si sceglie l'indirizzo da salvare
const placesGet = () => { try { return JSON.parse(localStorage.getItem('ssPlaces')) || {}; } catch (e) { return {}; } };
const placeFeature = p => { const f = { properties: { nome: p.n }, geometry: { type: 'Point', coordinates: p.c } }; f.exact = p.e; return f; };

(() => {
  const st = document.createElement('style');
  st.textContent = `
  .home-bar, .home-menu { display: none; }
  #route-ask.waiting > :not(.route-msg) { display: none !important; }
  .home-chips { display: flex; gap: 8px; margin-top: 10px; }
  .home-chips button { flex: 1 1 0; min-width: 0; min-height: 44px; border: 0; border-radius: 12px; background: #EDE8DF; color: #2E2820; font: 600 .88rem Inter, sans-serif; padding: 0 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
  .home-chips button.unset { opacity: .75; } .home-chips button.edit { flex: 0 0 40px; padding: 0; margin-left: -4px; }
  body:has(.route-panel.ask) :is(.map-legend, .live-btn) { display: none; }
  @media (max-width: 360px) { .home-chips button { font-size: .8rem; padding: 0 4px; } }
  .home-pick { display: block; width: 100%; margin-top: 8px; min-height: 44px; border: 0; background: transparent; color: #1A73E8; font: 600 .92rem Inter, sans-serif; cursor: pointer; text-align: left; }
  .route-title small { font-weight: 500; font-size: .8rem; opacity: .7; margin-left: 6px; }
  @media (max-width: 600px) {
    body.home-map:not(.menu-open) :is(header, .tab-nav, #mobile-toolbar) { display: none !important; }
    #map .leaflet-control-zoom, #map .btn-route-big { display: none !important; }
    #map .map-legend { top: 64px; }
    body.home-map:not(.route-mode):not(.nav-mode) .home-menu { display: block; position: absolute; top: 10px; left: 10px; z-index: 1000; width: 46px; height: 46px; border: 0; border-radius: 50%; background: #F7F2EA; color: #2E2820; font-size: 1.25rem; line-height: 1; box-shadow: 0 2px 8px rgba(0,0,0,.25); cursor: pointer; }
    body.home-map:not(.route-mode):not(.nav-mode) .home-bar { display: block; position: absolute; left: 0; right: 0; bottom: 0; z-index: 1000; background: #F7F2EA; color: #2E2820; border-radius: 20px 20px 0 0; padding: 14px 14px calc(env(safe-area-inset-bottom, 0px) + 14px); box-shadow: 0 -4px 20px rgba(0,0,0,.18); }
    body.home-map:not(.route-mode) #map .leaflet-control-attribution { margin-bottom: calc(env(safe-area-inset-bottom, 0px) + 132px); font-size: 9px; }
    body:has(.leaflet-popup) .home-bar { visibility: hidden; }
    .home-go { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 54px; border: 0; border-radius: 27px; background: #27AE60; color: #fff; font: 700 1.15rem Inter, sans-serif; padding: 0 20px; cursor: pointer; }
    body.home-map:not(.route-mode):not(.nav-mode) #map .btn-geolocate { top: auto; bottom: calc(env(safe-area-inset-bottom, 0px) + 170px); right: 12px; width: 46px; height: 46px; }
    body.home-map:not(.route-mode):not(.nav-mode) #map .live-btn { top: auto !important; bottom: calc(env(safe-area-inset-bottom, 0px) + 226px); right: 9px; width: 52px; height: 52px; font-size: 1.4rem; }
    /* ricerca a tutto schermo: la tastiera copre la metà bassa */
    .route-panel.ask { left: 0; right: 0; top: 0; bottom: 0; transform: none; width: 100%; max-height: none; border-radius: 0; padding: calc(env(safe-area-inset-top, 0px) + 14px) 16px 16px; }
    .route-panel.ask.pick { bottom: auto; border-radius: 0 0 16px 16px; }
    .route-panel.ask.pick #route-ask > :not(.route-msg) { display: none !important; }
    .route-panel.ask .route-sugg { max-height: none; overflow: visible; }
    .route-panel:not(.ask) { left: 0; right: 0; bottom: 0; transform: none; width: 100%; border-radius: 20px 20px 0 0; padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 12px); }
  }
  @media (min-width: 601px) { .home-pick { display: none; } }
  @media (prefers-color-scheme: dark) { .map-legend i { box-shadow: 0 0 0 1px #8A8378; } .route-panel .route-from { color: #CFC5B8; } .route-from button { color: #8AB4F8; } .route-panel .route-sum { filter: brightness(1.55); }
    .home-chips button { background: #3A3530; color: #EDE8DF; } .home-pick { color: #8AB4F8; }
    @media (max-width: 600px) { body.home-map:not(.route-mode):not(.nav-mode) :is(.home-bar, .home-menu) { background: #252119; color: #EDE8DF; } } }`;
  document.head.appendChild(st);
  const map = document.getElementById('map');
  map.insertAdjacentHTML('beforeend', `<button class="home-menu" id="home-menu" onclick="homeMenu()" aria-label="${t('home.menu')}" aria-expanded="false">&#9776;</button>
    <div class="home-bar" id="home-bar"><button class="home-go" id="home-go" onclick="homeSearch()"><span aria-hidden="true">&#128269;</span>${t('home.where')}</button><div class="home-chips" id="home-chips"></div></div>`);
  document.getElementById('route-input').insertAdjacentHTML('afterend', '<div class="home-chips" id="ask-chips"></div>');
  document.getElementById('route-sugg').insertAdjacentHTML('afterend', `<button class="home-pick" onclick="homePick()">&#128204; ${t('home.pick')}</button>`);
  L.DomEvent.disableClickPropagation(document.getElementById('home-bar')); L.DomEvent.disableClickPropagation(document.getElementById('home-menu'));
  document.body.classList.toggle('home-map', document.getElementById('view-mappa').classList.contains('active'));
  homeChips();
  setTimeout(() => mapInstance.invalidateSize(), 0);
})();

function homeMenu(force) {
  const on = document.body.classList.toggle('menu-open', force), b = document.getElementById('home-menu');
  b.innerHTML = on ? '&#10005;' : '&#9776;'; b.setAttribute('aria-expanded', on);
  mapInstance.invalidateSize({ pan: false });
}
function homeView(name) { // chiamata da switchView: le altre schede tengono l'intestazione, la mappa no
  document.body.classList.toggle('home-map', name === 'mappa');
  homeMenu(false);
}
function homeChips() {
  const p = placesGet(), last = routeRecentGet().find(r => r.city === currentCity && !Object.values(p).some(x => x.n === r.n));
  const chip = k => `<button class="${p[k] ? '' : 'unset'}" onclick="homePlace('${k}')">${PLACES[k]} ${t('home.' + k)}</button>`;
  document.getElementById('home-chips').innerHTML = chip('home') + chip('work') + (last ? '<button id="home-last"></button>' : '');
  if (last) { const b = document.getElementById('home-last'); b.textContent = '🕘 ' + last.n; b.onclick = () => homeGo(last); }
  document.getElementById('ask-chips').innerHTML = savePlace ? '' : Object.keys(PLACES).map(k => chip(k) +
    (p[k] ? `<button class="edit" onclick="homePlace('${k}', true)" aria-label="${t('home.edit', { x: t('home.' + k) })}">&#9998;</button>` : '')).join('');
}
function homeSearch() { savePlace = null; toggleRouteMode(true); document.getElementById('route-input').focus(); }
function homeGo(p) { // un tocco: posizione → percorso, senza passare dalla ricerca
  savePlace = null;
  if (!routeMode) toggleRouteMode(true);
  if (routeStart !== null) return routeToFeature(placeFeature(p), p.e);
  routePendingDest = placeFeature(p); homeAsk();
}
function homePlace(k, edit) {
  const p = placesGet()[k];
  if (p && !edit) return homeGo(p);
  if (!routeMode) toggleRouteMode(true);
  savePlace = k; homeAsk(); homeChips();
  document.getElementById('route-input').value = ''; document.getElementById('route-sugg').innerHTML = '';
  document.getElementById('route-input').focus();
}
function homeSave(nome, c, exact) {
  const p = placesGet(), k = savePlace; savePlace = null;
  p[k] = { n: nome, c, e: exact || null }; localStorage.setItem('ssPlaces', JSON.stringify(p));
  showToast(t('home.saved', { x: t('home.' + k) })); homeChips();
}
function homePick() { document.getElementById('route-input').blur(); document.getElementById('route-panel').classList.add('pick'); routeMsg('home.tapMap'); }
// stato del pannello: ricerca a tutto schermo, oppure foglio in basso mentre si cerca la posizione / si mostra il percorso
function homeAsk() {
  const panel = document.getElementById('route-panel'), ask = routeMode && (routeCur === null || routeAdding) && !routePendingDest;
  panel.classList.toggle('ask', ask); panel.classList.remove('pick');
  document.getElementById('route-ask').classList.toggle('waiting', !!routePendingDest);
  if (savePlace || routeAdding) {
    document.querySelector('#route-panel .route-title').textContent = t(savePlace === 'home' ? 'home.setHome' : savePlace ? 'home.setWork' : 'stop.title');
    document.getElementById('route-from').style.display = 'none';
  }
}
const homeArrive = min => t('home.arr', { h: new Date(Date.now() + min * 60000).toLocaleTimeString(LANG === 'en' ? 'en-GB' : 'it-IT', { hour: '2-digit', minute: '2-digit' }) });
