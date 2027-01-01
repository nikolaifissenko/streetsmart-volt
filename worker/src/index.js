/**
 * StreetSmart commercial API — Cloudflare Worker.
 *
 * Gates a bulk/filterable export of the street dataset behind an API key,
 * for paying licensees. The public PWA keeps reading the unauthenticated
 * per-municipio tiles directly from GitHub Pages; this Worker just adds
 * auth + query filtering + a single combined response on top of the same
 * tiles, so the data behind the paid tier is always in sync with the map.
 */

const TILES_BASE = 'https://streetsmartnav.com/tiles';
const CACHE_TTL_SECONDS = 300;

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'X-API-Key, Authorization, Content-Type',
  };
}

function jsonResponse(body, status, extraHeaders) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(),
      ...(extraHeaders || {}),
    },
  });
}

function extractApiKey(request) {
  const headerKey = request.headers.get('X-API-Key');
  if (headerKey) return headerKey.trim();
  const auth = request.headers.get('Authorization') || '';
  const match = auth.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

function isValidKey(key, env) {
  if (!key || !env.API_KEYS) return false;
  const validKeys = env.API_KEYS.split(',').map((k) => k.trim()).filter(Boolean);
  return validKeys.includes(key);
}

function parseCsvParam(value) {
  if (!value) return null;
  return new Set(value.split(',').map((v) => v.trim()).filter(Boolean));
}

function parseBbox(value) {
  if (!value) return null;
  const parts = value.split(',').map(Number);
  if (parts.length !== 4 || parts.some(Number.isNaN)) return null;
  const [minLon, minLat, maxLon, maxLat] = parts;
  return { minLon, minLat, maxLon, maxLat };
}

function geometryIntersectsBbox(geometry, bbox) {
  if (!geometry) return false;
  const coordSets =
    geometry.type === 'LineString' ? [geometry.coordinates] : geometry.coordinates;
  for (const line of coordSets) {
    for (const [lon, lat] of line) {
      if (lon >= bbox.minLon && lon <= bbox.maxLon && lat >= bbox.minLat && lat <= bbox.maxLat) {
        return true;
      }
    }
  }
  return false;
}

async function fetchTileIndex() {
  const res = await fetch(`${TILES_BASE}/index.json`, { cf: { cacheTtl: CACHE_TTL_SECONDS, cacheEverything: true } });
  if (!res.ok) throw new Error(`tile index fetch failed: HTTP ${res.status}`);
  return res.json();
}

async function fetchTile(slug) {
  const res = await fetch(`${TILES_BASE}/municipio-${encodeURIComponent(slug)}.geojson`, {
    cf: { cacheTtl: CACHE_TTL_SECONDS, cacheEverything: true },
  });
  if (!res.ok) throw new Error(`tile fetch failed for ${slug}: HTTP ${res.status}`);
  return res.json();
}

async function handleStreets(request, env) {
  const key = extractApiKey(request);
  if (!isValidKey(key, env)) {
    return jsonResponse({ error: 'missing or invalid API key' }, 401);
  }

  const url = new URL(request.url);
  const municipioFilter = parseCsvParam(url.searchParams.get('municipio'));
  const classFilter = parseCsvParam(url.searchParams.get('classificazione'));
  const bbox = parseBbox(url.searchParams.get('bbox'));
  if (url.searchParams.has('bbox') && !bbox) {
    return jsonResponse({ error: 'bbox must be "minLon,minLat,maxLon,maxLat"' }, 400);
  }

  let slugs;
  try {
    slugs = await fetchTileIndex();
  } catch (err) {
    return jsonResponse({ error: 'upstream data unavailable', detail: err.message }, 502);
  }
  if (municipioFilter) {
    slugs = slugs.filter((s) => municipioFilter.has(s));
  }

  let tiles;
  try {
    tiles = await Promise.all(slugs.map(fetchTile));
  } catch (err) {
    return jsonResponse({ error: 'upstream data unavailable', detail: err.message }, 502);
  }

  let features = tiles.flatMap((t) => t.features);
  if (classFilter) {
    features = features.filter((f) => classFilter.has(f.properties.classificazione));
  }
  if (bbox) {
    features = features.filter((f) => geometryIntersectsBbox(f.geometry, bbox));
  }

  const body = { type: 'FeatureCollection', features };
  return jsonResponse(body, 200, {
    'Cache-Control': `private, max-age=${CACHE_TTL_SECONDS}`,
  });
}

// Anonymous usage counter (no personal data: only event, city, month). The PWA sends
// navigator.sendBeacon(<worker>/hit, '{"ev":"route","city":"roma"}') when a route is computed.
// Needs a KV namespace bound as STATS (Cloudflare dashboard → Worker → Settings → Bindings);
// without it /hit is a no-op. Counts are read with GET /stats (same API key as /streets).
const HIT_EVENTS = ['route', 'nav'];
const HIT_CITIES = ['roma', 'napoli', 'bologna', 'milano', 'tutte'];

async function handleHit(request, env) {
  if (!env.STATS) return new Response(null, { status: 204, headers: corsHeaders() });
  let body = {};
  try { body = JSON.parse(await request.text()); } catch (e) { /* ignore */ }
  if (!HIT_EVENTS.includes(body.ev)) return jsonResponse({ error: 'bad event' }, 400);
  const city = HIT_CITIES.includes(body.city) ? body.city : 'altro';
  const key = `${body.ev}:${city}:${new Date().toISOString().slice(0, 7)}`;
  const n = parseInt((await env.STATS.get(key)) || '0', 10) + 1; // not atomic: fine at this volume
  await env.STATS.put(key, String(n));
  return new Response(null, { status: 204, headers: corsHeaders() });
}

async function handleStats(request, env) {
  if (!isValidKey(extractApiKey(request), env)) return jsonResponse({ error: 'invalid or missing API key' }, 401);
  if (!env.STATS) return jsonResponse({ error: 'STATS binding missing' }, 500);
  const out = {};
  let cursor;
  do {
    const page = await env.STATS.list({ cursor });
    for (const k of page.keys) if (HIT_EVENTS.includes(k.name.split(':')[0])) out[k.name] = parseInt((await env.STATS.get(k.name)) || '0', 10);
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  return jsonResponse(out, 200);
}

// Live reports (pothole, roadworks, car on bike lane, obstacle): public, anonymous, always expiring.
// One KV value per 0.5-degree cell (`live:<cell>`), in the same STATS namespace. They never change street colours.
// No personal data: `v` holds short hashes (IP + day + secret salt, not reversible) used only to stop double votes.
const LIVE_TTL = { buca: 30 * 86400, cantiere: 14 * 86400, auto: 2 * 3600, ostacolo: 86400 }; // seconds
const LIVE_MAX_PER_HOUR = 15;
const LIVE_MAX_PER_CELL = 500;
const liveCell = (lat, lng) => `${Math.floor(lat * 2)}_${Math.floor(lng * 2)}`;
const livePublic = ({ v, no, ...r }) => r;

async function liveRead(env, cell) {
  const now = Date.now() / 1000;
  return ((await env.STATS.get(`live:${cell}`, 'json')) || []).filter((r) => r.exp > now);
}

async function liveWrite(env, cell, list) {
  if (!list.length) return env.STATS.delete(`live:${cell}`);
  const ttl = Math.max(60, Math.ceil(Math.max(...list.map((r) => r.exp)) - Date.now() / 1000));
  return env.STATS.put(`live:${cell}`, JSON.stringify(list), { expirationTtl: ttl });
}

async function liveWho(request, env) {
  const raw = `${request.headers.get('CF-Connecting-IP') || ''}|${new Date().toISOString().slice(0, 10)}|${env.API_KEYS || ''}`;
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  return [...new Uint8Array(h)].slice(0, 6).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function handleLive(request, env, url) {
  if (!env.STATS) return jsonResponse({ error: 'STATS binding missing' }, 503);
  if (request.method === 'GET') {
    const cells = [...new Set((url.searchParams.get('c') || '').split(','))].filter((c) => /^-?\d{1,3}_-?\d{1,3}$/.test(c)).slice(0, 4);
    const lists = await Promise.all(cells.map((c) => liveRead(env, c)));
    return jsonResponse({ r: lists.flat().map(livePublic) }, 200, { 'Cache-Control': 'public, max-age=30' });
  }
  let body;
  try { body = JSON.parse((await request.text()).slice(0, 500)) || {}; } catch (e) { return jsonResponse({ error: 'bad json' }, 400); }
  const who = await liveWho(request, env);
  const used = parseInt((await env.STATS.get(`rl:${who}`)) || '0', 10);
  if (used >= LIVE_MAX_PER_HOUR) return jsonResponse({ error: 'too many reports' }, 429);
  const now = Math.floor(Date.now() / 1000);
  let cell; let list; let r;

  if (url.pathname === '/live/vote') {
    const m = /^(-?\d{1,3}_-?\d{1,3})~[0-9a-f]{8}$/.exec(String(body.id));
    if (!m) return jsonResponse({ error: 'bad id' }, 400);
    cell = m[1];
    list = await liveRead(env, cell);
    r = list.find((x) => x.id === body.id);
    if (!r) return jsonResponse({ gone: true }, 200);
    if (body.ok) {
      if (!r.v.includes(who)) { r.v.push(who); r.n += 1; r.no = 0; r.exp = now + LIVE_TTL[r.t]; }
    } else if (r.v[0] === who) { // the person who reported it says it is gone
      list = list.filter((x) => x !== r);
    } else if (!r.v.includes(`-${who}`)) { // anyone else: two different people
      r.v.push(`-${who}`);
      r.no = (r.no || 0) + 1;
      if (r.no >= 2) list = list.filter((x) => x !== r);
    }
  } else {
    const { t, lat, lng } = body;
    // hasOwn: "constructor" & co. must not pass; Italy only
    if (!Object.hasOwn(LIVE_TTL, String(t)) || !(lat > 35 && lat < 47.2 && lng > 6.5 && lng < 18.7)) return jsonResponse({ error: 'bad report' }, 400);
    cell = liveCell(lat, lng);
    list = await liveRead(env, cell);
    // same hazard within ~40 m: it is a confirmation, not a new one
    r = list.find((x) => x.t === t && Math.hypot((x.lat - lat) * 111000, (x.lng - lng) * 111000 * Math.cos(lat * Math.PI / 180)) < 40);
    if (r) {
      if (!r.v.includes(who)) { r.v.push(who); r.n += 1; }
      r.no = 0;
      r.exp = now + LIVE_TTL[t];
    } else {
      if (list.length >= LIVE_MAX_PER_CELL) return jsonResponse({ error: 'area full' }, 429);
      const id = `${cell}~${crypto.randomUUID().slice(0, 8)}`;
      r = { id, t, lat: +(+lat).toFixed(5), lng: +(+lng).toFixed(5), at: now, exp: now + LIVE_TTL[t], n: 1, v: [who] };
      list.push(r);
    }
  }
  r.v = r.v.slice(0, 1).concat(r.v.slice(1).slice(-30));
  await liveWrite(env, cell, list);
  await env.STATS.put(`rl:${who}`, String(used + 1), { expirationTtl: 3600 });
  return jsonResponse(list.includes(r) ? { r: livePublic(r) } : { gone: true }, 200);
}

// Shared arrival time ("Condividi l'arrivo" in the navigator). Stores only a random id, the expected time and a state:
// never the position or the destination. `k` is a secret kept by the sender, so nobody else can change it; expires by itself.
async function handleTrip(request, env, url) {
  if (!env.STATS) return jsonResponse({ error: 'STATS binding missing' }, 503);
  if (request.method === 'GET') {
    const id = url.searchParams.get('id') || '';
    const r = /^[0-9a-f]{18}$/.test(id) && (await env.STATS.get(`trip:${id}`, 'json'));
    return r ? jsonResponse({ eta: r.eta, st: r.st, at: r.at }, 200, { 'Cache-Control': 'no-store' }) : jsonResponse({ error: 'not found' }, 404);
  }
  let b;
  try { b = JSON.parse((await request.text()).slice(0, 300)) || {}; } catch (e) { return jsonResponse({ error: 'bad json' }, 400); }
  const now = Math.floor(Date.now() / 1000);
  if (!/^[0-9a-f]{18}$/.test(String(b.id)) || !/^[0-9a-f]{18}$/.test(String(b.k)) || !['go', 'arr', 'end'].includes(b.st)
    || !Number.isInteger(b.eta) || Math.abs(b.eta - now) > 86400) return jsonResponse({ error: 'bad trip' }, 400);
  const old = await env.STATS.get(`trip:${b.id}`, 'json');
  if (old && old.k !== b.k) return jsonResponse({ error: 'forbidden' }, 403);
  if (old && old.st !== 'go') return jsonResponse({ ok: true }, 200); // already over
  if (old && b.st === 'go' && now - old.at < 60) return jsonResponse({ error: 'too soon' }, 429);
  await env.STATS.put(`trip:${b.id}`, JSON.stringify({ k: b.k, eta: b.eta, st: b.st, at: now }), { expirationTtl: b.st === 'go' ? Math.max(3600, b.eta - now + 3600) : 3600 });
  return jsonResponse({ ok: true }, 200);
}

// Street reports from the PWA (Segnala form + navigator), kept in STATS as `seg:<ISO date>:<random>` for 3 years (privacy.html).
// Read only with the ADMIN_KEY secret, never with a customer's API key: reports may hold an Instagram name.
// Without STATS or ADMIN_KEY it answers 503 and the PWA sends the report to Formspree instead, so nothing gets lost.
const REPORT_FIELDS = { fonte: 20, citta: 80, strada: 120, quartiere: 80, municipio: 60, classificazione: 10, latitudine: 12, longitudine: 12, note: 600, instagram: 60 };
const REPORT_COLOURS = ['nero', 'rosso', 'giallo', 'blu', 'verde'];
const REPORT_MAX_PER_HOUR = 40;
const REPORT_PAGE = 300;

async function handleReport(request, env) {
  if (!env.STATS || !env.ADMIN_KEY) return jsonResponse({ error: 'reports not configured' }, 503);
  let b;
  try { b = JSON.parse((await request.text()).slice(0, 4000)) || {}; } catch (e) { return jsonResponse({ error: 'bad json' }, 400); }
  const r = {};
  for (const [k, max] of Object.entries(REPORT_FIELDS)) if (typeof b[k] === 'string' && b[k].trim()) r[k] = b[k].trim().slice(0, max);
  if (!r.strada || !REPORT_COLOURS.includes(r.classificazione)) return jsonResponse({ error: 'bad report' }, 400);
  const rl = `rs:${await liveWho(request, env)}`;
  const used = parseInt((await env.STATS.get(rl)) || '0', 10);
  if (used >= REPORT_MAX_PER_HOUR) return jsonResponse({ error: 'too many reports' }, 429);
  r._date = new Date().toISOString();
  await env.STATS.put(`seg:${r._date}:${crypto.randomUUID().slice(0, 8)}`, JSON.stringify(r), { expirationTtl: 3 * 365 * 86400 });
  await env.STATS.put(rl, String(used + 1), { expirationTtl: 3600 });
  return jsonResponse({ ok: true }, 200);
}

// GET /segnalazioni?da=2027-01-01&cursor=... -> { submissions, cursor }; cursor is null on the last page
async function handleReportList(request, env, url) {
  if (!env.STATS || !env.ADMIN_KEY) return jsonResponse({ error: 'reports not configured' }, 503);
  if (extractApiKey(request) !== env.ADMIN_KEY.trim()) return jsonResponse({ error: 'invalid or missing key' }, 401);
  const from = `seg:${url.searchParams.get('da') || ''}`;
  const page = await env.STATS.list({ prefix: 'seg:', limit: REPORT_PAGE, cursor: url.searchParams.get('cursor') || undefined });
  const rows = await Promise.all(page.keys.filter((k) => k.name >= from).map((k) => env.STATS.get(k.name, 'json')));
  return jsonResponse({ submissions: rows.filter(Boolean), cursor: page.list_complete ? null : page.cursor }, 200, { 'Cache-Control': 'no-store' });
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return jsonResponse({ status: 'ok' }, 200);
    }

    if (url.pathname === '/streets' && request.method === 'GET') {
      return handleStreets(request, env);
    }

    if (url.pathname === '/hit' && request.method === 'POST') {
      return handleHit(request, env);
    }

    if ((url.pathname === '/live' && ['GET', 'POST'].includes(request.method)) || (url.pathname === '/live/vote' && request.method === 'POST')) {
      return handleLive(request, env, url);
    }

    if (url.pathname === '/trip' && ['GET', 'POST'].includes(request.method)) {
      return handleTrip(request, env, url);
    }

    if (url.pathname === '/segnala' && request.method === 'POST') {
      return handleReport(request, env);
    }

    if (url.pathname === '/segnalazioni' && request.method === 'GET') {
      return handleReportList(request, env, url);
    }

    if (url.pathname === '/stats' && request.method === 'GET') {
      return handleStats(request, env);
    }

    return jsonResponse({ error: 'not found' }, 404);
  },
};
