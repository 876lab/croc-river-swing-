// Croc River Swing leaderboard API. Node 18+, no dependencies.
//
//   GET    /health                      -> {ok:true}
//   GET    /scores?limit=50&board=hc    -> {scores:[{id,name,bananas,level,at}], total}
//   POST   /scores                      -> body {board,player,name,bananas,level}; keeps each player's best run
//                                          returns {rank,best:{...}}
//   DELETE /scores/:id?board=hc         -> admin only (Authorization: Bearer ADMIN_TOKEN); normal also clears weekly, daily clears every day
//   POST   /event                       -> body {device,type:'open'|'run'|'end',mode,level}; anonymous play counting
//   GET    /stats?key=STATS_KEY         -> private stats page for the owner (add &format=json for data)
// board is "normal" (the default), "hc" (Hardcore), "daily" (with day=YYYY-MM-DD, Jamaica time) or, read-only,
// "week" (this week's best Normal runs, Monday to Sunday Jamaica time; filled from Normal posts).
//
// Settings (environment variables):
//   PORT=8787  HOST=127.0.0.1  DATA_DIR=./data
//   ALLOWED_ORIGINS=https://876lab.github.io   (comma separated, * allows any)
//   ADMIN_TOKEN=...                            (needed for DELETE)
//   STATS_KEY=...                              (needed to read /stats)

'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = +process.env.PORT || 8787;
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const FILE = path.join(DATA_DIR, 'scores.json');
const ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://876lab.github.io').split(',').map(s => s.trim()).filter(Boolean);
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const MAX_PLAYERS = 20000;

// ---------- storage: one JSON file, written atomically ----------
fs.mkdirSync(DATA_DIR, { recursive: true });
const BOARDS = ['normal', 'hc'];
const boards = { normal: {}, hc: {} }; // board -> publicId -> {name,bananas,level,at}
let daily = {}, weekly = {};          // day / week (YYYY-MM-DD) -> publicId -> entry
try {
  const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  boards.normal = d.players || {}; boards.hc = d.hc || {}; daily = d.daily || {}; weekly = d.week || {};
} catch (e) { if (e.code !== 'ENOENT') { console.error('Could not read', FILE, e.message); process.exit(1); } }
const boardOf = v => (v === 'hc' ? 'hc' : 'normal');
// Days and weeks follow Jamaica time (UTC-5, no daylight saving) so they flip at local midnight.
const jmDay = (t = Date.now()) => new Date(t - 5 * 3600e3).toISOString().slice(0, 10);
const jmWeek = (t = Date.now()) => { const d = new Date(t - 5 * 3600e3); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };
const isDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const sortRows = m => Object.entries(m || {}).map(([id, p]) => ({ id, ...p })).sort((x, y) => y.bananas - x.bananas || y.level - x.level || x.at - y.at);
function prune() {
  for (const k of Object.keys(daily).sort().slice(0, -14)) delete daily[k];
  for (const k of Object.keys(weekly).sort().slice(0, -8)) delete weekly[k];
}
// keep the better run for a player in one table; returns true when something changed
function upsert(table, id, v) {
  const cur = table[id];
  if (!cur || v.bananas > cur.bananas || (v.bananas === cur.bananas && v.level > cur.level)) { table[id] = { name: v.name, bananas: v.bananas, level: v.level, at: Date.now() }; return true; }
  if (cur.name !== v.name) { cur.name = v.name; return true; }
  return false;
}
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const tmp = FILE + '.tmp';
    fs.writeFile(tmp, JSON.stringify({ players: boards.normal, hc: boards.hc, daily, week: weekly }), err => {
      if (err) return console.error('save failed', err.message);
      fs.rename(tmp, FILE, e => e && console.error('save failed', e.message));
    });
  }, 300);
}

// ---------- ranking ----------
const ranked = { normal: [], hc: [] };
function rerank(b) {
  ranked[b] = Object.entries(boards[b])
    .map(([id, p]) => ({ id, ...p }))
    .sort((x, y) => y.bananas - x.bananas || y.level - x.level || x.at - y.at);
}
BOARDS.forEach(rerank);

