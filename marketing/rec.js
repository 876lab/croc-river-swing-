// Records Croc River Swing clips for TikTok: 1080x1920, 30 fps, real game, bot player.
// Usage: NODE_PATH=$(npm root -g) node marketing/rec.js <clipName|all>   (needs Playwright + ffmpeg)
// Clips are silent: add a trending sound inside TikTok. Network is blocked while recording, so stats aren't touched.
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const GAME = path.join(__dirname, '..', 'index.html');
// fonts: sparse clone of github.com/google/fonts (apache/luckiestguy, ofl/nunito)
const FONTS = process.env.FONTS || '/home/claude/google/fonts';
const OUT = process.env.OUT || path.join(__dirname, 'out');
const PAGE = path.join(OUT, 'rec.html');
const FPS = 30;

// ---- a recording copy of the game: local fonts, no network, hooks for the bot ----
function buildPage() {
  let h = fs.readFileSync(GAME, 'utf8');
  h = h.replace(/<link rel="stylesheet" href="https:\/\/fonts.googleapis.com[^>]*>/,
    `<style>@font-face{font-family:'Luckiest Guy';src:url(file://${FONTS}/apache/luckiestguy/LuckiestGuy-Regular.ttf)}
@font-face{font-family:Nunito;font-weight:200 1000;src:url("file://${FONTS}/ofl/nunito/Nunito[wght].ttf")}
#cap{position:fixed;left:6%;right:6%;top:16%;z-index:9;text-align:center;font:400 34px/1.08 'Luckiest Guy',sans-serif;color:#fff;letter-spacing:.5px;
 -webkit-text-stroke:7px #1a0f05;paint-order:stroke fill;text-shadow:0 5px 0 #1a0f05;pointer-events:none}
#cap b{color:#ffb02e;font-weight:400}
#cap small{display:block;font-size:22px;margin-top:8px}
#cta{position:fixed;left:8%;right:8%;top:58%;z-index:9;text-align:center;background:#ffb02e;color:#3b1d02;border-radius:22px;padding:14px 10px;
 font:400 26px/1.1 'Luckiest Guy',sans-serif;box-shadow:0 6px 0 #b86d00,0 14px 30px rgba(0,0,0,.45)}
#cta small{display:block;font:800 16px Nunito,sans-serif;margin-top:6px}
#cap[hidden],#cta[hidden]{display:none}</style>`);
  const BOOT = "readChallenge();requestAnimationFrame(loop);initDb();track('open',challenge?{via:'challenge'}:{});";
  if (!h.includes(BOOT)) throw new Error('boot line changed');
  // no animation loop: the recorder steps the game itself, 1/60 s at a time, so video time = game time
  h = h.replace(BOOT, "window.__ev=s=>eval(s);window.__step=n=>{for(let i=0;i<n;i++){if(window.__bot)window.__bot();if(state!=='paused')update(1/60)}render()};");
  h = h.replace('</body>', '<div id="cap" hidden></div><div id="cta" hidden></div></body>');
  fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(PAGE, h);
}

// bot: 'good' lands catches, 'perfect' only perfect catches, 'fail' lets go at a hopeless moment, 'hold' does nothing
const BOT = `
notify=()=>{};toast=()=>{};
function __along(v1,r1,ph,v2){
  const a=v1.A*Math.sin(ph),d=1/60,ax=v2.wind||0;
  let x=anchorX(v1,ph)+r1*Math.sin(a),y=AY+r1*Math.cos(a),[vx,vy]=launchAt(v1,r1,ph,v1.w);
  for(let f=1;f<150;f++){vx+=ax*d;vy+=G*d;x+=vx*d;y+=vy*d;if(y>AY+800)return -1;
    const p2=ph+v1.w*f*d+Math.PI,g=grabAt(anchorX(v2,p2),v2.L,v2.A*Math.sin(p2),x,y);if(g>=0)return g}
  return -1;
}
window.__mode='hold';
window.__bot=()=>{
  const m=window.__mode;if(state!=='play'||mon.on<0||m==='hold')return;
  const v=vines[mon.on],nv=vines[mon.on+1];if(!nv)return;
  if(m==='fail'){if(Math.cos(v.ph)<-.2&&__along(v,mon.r,v.ph,nv)<0){release();window.__mode='hold'}return}
  const lock=Math.abs(Math.atan2(Math.sin(v.ph+Math.PI-nv.ph),Math.cos(v.ph+Math.PI-nv.ph)))<.12;
  if(!lock)return;const g=__along(v,mon.r,v.ph,nv);if(g<0)return;
  if(m==='perfect'?g>nv.L*.87:Math.random()<(m==='slow'?.035:.25))release();
};`;

