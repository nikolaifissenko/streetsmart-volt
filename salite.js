/* salite.js — altitudini per i percorsi. Fonte: Terrain Tiles su AWS Open Data (in Italia EU-DEM di Copernicus, 25 m), senza chiave.
   Si scaricano solo i riquadri lungo il tragitto. Se non arrivano, il percorso si calcola lo stesso, come se fosse in piano.
   Ogni arco del grafo riceve e[6] = metri di salita "pesati" (oltre il 6% contano di più) , e[7] = metri di salita reali,
   e[8] = salita pesata sulla pendenza, per scegliere la strada. */
const SALITE = (() => {
  const URL_ = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/', S = 256, tiles = new Map();
  let queue = Promise.resolve(); // un caricamento alla volta: uno vecchio e più piccolo non deve sostituire quello nuovo
  let M = null; // mosaico attuale { z, x0, y0, w, h, a, want }
  const px = (lng, z) => (lng + 180) / 360 * 2 ** z * S;
  const py = (lat, z) => { const s = Math.sin(lat * Math.PI / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 2 ** z * S; };
  function tile(k) {
    let p = tiles.get(k);
    if (!p) {
      p = fetch(URL_ + k + '.png').then(r => { if (!r.ok) throw 0; return r.blob(); })
        .then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })).then(im => {
          const c = document.createElement('canvas'); c.width = c.height = S;
          const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
          const d = x.getImageData(0, 0, S, S).data, a = new Float32Array(S * S);
          for (let i = 0; i < a.length; i++) a[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
          return a;
        });
      p.catch(() => tiles.delete(k)); tiles.set(k, p);
      if (tiles.size > 60) tiles.delete(tiles.keys().next().value);
    }
    return p;
  }
  function ground(a, w, h) { // i dati contengono anche i palazzi: prima il minimo 3×3 (toglie i tetti), poi la media 5×5
    const pass = (src, n, m, sn, sm, R, low) => { const o = new Float32Array(src.length);
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { let s = low ? Infinity : 0, k = 0;
        for (let q = Math.max(0, i - R); q <= Math.min(n - 1, i + R); q++) { const v = src[q * sn + j * sm]; if (v === v) { s = low ? Math.min(s, v) : s + v; k++; } }
        o[i * sn + j * sm] = k ? (low ? s : s / k) : NaN; }
      return o; };
    const both = (x, R, low) => pass(pass(x, w, h, 1, w, R, low), h, w, w, 1, R, low);
    return both(both(a, 1, true), 2, false);
  }
  async function build(pts) {
    let len = 0; for (let i = 1; i < pts.length; i++) len += haversine(pts[i - 1], pts[i]) / 1000;
    const z = len > 25 ? 11 : 12, want = new Set();
    for (let i = 0; i < Math.max(1, pts.length - 1); i++) {
      const a = pts[i], b = pts[i + 1] || a, n = Math.max(1, Math.ceil(haversine(a, b) / 1000)), m = 1.2 + haversine(a, b) / 1000 * 0.06;
      for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n, dx = m / (111.32 * Math.cos(y * Math.PI / 180)), dy = m / 110.54;
        for (let tx = Math.floor(px(x - dx, z) / S); tx <= Math.floor(px(x + dx, z) / S); tx++)
          for (let ty = Math.floor(py(y + dy, z) / S); ty <= Math.floor(py(y - dy, z) / S); ty++) want.add(`${z}/${tx}/${ty}`); }
    }
    if (M && [...want].every(k => M.want.has(k))) return;
    const T = [...want].map(k => k.split('/').map(Number)), xs = T.map(q => q[1]), ys = T.map(q => q[2]);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), w = (Math.max(...xs) - x0 + 1) * S, h = (Math.max(...ys) - y0 + 1) * S, a = new Float32Array(w * h).fill(NaN), got = new Set();
    await Promise.all(T.map(([, tx, ty]) => tile(`${z}/${tx}/${ty}`).then(d => { got.add(`${z}/${tx}/${ty}`);
      for (let r = 0; r < S; r++) a.set(d.subarray(r * S, r * S + S), ((ty - y0) * S + r) * w + (tx - x0) * S); }, () => {})));
    if (got.size) M = { z, x0: x0 * S, y0: y0 * S, w, h, a: ground(a, w, h), want: got };
  }
  function at(lng, lat) { // interpolazione bilineare; NaN fuori dai riquadri
    const x = px(lng, M.z) - M.x0 - 0.5, y = py(lat, M.z) - M.y0 - 0.5, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    if (i < 0 || j < 0 || i >= M.w - 1 || j >= M.h - 1) return NaN;
    const k = j * M.w + i, a = M.a;
    return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + M.w] * (1 - u) + a[k + M.w + 1] * u) * v;
  }
  // su ponti e gallerie l'altitudine del terreno non è quella della strada
  const FLAT = /^(ponte|viadotto|cavalcavia|galleria|traforo|sottopass|sottovia|sovrappass|tunnel)/i;
  const STEEP = 25; // scelta della strada: oltre il 4% ogni metro di salita pesa sempre di più (10% = 2,5 volte): meglio lunga e dolce
  function apply(G) {
    if (!M || !G || G.ele === M) return;
    G.ele = M; const H = Float32Array.from(G.coords, c => at(c[0], c[1]));
    G.adj.forEach((l, a) => l.forEach(e => {
      const len = e[1], n = Math.max(1, Math.round(len / 60)), A = G.coords[a], B = G.coords[e[0]]; let c = 0, up = 0, st = 0;
      if (!FLAT.test(e[4] || '')) for (let k = 0, h = H[a]; k < n; k++) {
        const q = k === n - 1 ? H[e[0]] : at(A[0] + (B[0] - A[0]) * (k + 1) / n, A[1] + (B[1] - A[1]) * (k + 1) / n), dz = q - h, g = dz / (len / n), d = dz - 0.007 * len / n; h = q;
        if (d > 0) { up += d; c += d * (1 + Math.max(0, Math.min(g, 0.2) - 0.06) * 10); st += d * (1 + Math.max(0, Math.min(g, 0.2) - 0.04) * STEEP); } // sotto lo 0,7% è rumore dei dati
      }
      if (c !== c || H[a] !== H[a] || H[e[0]] !== H[e[0]]) { c = up = 0; st = len * 0.03; } // altitudine ignota: non va scambiata per pianura
      e[6] = c; e[7] = up; e[8] = st;
    }));
  }
  // mai più di 5 s di attesa: se i dati arrivano dopo valgono dal calcolo successivo
  function load(pts) {
    const p = queue = queue.then(() => build(pts)).then(() => apply(routeGraph)).catch(() => {});
    return Promise.race([p, new Promise(r => setTimeout(r, 5000))]);
  }
  // un metro di salita costa quanto K metri in piano (stime: gambe, motore, bambini a bordo)
  const K = () => routeVehicle === 'ebike' ? 6 : routeVehicle === 'mono' ? 10 : withKids() ? 30 : 20;
  // nella SCELTA della strada la bici senza motore evita le salite più di quanto costino in minuti (richiesta di Nikolai)
  const KR = () => routeVehicle === 'bici' ? 3 * K() : K();
  return { load, apply, K, KR, at: (lng, lat) => M ? at(lng, lat) : NaN };
})();
