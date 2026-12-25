// Opens index.html in Chromium at phone size, clicks through the main screens and saves screenshots to tests/out/.
'use strict';
const path = require('path');
const fs = require('fs');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.log('  FAIL playwright not found (npm install, or set NODE_PATH="$(npm root -g)")'); process.exit(1); }
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });
const url = 'file://' + path.join(__dirname, '..', 'index.html');

(async () => {
  let browser;
  try { browser = await chromium.launch(); }
  catch (e) { browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); }
  const checks = [];
  const check = (ok, msg) => { checks.push(ok); if (!ok) console.log('  FAIL ' + msg); };
  for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, colorScheme: theme });
    const pg = await ctx.newPage();
    const errors = [];
    pg.on('pageerror', e => errors.push(String(e)));
    await pg.goto(url); await pg.waitForTimeout(500);
    await pg.screenshot({ path: path.join(OUT, `menu-${theme}.png`) });
    check(await pg.isVisible('#menu'), 'menu shows on load');
    check(/This week: 0 of 4 days/.test(await pg.innerText('#wkl')), 'menu shows this week’s goal (' + await pg.innerText('#wkl') + ')');
    check(await pg.evaluate(() => document.querySelector('#menu .card').getBoundingClientRect().bottom <= innerHeight), 'the menu with the week line still fits a 390×760 phone without scrolling');
    const overflow = await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    check(!overflow, 'nothing wider than the phone screen');
    await pg.click('#mHard'); await pg.waitForTimeout(150);
    check(/back to Zone 1/.test(await pg.innerText('#ml')), 'hardcore mode explains its rule');
    await pg.screenshot({ path: path.join(OUT, `menu-hardcore-${theme}.png`) });
    await pg.click('#mNormal'); await pg.waitForTimeout(100);
    await pg.click('#mDaily'); await pg.waitForTimeout(150);
    check(/Today: Zone/.test(await pg.innerText('#zl')), 'daily mode shows today’s jungle');
    await pg.screenshot({ path: path.join(OUT, `menu-daily-${theme}.png`) });
    await pg.click('#mNormal'); await pg.waitForTimeout(100);
    await pg.click('#toProg'); await pg.waitForTimeout(200);
    check(await pg.isVisible('#mpanel') && (await pg.locator('.mcard:not(.wcard)').count()) === 3, 'missions panel shows 3 missions');
    check((await pg.locator('.wcard .wdot').count()) === 7 && /Play on 4 days this week/.test(await pg.innerText('.wcard')) && /Banana shield/.test(await pg.innerText('.wcard')), 'missions panel shows the weekly goal with 7 days and the banana shield');
    check(await pg.evaluate(() => { const b = document.getElementById('mBody'); return b.scrollWidth <= b.clientWidth + 1; }), 'the weekly card fits the 390 px panel');
    await pg.evaluate(() => document.querySelector('.wcard').scrollIntoView({ block: 'end' })); await pg.waitForTimeout(100);
    await pg.screenshot({ path: path.join(OUT, `missions-week-${theme}.png`) });
    await pg.screenshot({ path: path.join(OUT, `missions-${theme}.png`) });
    await pg.click('#tA'); await pg.waitForTimeout(100);
    check((await pg.locator('.acard').count()) === 21, 'awards list shows 21 awards');
    await pg.screenshot({ path: path.join(OUT, `awards-${theme}.png`) });
    await pg.click('#tS'); await pg.waitForTimeout(150);
    check((await pg.locator('.scard').count()) === 10, 'monkeys tab shows 10 skins');
    await pg.screenshot({ path: path.join(OUT, `skins-${theme}.png`) });
    await pg.click('#pClose'); await pg.waitForTimeout(100);
    await pg.click('#toBoard'); await pg.waitForTimeout(300);
    check(await pg.isVisible('#board'), 'leaderboard opens');
    for (const tb of ['#tabD', '#tabW', '#tabN']) { await pg.click(tb); await pg.waitForTimeout(60); }
    check(/all time/i.test(await pg.innerText('#bsub')), 'leaderboard has Today, This week and All time tabs');
    await pg.click('#tabH'); await pg.waitForTimeout(100);
    check(/Hardcore/.test(await pg.innerText('#bsub')), 'leaderboard has a Hardcore tab');
    await pg.click('#tabN');
    await pg.screenshot({ path: path.join(OUT, `board-${theme}.png`) });
    await pg.click('#bClose');
    await pg.click('#start'); await pg.waitForTimeout(400);
    check(await pg.isVisible('#hud'), 'HUD shows during play');
    await pg.mouse.click(200, 420); await pg.waitForTimeout(500);
    await pg.screenshot({ path: path.join(OUT, `play-${theme}.png`) });
    await pg.click('#pause'); await pg.waitForTimeout(200);
    check(await pg.isVisible('#paused'), 'pause menu opens');
    await pg.screenshot({ path: path.join(OUT, `paused-${theme}.png`) });
    check(await pg.isVisible('#hap1') && (await pg.innerText('#hap1')) === 'Buzz on', 'pause menu has a Buzz on/off switch where the phone can vibrate');
    check((await pg.locator('#hap1').boundingBox()).height >= 44, 'Buzz switch is a 44 px tap target');
    await pg.click('#hap1'); await pg.waitForTimeout(60);
    check((await pg.innerText('#hap1')) === 'Buzz off' && (await pg.evaluate(() => localStorage.getItem('crocSwing.haptics'))) === 'false', 'Buzz off is saved');
    await pg.click('#hap1'); await pg.waitForTimeout(60);
    await pg.click('#pExit'); await pg.waitForTimeout(200);
    check(await pg.isVisible('#menu') && !(await pg.isVisible('#hud')), 'exit returns to the menu');
    await pg.click('#quit1'); await pg.waitForTimeout(200);
    check(await pg.isVisible('#bye') && !(await pg.isVisible('#menu')), 'quit shows the goodbye screen');
    await pg.screenshot({ path: path.join(OUT, `bye-${theme}.png`) });
    await pg.click('#byeBack'); await pg.waitForTimeout(300);
    check(await pg.isVisible('#menu'), 'back from quit returns to the menu');
    await pg.click('#start'); await pg.waitForTimeout(300);
    for (let i = 0; i < 40 && !(await pg.isVisible('#over')); i++) { await pg.mouse.click(200, 420); await pg.waitForTimeout(450); }
    await pg.waitForTimeout(1500);
    check(await pg.isVisible('#over'), 'a run reaches the results screen');
    await pg.click('#share'); await pg.waitForTimeout(400);
    check(await pg.isVisible('#toast'), 'Share score gives feedback (copied, or the text to copy)');
    await pg.screenshot({ path: path.join(OUT, `over-${theme}.png`) });
    await pg.click('#oMenu'); await pg.waitForTimeout(300);
    check(/This week: 1 of 4 days/.test(await pg.innerText('#wkl')), 'a played run counts today toward the week goal (' + await pg.innerText('#wkl') + ')');
    await pg.screenshot({ path: path.join(OUT, `menu-week-${theme}.png`) });
    check(errors.length === 0, 'no page errors (' + errors.join(' | ') + ')');
    await ctx.close();
  }
  // "Next to beat" with a stand-in leaderboard server (no real network): the board and results show who to pass next
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, colorScheme: 'dark' });
    const fake = { week: [{ id: 'k1', name: 'Kemar', bananas: 400, level: 30 }, { id: 'g1', name: 'Gilly', bananas: 250, level: 22 }, { id: 't1', name: 'Tash', bananas: 30, level: 4 }] };
    for (const b of ['normal', 'hc', 'daily']) fake[b] = fake.week.map(r => ({ ...r }));
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' };
    await ctx.route(/^https:\/\/157[.-]245[.-]98[.-]232.*/, async route => {
      const req = route.request(), u = new URL(req.url());
      const send = o => route.fulfill({ status: 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(o) });
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      if (u.pathname === '/health') return send({ ok: true, today: '2026-12-18' });
      if (u.pathname === '/scores' && req.method() === 'GET') { const b = u.searchParams.get('board') || 'normal'; return send({ scores: [...fake[b]].sort((a, c) => c.bananas - a.bananas) }); }
      if (u.pathname === '/scores') {
        const d = JSON.parse(req.postData() || '{}'), list = fake[d.board] || fake.normal, me = list.find(r => r.id === 'me1');
        const best = me && me.bananas >= d.bananas ? me : { id: 'me1', name: d.name, bananas: d.bananas, level: d.level };
        if (!me) list.push(best); else Object.assign(me, best);
        if (d.board === 'normal') { const w = fake.week.find(r => r.id === 'me1'); if (!w) fake.week.push({ ...best }); else if (best.bananas > w.bananas) Object.assign(w, best); }
        return send({ best });
      }
      return send({});
    });
    await ctx.addInitScript(() => { if (!localStorage.getItem('crocSwing.runs')) localStorage.setItem('crocSwing.runs', JSON.stringify([{ name: 'Tester', bananas: 42, level: 3, at: Date.now() }])); });
    const pg = await ctx.newPage();
    const errors = [];
    pg.on('pageerror', e => errors.push(String(e)));
    await pg.goto(url); await pg.waitForTimeout(800);
    await pg.click('#toBoard');
    await pg.waitForFunction(() => /to pass/.test(document.getElementById('bntb').textContent), null, { timeout: 8000 }).catch(() => {});
    const bt = await pg.innerText('#bntb').catch(() => '');
    check(/more bananas to pass Gilly for #2 this week/.test(bt), 'leaderboard shows the next player to pass (' + bt + ')');
    await pg.screenshot({ path: path.join(OUT, 'board-next-to-beat.png') });
    await pg.click('#bClose');
    await pg.click('#start'); await pg.waitForTimeout(300);
    for (let i = 0; i < 40 && !(await pg.isVisible('#over')); i++) { await pg.mouse.click(200, 420); await pg.waitForTimeout(450); }
    await pg.waitForTimeout(2000);
    const ot = await pg.innerText('#ntb').catch(() => '');
    check(await pg.isVisible('#over') && /to pass (Gilly|Kemar) for #[12] this week|You’re #1 this week/.test(ot), 'results screen shows who to pass next (' + ot + ')');
    const fits = await pg.evaluate(() => { const c = document.querySelector('#over .card').getBoundingClientRect(); return c.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1; });
    check(fits, 'results screen with the next-to-beat line still fits a 390 px phone');
    await pg.screenshot({ path: path.join(OUT, 'over-next-to-beat.png') });
    check(errors.length === 0, 'no page errors with the leaderboard on (' + errors.join(' | ') + ')');
    await ctx.close();
  }
  await browser.close();
  const bad = checks.filter(c => !c).length;
  console.log(`browser: ${checks.length - bad}/${checks.length} passed (screenshots in tests/out/)`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log('  FAIL ' + e); process.exit(1); });
