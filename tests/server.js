// Starts the leaderboard server on a spare port with a temp data folder and exercises its API.
'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'croc-lb-'));
const PORT = 18000 + Math.floor(Math.random() * 1000);
const B = `http://127.0.0.1:${PORT}`;
const ORIGIN = 'https://876lab.github.io';
const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], {
  env: { ...process.env, PORT, DATA_DIR: dir, ADMIN_TOKEN: 'test-admin', STATS_KEY: 'test-stats', ALLOWED_ORIGINS: ORIGIN }, stdio: 'ignore' });
const checks = [];
const check = (ok, msg) => { checks.push(ok); if (!ok) console.log('  FAIL ' + msg); };
const post = (body, raw) => fetch(B + '/scores', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: ORIGIN }, body: raw ?? JSON.stringify(body) });
(async () => {
  for (let i = 0; i < 40; i++) { try { await fetch(B + '/health'); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }
  const a = 'a'.repeat(20), b = 'b'.repeat(20);
  let r = await (await post({ player: a, name: 'Kemar <b>', bananas: 120, level: 12 })).json();
  check(r.rank === 1 && r.best.name === 'Kemar b', 'first score ranks 1 and name is cleaned');
  await post({ player: b, name: 'Tash', bananas: 200, level: 15 });
  r = await (await post({ player: a, name: 'Kemar J', bananas: 50, level: 4 })).json();
  check(r.best.bananas === 120 && r.best.name === 'Kemar J' && r.rank === 2, 'a lower run keeps the best score but renames');
  check((await post({ player: 'c'.repeat(20), name: 'X', bananas: 99999, level: 2 })).status === 400, 'impossible scores are refused');
  check((await post(null, 'nope')).status === 400, 'bad JSON is refused');
  const res = await fetch(B + '/scores', { headers: { Origin: ORIGIN } });
  const list = await res.json();
  check(res.headers.get('access-control-allow-origin') === ORIGIN, 'CORS allows the game site');
  check(list.scores.length === 2 && list.scores[0].name === 'Tash', 'board is sorted by bananas');
  const id = list.scores[0].id;
  check((await fetch(B + '/scores/' + id, { method: 'DELETE', headers: { Authorization: 'Bearer nope' } })).status === 401, 'delete needs the admin token');
  check((await (await fetch(B + '/scores/' + id, { method: 'DELETE', headers: { Authorization: 'Bearer test-admin' } })).json()).deleted === true, 'admin can delete a score');
  await post({ board: 'hc', player: a, name: 'Kemar J', bananas: 77, level: 9 });
  const hc = await (await fetch(B + '/scores?board=hc')).json();
  const nb = await (await fetch(B + '/scores')).json();
  check(hc.scores.length === 1 && hc.scores[0].bananas === 77, 'hardcore has its own board');
  check(nb.scores.every(x => x.bananas !== 77), 'hardcore scores stay off the normal board');
  // daily and weekly boards
  const today = (await (await fetch(B + '/health')).json()).today;
  check((await post({ board: 'daily', day: '2001-01-01', player: a, name: 'Kemar J', bananas: 5, level: 1 })).status === 400, 'daily scores for another day are refused');
  const dr = await (await post({ board: 'daily', day: today, player: a, name: 'Kemar J', bananas: 33, level: 3 })).json();
  check(dr.rank === 1 && dr.day === today, 'daily score posts for today');
  const dl = await (await fetch(B + '/scores?board=daily')).json();
  check(dl.scores.length === 1 && dl.scores[0].bananas === 33 && dl.day === today, 'daily board lists today');
  const wk = await (await fetch(B + '/scores?board=week')).json();
  check(wk.scores.length === 1 && wk.scores[0].bananas === 120, 'weekly board fills from normal posts, and deleting a score clears it there too (' + JSON.stringify(wk.scores.map(x => x.bananas)) + ')');
  // anonymous play counting
  const ev = (device, type, extra) => fetch(B + '/event', { method: 'POST', headers: { 'Content-Type': 'text/plain', Origin: ORIGIN }, body: JSON.stringify({ device, type, ...extra }) });
  const d1 = 'd'.repeat(20), d2 = 'e'.repeat(20);
  check((await ev(d1, 'open')).status === 204, 'play events are accepted');
  await ev(d1, 'run'); await ev(d1, 'end', { level: 12 }); await ev(d1, 'share'); await ev(d2, 'open', { via: 'challenge' }); await ev(d2, 'run', { mode: 'daily' }); await ev(d2, 'open'); await ev(d2, 'run', { mode: 'hc' }); await ev(d1, 'run');
  check((await ev('short', 'open')).status === 400, 'bad events are refused');
  check((await fetch(B + '/stats?key=wrong')).status === 401, 'stats page needs the key');
  const st = await (await fetch(B + '/stats?key=test-stats&format=json')).json();
  check(st.today.players === 2 && st.today.new === 2 && st.today.runs === 4 && st.allTime.players === 2 && st.today.shares === 1 && st.today.challengeOpens === 1 && st.today.dailyRuns === 1, 'stats count players and runs (' + JSON.stringify(st.today) + ')');
  check(st.endsByZone[1] === 1, 'stats record where runs end');
  const page = await (await fetch(B + '/stats?key=test-stats')).text();
  check(/players today/.test(page), 'stats page renders');
  await new Promise(r => setTimeout(r, 500));
  const saved = JSON.parse(fs.readFileSync(path.join(dir, 'scores.json'), 'utf8'));
  check(Object.keys(saved.players).length === 1 && Object.keys(saved.hc).length === 1 && Object.keys(saved.daily).length === 1 && Object.keys(saved.week).length === 1, 'all boards are saved to disk');
  await new Promise(r => setTimeout(r, 2200));
  check(fs.existsSync(path.join(dir, 'stats.json')), 'stats are saved to disk');
})().catch(e => check(false, String(e))).finally(async () => {
  // wait for the server to stop before deleting its data folder (it may still be saving)
  await new Promise(r => { if (srv.exitCode !== null || srv.signalCode) r(); else { srv.once('exit', r); srv.kill(); } });
  try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); } catch (e) {}
  const bad = checks.filter(c => !c).length;
  console.log(`server: ${checks.length - bad}/${checks.length} passed`);
  process.exit(bad ? 1 : 0);
});
