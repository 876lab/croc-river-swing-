// Croc River Swing leaderboard API. Node 18+, no dependencies.
//
//   GET    /health                      -> {ok:true}
//   GET    /scores?limit=50&board=hc    -> {scores:[{id,name,bananas,level,at}], total}
//   POST   /scores                      -> body {board,player,name,bananas,level}; keeps each player's best run
//                                          returns {rank,best:{...}}
//   DELETE /scores/:id?board=hc         -> admin only (Authorization: Bearer ADMIN_TOKEN)
// board is "normal" (the default) or "hc" (Hardcore); each has its own leaderboard.
//
// Settings (environment variables):
//   PORT=8787  HOST=127.0.0.1  DATA_DIR=./data
//   ALLOWED_ORIGINS=https://876lab.github.io   (comma separated, * allows any)
//   ADMIN_TOKEN=...                            (needed for DELETE)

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
try {
  const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  boards.normal = d.players || {}; boards.hc = d.hc || {};
} catch (e) { if (e.code !== 'ENOENT') { console.error('Could not read', FILE, e.message); process.exit(1); } }
const boardOf = v => (v === 'hc' ? 'hc' : 'normal');
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const tmp = FILE + '.tmp';
    fs.writeFile(tmp, JSON.stringify({ players: boards.normal, hc: boards.hc }), err => {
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
    if (url.pathname === '/health') return send(res, 200, { ok: true, players: ranked.normal.length, hardcore: ranked.hc.length }, origin);

    if (url.pathname === '/scores' && req.method === 'GET') {
      const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit'), 10) || 50));
      const b = boardOf(url.searchParams.get('board'));
      return send(res, 200, { scores: ranked[b].slice(0, limit), total: ranked[b].length }, origin);
    }

    if (url.pathname === '/scores' && req.method === 'POST') {
      if (limited(ip)) return send(res, 429, { error: 'Too many requests, slow down' }, origin);
      let body; try { body = await readBody(req); } catch (e) { return send(res, 400, { error: 'Invalid JSON' }, origin); }
      const v = validate(body);
      if (typeof v === 'string') return send(res, 400, { error: v }, origin);
      const b = boardOf(body.board), players = boards[b];
      const id = publicId(body.player), cur = players[id];
      if (!cur && ranked[b].length >= MAX_PLAYERS) return send(res, 507, { error: 'Leaderboard is full' }, origin);
      let changed = false;
      if (!cur || v.bananas > cur.bananas || (v.bananas === cur.bananas && v.level > cur.level)) {
        players[id] = { name: v.name, bananas: v.bananas, level: v.level, at: Date.now() }; changed = true;
      } else if (cur.name !== v.name) { cur.name = v.name; changed = true; }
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
      const b = boardOf(url.searchParams.get('board')), existed = !!boards[b][del[1]];
      delete boards[b][del[1]]; rerank(b); save();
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
  try { fs.writeFileSync(FILE + '.tmp', JSON.stringify({ players: boards.normal, hc: boards.hc })); fs.renameSync(FILE + '.tmp', FILE); } catch (e) { console.error(e.message); }
  process.exit(0);
});
