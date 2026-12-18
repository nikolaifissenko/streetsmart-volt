// Statistiche visite: Cloudflare Web Analytics (gratis, senza cookie, niente banner).
// Per attivarle incollare tra gli apici il token del sito
// (dash.cloudflare.com → Analytics & Logs → Web Analytics → Add a site).
// Vuoto = nessuna statistica, nessuna richiesta esterna.
(function () {
  var TOKEN = '';
  if (!TOKEN) return;
  var s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token: TOKEN }));
  document.head.appendChild(s);
})();
