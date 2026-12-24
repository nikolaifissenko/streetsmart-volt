/* Ricerca indirizzi con numero civico sui civici ufficiali ANNCSU (Agenzia delle Entrate / Istat, CC BY 4.0).
   Dati in civici/<citta>/ generati da scripts/civici.py. Usato da index.html e report.html. Nessun servizio esterno. */
const CIVICI = (() => {
  const TYPES = new Set(('via viale piazza piazzale piazzetta largo corso vicolo vico vicoletto lungotevere ponte salita discesa strada ' +
    'galleria circonvallazione borgo rampa rampe scalinata traversa calata viottolo passeggiata clivo alzaia ripa bastioni foro parco').split(' '));
  const STOP = new Set('a ai al alla alle allo agli da dal dalla dai de dei del della delle dello degli di d e ed il la le lo l in dell all dall nell sull'.split(' '));
  const ABBR = [[/^v\.?\s?le\.?\s+/, 'viale '], [/^v\.\s*/, 'via '], [/^v\s+/, 'via '], [/^p\.?\s?z?za\.?\s+/, 'piazza '], [/^p\.?\s?tta\.?\s+/, 'piazzetta '],
    [/^p\.?\s?z?z?\.?le\.?\s+/, 'piazzale '], [/^p\.\s*/, 'piazza '], [/^c\.?\s?so\.?\s+/, 'corso '], [/^l\.?\s?go\.?\s+/, 'largo '],
    [/^lgt\.?(ev)?\.?\s+/, 'lungotevere '], [/^lungotev\.?\s+/, 'lungotevere '], [/^vic\.\s*/, 'vicolo '], [/^circ\.?(ne)?\.?\s+/, 'circonvallazione '], [/^str\.\s*/, 'strada ']];
  // VII = 7 = settimo = sette
  const NUM = {};
  ['uno primo prima i', 'due secondo seconda ii', 'tre terzo terza iii', 'quattro quarto iv', 'cinque quinto v', 'sei sesto vi', 'sette settimo vii',
    'otto ottavo viii', 'nove nono ix', 'dieci decimo x', 'undici undicesimo xi', 'dodici dodicesimo duodecimo xii', 'tredici tredicesimo xiii',
    'quattordici quattordicesimo xiv', 'quindici quindicesimo xv', 'sedici sedicesimo xvi', 'diciassette xvii', 'diciotto xviii', 'diciannove xix',
    'venti ventesimo xx', 'ventuno xxi', 'ventidue xxii', 'ventitre ventitreesimo xxiii', 'ventiquattro xxiv', 'venticinque xxv', 'ventisei xxvi',
    'ventisette xxvii', 'ventotto xxviii', 'ventinove xxix', 'trenta xxx', 'trentuno xxxi'
  ].forEach((l, i) => { l.split(' ').forEach(w => { NUM[w] = i + 1; }); NUM[i + 1] = i + 1; });

  const norm = x => (x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
  const expand = q => { let s = q.trim().toLowerCase(); for (const [re, to] of ABBR) if (re.test(s)) return s.replace(re, to); return s; };
  function tokens(name) {
    let w = norm(name).split(' ').filter(Boolean), type = '';
    if (w.length > 1 && TYPES.has(w[0])) type = w.shift();
    const c = w.filter(x => !STOP.has(x));
    return { type, words: c.length ? c : w };
  }
  function near1(a, b) {  // edit distance <= 1 (transposition included)
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) ||
      (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  // 0 = same street; higher = further; Infinity = no match
  function cost(q, s, fuzzy) {
    if (q.words.length > s.words.length) return Infinity;
    const used = []; let c = 0;
    for (const w of q.words) {
      let best = Infinity, at = -1;
      for (let i = 0; i < s.words.length; i++) {
        if (used[i]) continue;
        const x = s.words[i];
        const k = w === x || (NUM[w] && NUM[w] === NUM[x]) ? 0 : /^[a-z]/.test(w) && x.startsWith(w) ? 1 : fuzzy && w.length > 4 && near1(w, x) ? 1.2 : Infinity;
        if (k < best) { best = k; at = i; }
      }
      if (at < 0) return Infinity;
      used[at] = true; c += best;
    }
    return c + 0.4 * (s.words.length - q.words.length) + (q.type && s.type !== q.type ? 0.9 : 0);
  }

  // "Via Merulana, 10/A - 00185 Roma" -> { street: 'via merulana', num: 10, exp: 'A' }
  function parse(raw) {
    let s = expand(raw), p;
    do { p = s; s = s.replace(/([,\-]\s*|\d\s*\/?\s*[a-z]?\s+)\(?(roma|napoli|bologna|milano|rm|na|bo|mi|italia|italy|rome|naples|milan)\)?\s*$/, '$1').replace(/[\s,\-]+(\d{5})?[\s,\-]*$/, ''); } while (s !== p);
    s = s.replace(/[\s,]+(int|interno|scala|sc|piano)\.?\s*\w+.*$/, '');
    const EXP = '(?:\\s*[\\/\\-]\\s*(\\d{1,2}[a-z]?|[a-z]{1,3})|\\s?([a-z]|bis|ter))?';
    let m = s.match(new RegExp('^(.*?[a-z][^\\d,]*(?:\\d+(?=\\s+\\d)|\\d+\\s[a-z][^\\d,]*)?)[\\s,]+(?:n\\.?\\s?[°º]?|nr\\.?|num\\.?|numero|civico)?\\s*(\\d{1,4})' + EXP + '(?:\\s*,.*)?$'));
    if (m) return { street: m[1].replace(/[\s,]+(n|nr|num|numero|civico)\.?\s*$/, '').trim(), num: +m[2], exp: fixExp(m[3] || m[4]) };
    m = s.match(/^(\d{1,4})\s?([a-z])?[\s,]+(.*[a-z].*)$/);
    if (m && TYPES.has(norm(expand(m[3])).split(' ')[0])) return { street: expand(m[3]), num: +m[1], exp: fixExp(m[2]) };
    return { street: s, num: 0, exp: '' };
  }
  const fixExp = e => !e ? '' : /^\d/.test(e) ? '/' + e.toUpperCase() : e.toUpperCase();

  const cache = {};
  const getJson = u => cache[u] || (cache[u] = fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch(e => { delete cache[u]; throw e; }));
  const idx = {};
  function load(city) {
    return idx[city] ? Promise.resolve(idx[city]) : getJson(`civici/${city}/index.json`).then(j =>
      idx[city] || (idx[city] = { ...j, city, tok: j.vie.map(tokens) }));
  }
  async function numbers(ix, i) {
    let b = ix.start.length - 1; while (ix.start[b] > i) b--;
    const [head, ...rest] = (await getJson(`civici/${ix.city}/${b}.json`))[i - ix.start[b]].split(';');
    let [la, lo] = head.split(' ').map(Number);
    return rest.map(x => { const [n, a, o] = x.split(' '); la += +a; lo += +o;
      const m = n.match(/^(\d+)(.*)$/); return { num: +m[1], exp: m[2], lat: la / 1e5, lng: lo / 1e5 }; });
  }
  function rank(q, toks, max) {
    let c = [];
    for (const fuzzy of [false, true]) {
      toks.forEach((s, i) => { const k = cost(q, s, fuzzy); if (k < Infinity) c.push([i, k]); });
      if (c.length) break;
    }
    c.sort((a, b) => a[1] - b[1]);
    return c.filter(x => x[1] <= c[0][1] + 1 && (c[0][1] > 0 || x[1] === 0)).slice(0, max);
  }
  function pick(list, p) {
    const same = list.filter(x => x.num === p.num);
    if (same.length) return { ...(same.find(x => x.exp === p.exp) || same.find(x => !x.exp) || same[0]), exact: true };
    const par = list.filter(x => x.num % 2 === p.num % 2), l = par.length ? par : list;
    return { ...l.reduce((a, b) => Math.abs(b.num - p.num) < Math.abs(a.num - p.num) ? b : a), exact: false };
  }
  const label = (via, h) => `${via} ${h.num}${h.exp && /^[A-Z]{2}/.test(h.exp) ? ' ' + h.exp.toLowerCase() : h.exp}`;

  // -> [{ name, lat, lng, exact, asked, city, cost }], exact numbers first; [] without a house number or street
  async function search(raw, cities) {
    const p = parse(raw), q = tokens(p.street);
    if (!p.num || !q.words.some(w => w.length > 1)) return [];
    const full = tokens(expand(raw)), out = [];
    await Promise.all(cities.map(async city => {
      const ix = await load(city).catch(() => null);
      if (!ix || ix.tok.some(s => cost(full, s) === 0)) return;  // "Piazzale 12 Ottobre 1492" is a street, not a number
      await Promise.all(rank(q, ix.tok, 8).map(async ([i, c]) => {
        const l = await numbers(ix, i).catch(() => null);
        if (l && l.length) { const h = pick(l, p); out.push({ name: label(ix.vie[i], h), via: ix.vie[i], lat: h.lat, lng: h.lng, exact: h.exact, asked: p.num, city, cost: c, size: l.length }); }
      }));
    }));
    out.sort((a, b) => a.cost - b.cost || b.size - a.size);
    const ex = out.filter(r => r.exact);
    return ex.length ? ex.slice(0, 4) : out.slice(0, 2);
  }
  return { search, parse, load, tokens, rank, expand };
})();
if (typeof module !== 'undefined') module.exports = CIVICI;