// ---------- validation ----------
const publicId = token => crypto.createHash('sha256').update('croc:' + token).digest('hex').slice(0, 16);
function cleanName(n) {
  return String(n || '').normalize('NFKC').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);
}
function validate(b) {
  if (!b || typeof b !== 'object') return 'Body must be a JSON object';
  if (typeof b.player !== 'string' || !/^[A-Za-z0-9-]{16,64}$/.test(b.player)) return 'player must be 16-64 letters, digits or dashes';
  const name = cleanName(b.name);
  if (!name) return 'name is required';
  const level = b.level, bananas = b.bananas;
  if (!Number.isInteger(level) || level < 1 || level > 99) return 'level must be 1-99';
  // Generous ceiling per level reached; stops obvious junk, not determined cheaters.
  if (!Number.isInteger(bananas) || bananas < 0 || bananas > level * 90 + 60) return 'bananas out of range';
  return { name, level, bananas };
}

// ---------- rate limit: 30 writes a minute per address ----------
const hits = new Map();
function limited(ip) {
  const now = Date.now(), h = (hits.get(ip) || []).filter(t => now - t < 60000);
  h.push(now); hits.set(ip, h);
  return h.length > 30;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 60000)) hits.delete(k); }, 60000).unref();

// ---------- anonymous play counting ----------
// Each phone sends a random device id (never a name). We keep daily sets of hashed ids, run counts and
// the level where runs end; nothing else. Only the owner can read it, at /stats?key=STATS_KEY.
const STATS_KEY = process.env.STATS_KEY || '';
const SFILE = path.join(DATA_DIR, 'stats.json');
let stats = { first: {}, days: {} };
try { const d = JSON.parse(fs.readFileSync(SFILE, 'utf8')); stats.first = d.first || {}; stats.days = d.days || {}; }
catch (e) { if (e.code !== 'ENOENT') console.error('Could not read', SFILE, e.message); }
let statsTimer = null;
function saveStats() {
  clearTimeout(statsTimer);
  statsTimer = setTimeout(() => {
    fs.writeFile(SFILE + '.tmp', JSON.stringify(stats), err => {
      if (err) return console.error('stats save failed', err.message);
      fs.rename(SFILE + '.tmp', SFILE, e => e && console.error('stats save failed', e.message));
    });
  }, 2000);
}
const dayOf = t => new Date(t).toISOString().slice(0, 10); // UTC days
const devHash = id => crypto.createHash('sha256').update('dev:' + id).digest('hex').slice(0, 12);
function recordEvent(ev) {
  const day = dayOf(Date.now());
  const d = stats.days[day] || (stats.days[day] = { d: {}, runs: 0, hcRuns: 0, ends: {} });
  const h = devHash(ev.device);
  d.d[h] = 1;
  if (!stats.first[h] && Object.keys(stats.first).length < 500000) stats.first[h] = day;
  if (ev.type === 'run') { d.runs++; if (ev.mode === 'hc') d.hcRuns++; if (ev.mode === 'daily') d.dailyRuns = (d.dailyRuns || 0) + 1; }
  if (ev.type === 'share') d.shares = (d.shares || 0) + 1;
  if (ev.type === 'open' && ev.via === 'challenge') d.chOpens = (d.chOpens || 0) + 1;
  if (ev.type === 'end' && Number.isInteger(ev.level) && ev.level >= 1 && ev.level <= 99) d.ends[ev.level] = (d.ends[ev.level] || 0) + 1;
  const keys = Object.keys(stats.days).sort();
  while (keys.length > 400) delete stats.days[keys.shift()];
  saveStats();
}
function lastDays(n) {
  const out = [], now = Date.now();
  for (let i = n - 1; i >= 0; i--) out.push(dayOf(now - i * 864e5));
  return out;
}
function summary() {
  const uniq = list => { const s = new Set(); for (const day of list) { const d = stats.days[day]; if (d) for (const h in d.d) s.add(h); } return s; };
  const firstIn = list => { const set = new Set(list); let n = 0; for (const f of Object.values(stats.first)) if (set.has(f)) n++; return n; };
  const runsIn = list => list.reduce((a, day) => a + ((stats.days[day] || {}).runs || 0), 0);
  const sumIn = (list, f) => list.reduce((a, day) => a + ((stats.days[day] || {})[f] || 0), 0);
  const span = n => { const l = lastDays(n), p = uniq(l), nw = firstIn(l); return { players: p.size, new: nw, returning: p.size - nw, runs: runsIn(l), shares: sumIn(l, 'shares'), challengeOpens: sumIn(l, 'chOpens'), dailyRuns: sumIn(l, 'dailyRuns') }; };
  const month = lastDays(30), ends = Array(10).fill(0);
  for (const day of month) { const e = (stats.days[day] || {}).ends || {}; for (const lv in e) ends[Math.min(9, Math.floor((lv - 1) / 10))] += e[lv]; }
  return {
    today: span(1), week: span(7), month: span(30),
    allTime: { players: Object.keys(stats.first).length, runs: Object.values(stats.days).reduce((a, d) => a + (d.runs || 0), 0) },
    daily: month.map(day => { const d = stats.days[day] || { d: {}, runs: 0 }; return { day, players: Object.keys(d.d).length, new: firstIn([day]), runs: d.runs || 0 }; }),
    endsByZone: ends,
    leaderboard: { normal: ranked.normal.length, hardcore: ranked.hc.length, today: Object.keys(daily[jmDay()] || {}).length, week: Object.keys(weekly[jmWeek()] || {}).length },
  };
}
function statsPage(s) {
  const n = x => Number(x).toLocaleString('en-US');
  const maxP = Math.max(1, ...s.daily.map(d => d.players)), maxE = Math.max(1, ...s.endsByZone);
  const zones = ['Sunrise Grove', 'Midday Canopy', 'Misty Falls', 'Sunset Ridge', 'Twilight Vale', 'Rainy Season', 'Moonlit Jungle', 'Firefly Swamp', 'Storm Peak', 'Golden Temple'];
  const tile = (label, v, sub) => `<div class="t"><b>${n(v)}</b><span>${label}</span>${sub ? `<i>${sub}</i>` : ''}</div>`;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Croc River Swing stats</title>
<style>body{margin:0;background:#163d2b;color:#fff8e6;font:16px/1.5 system-ui,sans-serif;padding:20px max(4vw,16px) 40px}h1{font-size:28px;margin:0 0 4px;color:#ffb02e}h2{font-size:18px;margin:28px 0 10px}p{margin:0;opacity:.85;font-size:14px}
.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-top:16px}.t{background:rgba(0,0,0,.25);border-radius:14px;padding:12px 14px}.t b{display:block;font-size:30px;line-height:1.1}.t span{font-weight:700;font-size:14px}.t i{display:block;font-style:normal;font-size:13px;opacity:.8}
.r{display:grid;grid-template-columns:88px minmax(0,1fr) 64px;gap:8px;align-items:center;font-size:13px;padding:2px 0}.bar{height:14px;background:rgba(0,0,0,.25);border-radius:7px;overflow:hidden}.bar i{display:block;height:100%;background:#ffb02e;border-radius:7px}.r em{font-style:normal;text-align:right;white-space:nowrap}</style></head><body>
<h1>Croc River Swing: players</h1><p>Anonymous counts. Days are UTC (7pm Jamaica time starts a new day). Updated ${new Date().toUTCString()}.</p>
<div class="g">${tile('players today', s.today.players, `${n(s.today.new)} new · ${n(s.today.returning)} back`)}${tile('players this week', s.week.players, `${n(s.week.new)} new · ${n(s.week.returning)} back`)}${tile('players in 30 days', s.month.players, `${n(s.month.runs)} runs`)}${tile('players ever', s.allTime.players, `${n(s.allTime.runs)} runs`)}${tile('runs today', s.today.runs, s.today.players ? (s.today.runs / s.today.players).toFixed(1) + ' per player' : '')}${tile('on the leaderboard', s.leaderboard.normal, `${n(s.leaderboard.hardcore)} hardcore · ${n(s.leaderboard.week)} this week`)}${tile('shares this week', s.week.shares, `${n(s.week.challengeOpens)} opened a challenge link`)}${tile('daily challenge runs', s.week.dailyRuns, `this week · ${n(s.leaderboard.today)} on today's board`)}</div>
<h2>Players per day (last 30 days)</h2>${s.daily.slice().reverse().map(d => `<div class="r"><span>${d.day.slice(5)}</span><div class="bar"><i style="width:${(d.players / maxP * 100).toFixed(1)}%"></i></div><em>${n(d.players)} · ${n(d.runs)} runs</em></div>`).join('')}
<h2>Where runs end (last 30 days)</h2><p>A big bar means lots of players get stopped in that zone.</p>${s.endsByZone.map((c, i) => `<div class="r"><span>${zones[i]}</span><div class="bar"><i style="width:${(c / maxE * 100).toFixed(1)}%"></i></div><em>${n(c)}</em></div>`).join('')}
</body></html>`;
}
const evHits = new Map();
function evLimited(ip) {
  const now = Date.now(), h = (evHits.get(ip) || []).filter(t => now - t < 60000);
  h.push(now); evHits.set(ip, h);
  return h.length > 120;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of evHits) if (!v.some(t => now - t < 60000)) evHits.delete(k); }, 60000).unref();

// ---------- http ----------
function send(res, code, body, origin) {
  const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if (origin && (ORIGINS.includes('*') || ORIGINS.includes(origin))) {
    h['Access-Control-Allow-Origin'] = ORIGINS.includes('*') ? '*' : origin;
    h['Vary'] = 'Origin';
  }
  res.writeHead(code, h);
  res.end(code === 204 ? undefined : JSON.stringify(body));
}
function readBody(req) {
  return new Promise((ok, bad) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > 4096) { bad(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null')); } catch (e) { bad(e); } });
    req.on('error', bad);
  });
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  const url = new URL(req.url, 'http://x');
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  try {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': ORIGINS.includes('*') ? '*' : (ORIGINS.includes(origin) ? origin : 'null'),
        'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400', 'Vary': 'Origin'
      });
      return res.end();
    }
    if (url.pathname === '/event' && req.method === 'POST') {
      if (evLimited(ip)) return send(res, 429, { error: 'Too many requests' }, origin);
      let b; try { b = await readBody(req); } catch (e) { return send(res, 400, { error: 'Invalid JSON' }, origin); }
      if (!b || typeof b.device !== 'string' || !/^[A-Za-z0-9-]{16,64}$/.test(b.device) || !['open', 'run', 'end', 'share'].includes(b.type)) return send(res, 400, { error: 'Bad event' }, origin);
      recordEvent({ device: b.device, type: b.type, mode: ['hc', 'daily'].includes(b.mode) ? b.mode : 'normal', level: b.level, via: b.via });
      return send(res, 204, null, origin);
    }
    if (url.pathname === '/stats' && req.method === 'GET') {
      const key = url.searchParams.get('key') || '';
      const ok = STATS_KEY && key.length === STATS_KEY.length && crypto.timingSafeEqual(Buffer.from(key), Buffer.from(STATS_KEY));
      if (!ok) { res.writeHead(401, { 'Content-Type': 'text/plain' }); return res.end('Not allowed'); }
      const data = summary();
      if (url.searchParams.get('format') === 'json') return send(res, 200, data, origin);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' });
      return res.end(statsPage(data));
    }
    if (url.pathname === '/health') return send(res, 200, { ok: true, players: ranked.normal.length, hardcore: ranked.hc.length, today: jmDay() }, origin);

    if (url.pathname === '/scores' && req.method === 'GET') {
      const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit'), 10) || 50));
      const bq = url.searchParams.get('board');
      if (bq === 'daily' || bq === 'week') {
        const key = isDate(url.searchParams.get(bq === 'daily' ? 'day' : 'week')) ? url.searchParams.get(bq === 'daily' ? 'day' : 'week') : (bq === 'daily' ? jmDay() : jmWeek());
        const rows = sortRows((bq === 'daily' ? daily : weekly)[key]);
        return send(res, 200, { scores: rows.slice(0, limit), total: rows.length, [bq === 'daily' ? 'day' : 'week']: key }, origin);
      }
      const b = boardOf(bq);
      return send(res, 200, { scores: ranked[b].slice(0, limit), total: ranked[b].length }, origin);
    }

    if (url.pathname === '/scores' && req.method === 'POST') {
      if (limited(ip)) return send(res, 429, { error: 'Too many requests, slow down' }, origin);
      let body; try { body = await readBody(req); } catch (e) { return send(res, 400, { error: 'Invalid JSON' }, origin); }
      const v = validate(body);
      if (typeof v === 'string') return send(res, 400, { error: v }, origin);
      const id = publicId(body.player);
      if (body.board === 'daily') {
        const today = jmDay(), ok = [jmDay(Date.now() - 864e5), today, jmDay(Date.now() + 864e5)];
        if (!ok.includes(body.day)) return send(res, 400, { error: 'day must be today (Jamaica time)' }, origin);
        const t = daily[body.day] || (daily[body.day] = {});
        if (!t[id] && Object.keys(t).length >= MAX_PLAYERS) return send(res, 507, { error: 'Leaderboard is full' }, origin);
        if (upsert(t, id, v)) { prune(); save(); }
        const rows = sortRows(t);
        return send(res, 200, { rank: rows.findIndex(r => r.id === id) + 1, total: rows.length, best: { id, ...t[id] }, day: body.day }, origin);
      }
      const b = boardOf(body.board), players = boards[b];
      const cur = players[id];
      if (!cur && ranked[b].length >= MAX_PLAYERS) return send(res, 507, { error: 'Leaderboard is full' }, origin);
      let changed = false;
      if (!cur || v.bananas > cur.bananas || (v.bananas === cur.bananas && v.level > cur.level)) {
        players[id] = { name: v.name, bananas: v.bananas, level: v.level, at: Date.now() }; changed = true;
      } else if (cur.name !== v.name) { cur.name = v.name; changed = true; }
      if (b === 'normal') { const wk = jmWeek(), t = weekly[wk] || (weekly[wk] = {}); if (upsert(t, id, v)) { changed = true; prune(); } }
      if (changed) { rerank(b); save(); }
      const rank = ranked[b].findIndex(r => r.id === id) + 1;
      return send(res, 200, { rank, total: ranked[b].length, best: { id, ...players[id] } }, origin);
    }

    const del = url.pathname.match(/^\/scores\/([a-f0-9]{16})$/);
    if (del && req.method === 'DELETE') {
      const auth = String(req.headers.authorization || '');
      const ok = ADMIN_TOKEN && auth.length === ADMIN_TOKEN.length + 7 &&
        crypto.timingSafeEqual(Buffer.from(auth), Buffer.from('Bearer ' + ADMIN_TOKEN));
      if (!ok) return send(res, 401, { error: 'Not allowed' }, origin);
      const bq = url.searchParams.get('board');
      let existed = false;
      if (bq === 'daily') { for (const t of Object.values(daily)) if (t[del[1]]) { delete t[del[1]]; existed = true; } }
      else {
        const b = boardOf(bq); existed = !!boards[b][del[1]]; delete boards[b][del[1]]; rerank(b);
        if (b === 'normal') for (const t of Object.values(weekly)) if (t[del[1]]) { delete t[del[1]]; existed = true; }
      }
      save();
      return send(res, 200, { deleted: existed }, origin);
    }

    send(res, 404, { error: 'Not found' }, origin);
  } catch (e) {
    console.error(e);
    send(res, 500, { error: 'Server error' }, origin);
  }
});

server.listen(PORT, HOST, () => console.log(`Croc leaderboard on http://${HOST}:${PORT} (${ranked.normal.length} players, ${ranked.hc.length} hardcore, origins: ${ORIGINS.join(' ')})`));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => {
  clearTimeout(saveTimer);
  try { fs.writeFileSync(SFILE + '.tmp', JSON.stringify(stats)); fs.renameSync(SFILE + '.tmp', SFILE); } catch (e) { console.error(e.message); }
  try { fs.writeFileSync(FILE + '.tmp', JSON.stringify({ players: boards.normal, hc: boards.hc, daily, week: weekly })); fs.renameSync(FILE + '.tmp', FILE); } catch (e) { console.error(e.message); }
  process.exit(0);
});