// ---- the clips: segments played in order ----
// seg: setup code, bot mode, cap (caption), cap2 [secs, caption], failAfter (secs: then let go badly),
//      failCap (shown just after the bad release), max (secs), onFrenzy (caption when frenzy starts)
// A segment ends at max, or when a run ends (cut on the results screen, which the last segment keeps for 2.5 s with the CTA).
const setup = (z, lv) => `gm='normal';unlocked=9;startZone=${z};muted=true;start();` + (lv ? `level=${lv};setLevel(false);` : '');
const PLAY = 'Play free<small>link in bio · beat my score</small>';
const CLIPS = {
  '1-croc-river': { cta: PLAY, segs: [
    { setup: setup(0), mode: 'good', cap: 'Can you time it<br>better than me?<small>one tap. one croc.</small>', cap2: [5, 'Easy so far...'], failAfter: 7.5, failCap: '<b>NOOOO</b>', max: 14 },
  ]},
  '2-banana-frenzy': { cta: 'Banana Frenzy<small>free game · link in bio</small>', segs: [
    { setup: setup(0), mode: 'perfect', cap: '6 perfect swings<br>in a row...<small>watch what happens</small>', onFrenzy: '<b>BANANA<br>FRENZY</b><small>double bananas</small>', max: 13 },
  ]},
  '3-boss-snapjaw': { cta: 'Can you beat him?<small>free game · link in bio</small>', segs: [
    { setup: setup(0, 10), mode: 'slow', cap: 'Level 10 boss<br><b>he jumps</b>', cap2: [4.5, 'Keep moving<br>or get eaten'], max: 13 },
  ]},
  '4-level1-vs-91': { cta: 'Which level can you reach?<small>free game · link in bio</small>', segs: [
    { setup: setup(0), mode: 'good', cap: '<b>Level 1</b><small>easy</small>', max: 5.5 },
    { setup: setup(9, 91), mode: 'good', cap: '<b>Level 91</b><small>...help</small>', max: 6.5 },
  ]},
  '5-rate-my-fails': { cta: 'Your turn<small>free game · link in bio</small>', segs: [
    { setup: setup(4, 45), mode: 'good', cap: 'Rate my fails<br><b>1 to 10</b>', failAfter: 2.6, failCap: 'Fail #1<small>bad timing</small>', max: 7 },
    { setup: setup(5, 52), mode: 'good', cap: 'Fail #2<small>in the storm</small>', failAfter: 2.6, max: 7 },
    { setup: setup(1, 20), mode: 'hold', cap: 'Fail #3<small>stood still at the boss</small>', max: 9 },
  ]},
};

async function record(name) {
  const clip = CLIPS[name], dir = path.join(OUT, name);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch().catch(() => chromium.launch({ executablePath: '/usr/bin/google-chrome' }));
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  await ctx.route(/^https?:/, r => r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('page error', e.message));
  await page.clock.install({ time: new Date('2026-12-08T12:00:00-05:00') });
  await page.goto('file://' + PAGE);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(b => window.__ev(b), BOT);
  await page.evaluate(() => window.__ev("$('nm').value='Mango';"));
  const cap = c => page.evaluate(c => { const e = document.getElementById('cap'); e.innerHTML = c; e.hidden = !c; }, c);
  const cta = c => page.evaluate(c => { const e = document.getElementById('cta'); e.innerHTML = c; e.hidden = !c; }, c);
  let frame = 0; const log = [];
  const shot = async () => { await page.screenshot({ path: path.join(dir, String(frame++).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 90 }); };
  for (let si = 0; si < clip.segs.length; si++) {
    const sg = clip.segs[si], last = si === clip.segs.length - 1;
    await page.evaluate(c => window.__ev(c), sg.setup + `window.__mode='${sg.mode}';window.__failed=0;`);
    await cap(sg.cap || ''); await cta('');
    let cap2 = sg.cap2, failed = null, frenzied = false, overAt = null, ctaShown = false;
    const n = Math.round(sg.max * FPS);
    for (let f = 0; f < n; f++) {
      const t = f / FPS;
      if (cap2 && t >= cap2[0]) { await cap(cap2[1]); cap2 = null; }
      if (sg.failAfter && t >= sg.failAfter && failed === null) { await page.evaluate(() => window.__ev("window.__mode='fail'")); failed = -1; }
      const st = await page.evaluate(() => window.__ev('({state,fr:frenzyT,m:window.__mode,on:mon.on})'));
      if (failed === -1 && st.m === 'hold') { failed = t; }
      if (failed > 0 && sg.failCap && t >= failed + 0.35) { await cap(sg.failCap); sg.failCap = null; }
      if (sg.onFrenzy && !frenzied && st.fr > 0) { frenzied = true; await cap(sg.onFrenzy); }
      if (st.state === 'over' && overAt === null) {
        overAt = t;
        if (!last) break;            // cut straight to the next fail
        await cap(''); await cta(clip.cta); ctaShown = true;
      }
      if (overAt !== null && t >= overAt + 2.5) break;
      if (last && !ctaShown && overAt === null && t >= sg.max - 2) { await cap(''); await cta(clip.cta); ctaShown = true; }
      await page.evaluate(() => window.__step(2));
      await page.clock.runFor(1000 / FPS);
      await shot();
    }
    log.push(await page.evaluate(() => window.__ev('({state,level,bananas,reason})')));
  }
  await browser.close();
  const mp4 = path.join(OUT, name + '.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%05d.jpg'),
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
  console.log(name, (frame / FPS).toFixed(1) + 's', JSON.stringify(log), (fs.statSync(mp4).size / 1e6).toFixed(1) + ' MB');
}

(async () => {
  buildPage();
  const which = process.argv[2] || 'all';
  for (const k of Object.keys(CLIPS)) if (which === 'all' || k.startsWith(which)) await record(k);
})();
