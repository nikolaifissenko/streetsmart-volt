const CACHE_NAME = 'streetsmart-v71';
const ASSETS = [
  './',
  './index.html',
  './lang.js',
  './nav.js',
  './salite.js',
  './italia.js',
  './live.js',
  './trip.js',
  './home.js',
  './civici.js',
  './manifest.json',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://fonts.googleapis.com/css2?family=EB+Garamond:wght@700&family=Inter:wght@300;400;500;600;700&display=swap',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS.map(u => u[0] === '.' ? new Request(u, { cache: 'reload' }) : u))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (/cloudflareinsights\.com|photon\.komoot\.io|nominatim\.openstreetmap\.org/.test(e.request.url)) return;
  const own = new URL(e.request.url).origin === location.origin, page = e.request.mode === 'navigate';
  // gli script si riconvalidano sempre: niente index nuovo con nav.js vecchio dalla cache del browser
  const net = fetch(e.request, own && !page && /\.js$/.test(new URL(e.request.url).pathname) ? { cache: 'no-cache' } : undefined).then(res => {
    // solo risposte buone: prima un errore 404/500 sostituiva la copia valida
    if (res.status === 200 || res.type === 'opaque') { const clone = res.clone(); e.waitUntil(caches.open(CACHE_NAME).then(c => c.put(e.request, clone)).catch(() => {})); }
    return res;
  });
  const saved = () => caches.match(e.request, { ignoreSearch: page });
  // campo debole: dopo 4 s si usa la copia salvata, se c'è, invece di restare a schermo bianco
  const slow = own ? new Promise(r => setTimeout(r, 4000)).then(saved).then(c => c || net) : net;
  e.respondWith(Promise.race([net, slow]).catch(() => saved().then(c => c || Response.error())));
});
