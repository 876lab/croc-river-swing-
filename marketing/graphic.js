// Poster graphics of Mango for social posts (1080x1920), drawn with the game's own art code.
// Usage: NODE_PATH=$(npm root -g) node marketing/graphic.js <skinId> <out.png>
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const PAGE = process.env.PAGE || path.join(__dirname, 'out', 'rec.html'); // built by rec.js
const [skinId = 'yaad', outFile = path.join(__dirname, 'out', 'poster-' + skinId + '.png')] = process.argv.slice(2);

const POSTERS = {
  yaad: { zone: 0, tag: 'New look', title: 'Yaad<br>Mango', line: 'Same mission. More flavour.', rays: ['#009b3a', '#fed100'] },
  golden: { zone: 3, tag: 'Rare skin', title: 'Golden<br>Mango', line: 'Only the best swingers get him.', rays: ['#ffd23f', '#ff9f1c'] },
  pirate: { zone: 1, tag: 'Boss reward', title: 'Pirate<br>Mango', line: 'Beat a boss. Claim the hat.', rays: ['#c8361e', '#ffb02e'] },
};

(async () => {
  const P = POSTERS[skinId];
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
  await ctx.route(/^https?:/, r => r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('page error', e.message));
  await page.clock.install({ time: new Date('2026-12-08T12:00:00-05:00') });
  await page.goto('file://' + PAGE);
  await page.evaluate(() => document.fonts.ready);
  // background: the real jungle, no monkey, no menu
  await page.evaluate(z => window.__ev(`for(const id of ['menu','hud','ban','upd'])$(id).hidden=true;Z=ZONES[${z}];startZone=${z};reset();state='menu';mon.hide=true;t=3;$('ban').hidden=true;$('hud').hidden=true;render();`), P.zone);
  await page.evaluate(P => {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
    c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:8';
    c.id = 'poster'; document.body.append(c);
    const st = document.createElement('style');
    st.textContent = `#ptxt{position:fixed;inset:0;z-index:9;text-align:center;color:#fff;font-family:'Luckiest Guy',sans-serif;pointer-events:none}
#ptxt .tag{position:absolute;top:13%;left:50%;transform:translateX(-50%) rotate(-3deg);background:#c8361e;color:#fff;font-size:17px;padding:6px 16px 3px;border-radius:999px;letter-spacing:1.5px;box-shadow:0 4px 0 #6b1a0a}
#ptxt h1{position:absolute;top:18.5%;left:0;right:0;margin:0;font-weight:400;font-size:62px;line-height:.92;color:#ffd23f;-webkit-text-stroke:9px #1a0f05;paint-order:stroke fill;text-shadow:0 7px 0 #1a0f05}
#ptxt .line{position:absolute;top:70.5%;left:8%;right:8%;font:800 21px/1.2 Nunito,sans-serif;text-shadow:0 2px 8px rgba(0,0,0,.8)}
#ptxt .game{position:absolute;top:75.5%;left:50%;transform:translateX(-50%);white-space:nowrap;background:#ffb02e;color:#3b1d02;font-size:22px;padding:12px 22px 8px;border-radius:18px;box-shadow:0 6px 0 #b86d00,0 14px 30px rgba(0,0,0,.45)}
#ptxt .game small{display:block;font:800 13px Nunito,sans-serif;margin-top:2px}`;
    document.head.append(st);
    const d = document.createElement('div'); d.id = 'ptxt';
    d.innerHTML = `<div class="tag">${P.tag}</div><h1>${P.title}</h1><div class="line">${P.line}</div><div class="game">Croc River Swing<small>free to play · link in bio</small></div>`;
    document.body.append(d);
  }, P);
  await page.evaluate(([sk, rays]) => window.__ev(`(()=>{
    const c=document.getElementById('poster'),g=c.getContext('2d');
    // darken the jungle so Mango pops
    let gr=g.createLinearGradient(0,0,0,1920);gr.addColorStop(0,'rgba(8,24,16,.72)');gr.addColorStop(.5,'rgba(8,24,16,.35)');gr.addColorStop(1,'rgba(8,24,16,.85)');
    g.fillStyle=gr;g.fillRect(0,0,1080,1920);
    const cx=540,cy=1020;
    // sunburst rays in the skin's colours
    g.save();g.translate(cx,cy);
    for(let i=0;i<24;i++){g.fillStyle=i%2?${JSON.stringify(rays[0])}:${JSON.stringify(rays[1])};g.globalAlpha=.26;
      g.beginPath();g.moveTo(0,0);g.arc(0,0,1400,i*TAU/24,(i+.55)*TAU/24);g.closePath();g.fill()}
    g.globalAlpha=1;
    gr=g.createRadialGradient(0,0,40,0,0,520);gr.addColorStop(0,'rgba(255,230,150,.75)');gr.addColorStop(.5,'rgba(255,200,80,.25)');gr.addColorStop(1,'rgba(255,200,80,0)');
    g.fillStyle=gr;g.beginPath();g.arc(0,0,520,0,TAU);g.fill();g.restore();
    // flying bananas
    const ban=(x,y,s,r)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);
      g.fillStyle='#ffd23f';g.strokeStyle='#8a5a00';g.lineWidth=2.2;g.beginPath();g.moveTo(-14,-6);g.quadraticCurveTo(0,16,16,-8);g.quadraticCurveTo(2,6,-14,-6);g.fill();g.stroke();
      g.fillStyle='#5a3a10';g.fillRect(14,-11,4,5);g.restore()};
    for(const [x,y,s,r] of [[170,820,3.2,-.5],[905,760,3.6,.6],[130,1330,2.8,.3],[950,1290,3,-.4],[300,600,2,.9],[800,1480,2.2,-.9],[870,560,1.8,.2],[210,1520,2,1.2]])ban(x,y,s,r);
    // Mango, mid-leap, drawn by the game itself
    g.save();g.translate(cx,cy-300);g.rotate(-.12);g.scale(7,7);
    g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=30;g.shadowOffsetY=12;
    paintMonkey(g,SKINS.find(s=>s.id==='${sk}'),true,7,false,false);
    g.restore();
  })()`), [skinId, P.rays]);
  await page.screenshot({ path: outFile });
  await browser.close();
  console.log('saved', outFile);
})();
