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
    check(await pg.isVisible('#mpanel') && (await pg.locator('.mcard').count()) === 3, 'missions panel shows 3 missions');
    await pg.screenshot({ path: path.join(OUT, `missions-${theme}.png`) });
    await pg.click('#tA'); await pg.waitForTimeout(100);
    check((await pg.locator('.acard').count()) === 19, 'awards list shows 19 awards');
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
    check(errors.length === 0, 'no page errors (' + errors.join(' | ') + ')');
    await ctx.close();
  }
  await browser.close();
  const bad = checks.filter(c => !c).length;
  console.log(`browser: ${checks.length - bad}/${checks.length} passed (screenshots in tests/out/)`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log('  FAIL ' + e); process.exit(1); });
