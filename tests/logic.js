// Runs the game's own script headlessly (no browser) with a bot player.
// Checks: the script loads, every zone draws, vines stay reachable, levels advance,
// runs end cleanly (chomp / time / win) and scores are recorded.
'use strict';
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
let js = scripts[scripts.length - 1].trim();
if (!js.endsWith('}')) throw new Error('Game script should be wrapped in { }');
const BOOT = "readChallenge();requestAnimationFrame(loop);initDb();track('open',challenge?{via:'challenge'}:{});";
if (!js.includes(BOOT)) throw new Error('Boot line changed: update tests/logic.js');
js = js.slice(0, -1).replace(BOOT, '');

const mk = () => ({ textContent: '', innerHTML: '', hidden: false, style: {}, offsetWidth: 0, className: '', value: '',
  classList: { toggle() {}, remove() {}, add() {} }, focus() {}, blur() {}, listeners: {}, addEventListener(t, f) { this.listeners[t] = f; }, setAttribute() {}, append() {}, click() {},
  getContext() { return new Proxy({}, { get: (o, k) => k in o ? o[k] : (() => ({ addColorStop() {} })), set: (o, k, v) => (o[k] = v, true) }); } });
const ids = {};
const timers = [];
const vib = [];
const sandbox = {
  document: { getElementById: i => ids[i] || (ids[i] = mk()), createElement: () => mk(), addEventListener() {} },
  navigator: { maxTouchPoints: 5, vibrate(p) { vib.push(p); return true; } },
  innerWidth: 390, innerHeight: 760, devicePixelRatio: 2, addEventListener() {}, matchMedia: () => ({ matches: false }),
  localStorage: { _: {}, getItem(k) { return this._[k] ?? null; }, setItem(k, v) { this._[k] = String(v); } },
  location: { hash: '' },
  setTimeout: f => { timers.push(f); return 0; }, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {}, requestAnimationFrame: () => 0, performance: { now: () => 0 },
  crypto: require('crypto').webcrypto, console, Math, JSON, Date, Promise, Array, Object, String, Number, Proxy, Error, Map, Set, Buffer,
};
sandbox.window = sandbox; sandbox.top = sandbox;

const checks = [];
const check = (ok, msg) => { checks.push([ok, msg]); if (!ok) console.log('  FAIL ' + msg); };

const harness = `
const dt=1/60,out={};
const flush=()=>{while(__timers.length)__timers.shift()()};
// every zone draws without errors (including boss, bats, darkness and wind visuals)
start();for(let z=0;z<10;z++){Z=ZONES[z];level=z*10+5;for(let f=0;f<90;f++){update(dt);render()}}
out.zones=true;
// vines at the hardest level, and every zone's twisted vines, stay reachable
let low=1;LK=1.2;for(let i=0;i<60;i++){const p={x:0,L:rnd(150,250),A:rnd(.5,.85),ph:0,w:TAU/rnd(1.3,2.6)};const [v,r]=makeVine(p,28);low=Math.min(low,r.frac)}
out.minWindow=low;out.twist={};
for(let z=1;z<10;z++){level=z*10+9;const tw=twists();let lo=1,n=0,prev={x:0,L:200,A:.7,ph:0,w:TAU/2};
  for(let i=0;i<30;i++){const [v,r]=makeVine(prev,hardOf(level),tw);lo=Math.min(lo,r.frac);if(v.spring||v.slide||v.wind||v.moss||v.snap)n++;prev=v;prev.x=0}
  out.twist[z]={lo,n,has:!!ZONES[z].tw}}
// bot: lets go when a simulated release would land the catch
function bot(maxSeconds,opts={}){
  for(let f=0;f<60*maxSeconds&&state!=='over';f++){
    if(state==='play'&&mon.on>=0&&!opts.hold){
      const v=vines[mon.on],nv=vines[mon.on+1];
      const lock=Math.abs(Math.atan2(Math.sin(v.ph+Math.PI-nv.ph),Math.cos(v.ph+Math.PI-nv.ph)))<.1;
      if(lock&&Math.random()<.35&&trial(v,mon.r,v.ph,nv))release();
    }
    update(dt);render();
    if(boss&&boss.phase==='leap')out.bossLeapt=true;
    if(bats.length)out.batsSeen=true;
    if((state==='dying'||state==='won')&&__timers.length)flush();
  }
}
// the bot is random, so judge its best of three runs
let best1=null;for(let k=0;k<3;k++){startZone=0;start();bot(400);if(!best1||level>best1.level)best1={level,bananas,state,reason}}out.run1=best1;
for(const z of [1,2,3,4,5,6,7,8]){startZone=z;start();bot(45);out['z'+z]={level,state}}
// boss level: the croc leaps
startZone=0;start();level=10;setLevel(false);bot(40);out.boss={reason,state};
// waiting too long in Firefly Swamp lets the water reach you
startZone=7;start();bot(14,{hold:true});out.swamp={reason,state};
// pause freezes the timer
startZone=0;start();for(let f=0;f<60;f++)update(dt);const before=timeLeft;pause();for(let f=0;f<120;f++){if(state!=='paused')update(dt)}out.pauseHeld=Math.abs(timeLeft-before)<1e-9&&state==='paused';resume();out.resumed=state==='play';
// running out of time ends the run
timeLeft=.01;for(let f=0;f<600&&state!=='over';f++){update(dt);if(__timers.length&&state==='dying')flush()}out.timeUp={state,reason};
// time up can never leave Mango hanging: even if he grabs a vine in that same moment, the run ends
startZone=0;start();for(let f=0;f<30;f++)update(dt);timeLeft=.001;update(dt);mon.on=1;mon.from=0;mon.r=vines[1].L*.9;
for(let f=0;f<60*8&&state!=='over';f++){update(dt);if(__timers.length&&(state==='dying'||state==='timeup'))flush()}out.timeUpStuck={state,reason};
// Banana Frenzy: 6 perfects in a row -> 8 s of double bananas, magnet and +5 s
startZone=0;start();for(let f=0;f<10;f++)update(dt);
for(let k=0;k<6;k++){const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L)}
const tBefore=timeLeft;out.frenzy={on:frenzyT>0,streak};
update(dt);const b0=bananas;nanas=[];nanas.push({x:mon.x+120,dy:mon.y-AY+30,got:false,bob:0,gold:false});for(let f=0;f<60;f++)update(dt);
out.frenzy.got=bananas-b0;out.frenzy.pf=document.getElementById('pf').textContent;
// clearing level 99 wins
startZone=9;start();level=99;setLevel(false);goal=1;swings=0;state='play';mon.on=0;caught(1,vines[1],vines[1].L);for(let f=0;f<200;f++){update(dt);render()}flush();out.win={state,reason};
// tries: two failures in your newest zone drop you back one zone; earlier zones and zone 1 never cost tries
const die=()=>{timeLeft=.01;for(let f=0;f<900&&state!=='over';f++){update(dt);if(__timers.length)flush()}};
// Normal: no tries any more; failing your newest zone never takes it away
unlocked=3;triesZone=3;tries=triesMax=2;saveTries();startZone=3;start();die();start();die();start();die();out.normalKeep={unlocked,startZone,msg:document.getElementById('trl').textContent,pill:document.getElementById('lvl').textContent};
// Hardcore keeps tries: first failure leaves 1, earlier zones cost none, a clean clear gives 3
setMode('hc');unlocked=3;triesZone=3;tries=triesMax=2;saveTries();startZone=3;start();die();out.try1={tries,unlocked,msg:document.getElementById('trl').innerHTML};
startZone=1;start();die();out.tryZone1={tries,unlocked};
unlocked=2;triesZone=2;tries=triesMax=2;saveTries();startZone=2;start();level=30;setLevel(false);goal=1;swings=0;state='play';mon.on=0;caught(1,vines[1],vines[1].L);out.cleanBonus={unlocked,tries};setMode('normal');
// hardcore: separate progress; two failures in the newest zone send you back to zone 1
const normalBefore=unlocked;setMode('hc');unlocked=4;triesZone=4;tries=triesMax=2;saveTries();startZone=4;start();die();start();die();
out.hc={unlocked,startZone,msg:document.getElementById('trl').textContent};setMode('normal');out.hcSeparate=unlocked===normalBefore;
// Daily: same jungle for everyone today, whatever the screen size; never touches normal progress
setMode('normal');const nUnlocked=unlocked,nTries=tries;
setMode('daily');start();const lay1=JSON.stringify(vines.slice(0,8).map(v=>[Math.round(v.x),Math.round(v.L),+v.A.toFixed(3)]))+JSON.stringify(nanas.map(n=>Math.round(n.x)));
const W0=W;W=900;LK=1.1;start();const lay2=JSON.stringify(vines.slice(0,8).map(v=>[Math.round(v.x),Math.round(v.L),+v.A.toFixed(3)]))+JSON.stringify(nanas.map(n=>Math.round(n.x)));W=W0;
out.dailySame=lay1===lay2;out.dailyZone=level===dailyZone()*10+1;
die();out.dailyAfter={state,best:bestN};setMode('normal');out.dailyLeftNormal=unlocked===nUnlocked&&tries===nTries;
setMode('normal');start();const lay3=JSON.stringify(vines.slice(0,8).map(v=>[Math.round(v.x),Math.round(v.L),+v.A.toFixed(3)]));out.normalRandom=lay3!==lay1;
// sharing: the link carries the score to beat
bananas=57;level=6;myName='Gilly J';out.link=shareLink();setMode('hc');out.linkHc=shareLink();setMode('normal');
// opening a challenge link switches to that mode and shows the banner
state='menu';location.hash='#beat-hc-120-Kemar';readChallenge();out.chal={mode:gm,n:challenge&&challenge.n,name:challenge&&challenge.name,text:document.getElementById('chT').textContent};
location.hash='';readChallenge();setMode('normal');
// missions, awards and skins
prog=Object.assign(prog,{life:0,frenzies:0,bosses:0,dailyDays:[],ach:{},skin:'classic',mis:null});
setMode('normal');start();for(let f=0;f<5;f++)update(dt);
for(let k=0;k<3;k++){const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L)}
out.ach1={swing:!!prog.ach.swing1,perf:!!prog.ach.perf3};
const ms=todaysMissions();out.missions={n:ms.length,kinds:new Set(ms.map(m=>m.k)).size,same:JSON.stringify(ms)===JSON.stringify(todaysMissions())};
// finishing a mission pays lifetime bananas
const m0=ms[0],life0=prog.life;bump(m0.k,m0.n,m0.k==='streak'||m0.k==='levels');out.missionPaid=prog.life===life0+m0.r&&missionState().done[m0.k];
// skins: locked until earned, then wearable
prog.skin='snow';out.lockedSkin=skin().id;addLife(500);out.snowAt100=skin().id;addLife(250);out.unlockedSkin=skin().id;
prog.skin='pirate';out.pirateLocked=skin().id;unlock('boss1');out.pirateBoss1=skin().id;unlock('boss5');out.pirateOn=skin().id;
// a run's bananas add to lifetime
const lifeB=prog.life;bananas=120;recordRun();out.lifeAdd=prog.life-lifeB;out.hoard=!!prog.ach.run100;
out.runs=runs.length;out.bestN=bestN;
// skin abilities: on in Normal/Hardcore, off in the Daily
Object.assign(prog.ach,{king:1,daily7:1,frenzy25:1});
prog.skin='king';setMode('daily');start();out.abDaily=AB;out.frenDaily=FREN();
setMode('normal');start();out.abKing=AB;out.frenKing=FREN();
for(let k=0;k<4;k++){const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L)}out.kingFrenzy=frenzyT;
prog.skin='yaad';start();out.yaadTime=timeLeft-timeOf(level);
{const v={x:0,L:200,A:.7,ph:.3,w:3,spring:false};AB=null;const a=launchAt(v,180,.3,3)[0]-KX;AB='ninja';out.ninjaBoost=(launchAt(v,180,.3,3)[0]-KX)/a;
 AB=null;out.grabPlain=grabAt(0,200,0,40,AY+150);AB='ginger';out.grabGinger=grabAt(0,200,0,40,AY+150);}
// every ability keeps vines reachable
out.abReach={};for(const id of ['ninja','ginger','pirate']){AB=id;level=60;let lo=1,prev={x:0,L:200,A:.7,ph:0,w:TAU/2};for(let i=0;i<40;i++){const [v,r]=makeVine(prev,hardOf(level),twists());lo=Math.min(lo,r.frac);prev=v;prev.x=0}out.abReach[id]=lo}
AB=null;
// graphics (2026-12-12): catch rings and particles, croc jaws lift when Mango flies low over them, everything draws
setMode('normal');startZone=0;start();for(let f=0;f<5;f++)update(dt);parts=[];rings=[];
{const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L*.5)}out.gfx={normalRing:rings.length===1&&!rings[0].gold,leaves:parts.filter(p=>p.kind==='leaf').length};
parts=[];rings=[];for(let f=0;f<5;f++)update(dt);{const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L)}out.gfx.goldRing=rings.some(r=>r.gold);out.gfx.stars=parts.filter(p=>p.kind==='star').length;
release();mon.y=riverY()-120;for(let f=0;f<40;f++){mon.y=riverY()-120;mon.vy=0;render()}out.gfx.lift=Math.max(0,...Object.values(crocLift));
for(let f=0;f<30;f++){update(dt);render()}out.gfx.drew=true;
// difficulty (2026-12-12): mossy vines must work after Mango slides down; twisted vines get a wider window; gentler curve
{let lo=1,prev={x:0,L:200,A:.7,ph:0,w:TAU/2};level=29;for(let i=0;i<40;i++){const [v]=makeVine(prev,hardOf(level),{moss:1});const r=reachable(v,makeVine(v,hardOf(level),{})[0]);
  const nv=makeVine(v,hardOf(level),{})[0];let ok=0,n=Math.round(TAU/v.w*60);for(let k=0;k<n;k++)if(trial(v,v.L*.98,v.w*k/60,nv))ok++;lo=Math.min(lo,ok/n);prev=v;prev.x=0}out.mossSlid=lo;}
out.curve={h32:hardOf(32),h99:hardOf(99),g99:goalOf(99),g32:goalOf(32)};
{let lo=1;level=35;let prev={x:0,L:200,A:.7,ph:0,w:TAU/2};for(let i=0;i<40;i++){const [v,r]=makeVine(prev,hardOf(35),{slide:1});lo=Math.min(lo,r.frac);prev=v;prev.x=0}out.slideWin=lo;}
// haptics: buzz on catches, perfects, Frenzy and chomps in a real run; never on the menu; the off switch works and is saved
__vib.length=0;out.hap={supported:HAPTIC};
setMode('normal');start();for(let f=0;f<5;f++)update(dt);
{const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L*.5)}out.hap.catch=JSON.stringify(__vib.slice());
__vib.length=0;for(let f=0;f<10;f++)update(dt);{const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L)}out.hap.perfect=JSON.stringify(__vib.slice());
__vib.length=0;startFrenzy();out.hap.frenzy=JSON.stringify(__vib.slice());
__vib.length=0;eaten('fall');flush();out.hap.chomp=JSON.stringify(__vib.slice());
__vib.length=0;start();state='menu';for(let f=0;f<10;f++)update(dt);{const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L)}out.hap.menu=__vib.length;
document.getElementById('hap1').listeners.click();out.hap.saved=localStorage.getItem('crocSwing.haptics');
__vib.length=0;start();for(let f=0;f<10;f++)update(dt);{const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L)}eaten('fall');flush();out.hap.off=__vib.length;out.hap.label=document.getElementById('hap1').textContent;
document.getElementById('hap1').listeners.click();out.hap.backOn=hapOn&&document.getElementById('hap1').textContent==='Buzz on';
// "Next to beat" (2026-12-18): the closest score above yours, ties handled, nothing when alone or on 0
{const R=[{id:'a',name:'Kemar',bananas:120},{id:'b',name:'Gilly',bananas:90},{id:'me',name:'Me',bananas:78},{id:'c',name:'Tash',bananas:50}];
 out.ntb={mid:nextToBeat(R,'me',78),off:nextToBeat(R.filter(r=>r.id!=='me'),null,60),
  top:nextToBeat([{id:'me',name:'Me',bananas:200},{id:'a',name:'K',bananas:120}],'me',200),
  tieAhead:nextToBeat([{id:'me',name:'Me',bananas:80},{id:'b',name:'G',bananas:80}],'me',80),
  tieBehind:nextToBeat([{id:'b',name:'G',bananas:80},{id:'me',name:'Me',bananas:80}],'me',80),
  tieNew:nextToBeat([{id:'a',name:'K',bananas:120},{id:'b',name:'G',bananas:80}],null,80),
  alone:nextToBeat([{id:'me',name:'Me',bananas:50}],'me',50),zero:nextToBeat(R,null,0)};
 setMode('normal');store.set('runs',[]);dbState='ok';uid='me';board.week=R;state='over';bananas=78;showRank();out.ntb.over=document.getElementById('ntb').textContent;
 bananas=90;showRank();out.ntb.one=document.getElementById('ntb').textContent;
 bananas=5;store.set('runs',[{name:'Me',bananas:100,level:5,at:Date.now()}]);showRank();out.ntb.unsent=document.getElementById('ntb').textContent;
 store.set('runs',[]);view='week';renderBoard();out.ntb.board=document.getElementById('bntb').textContent;
 board.week=[{id:'me',name:'Me',bananas:300},...R.filter(r=>r.id!=='me')];renderBoard();out.ntb.boardTop=document.getElementById('bntb').textContent;
 dbState='off';renderBoard();out.ntb.offline=document.getElementById('bntb').textContent;showRank();out.ntb.overOff=document.getElementById('ntb').textContent;}
// gentle weekly streak (2026-12-25): 4 of 7 days, a banana shield covers one missed day, never a "lost" message
{const W0=jmWeek(),T=jmDay(),others=[0,1,2,3,4,5,6].map(i=>weekAdd(W0,i)).filter(d=>d!==T);const wk={};const notes=()=>noteQ.splice(0).join(' | ');
 // old saves without the new fields still load
 prog.wk=undefined;prog.wstreak=0;prog.wbest=0;prog.wdone=0;state='menu';wk.fresh=JSON.stringify(weekState());wk.freshOk=prog.wk.w===W0&&prog.wk.d.length===0;
 // the menu's background monkey never counts a day
 start();state='menu';{const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L*.5)}wk.menuDays=prog.wk.d.length;
 // a real catch counts today once, however many catches
 setMode('normal');start();for(let f=0;f<5;f++)update(dt);noteQ.length=0;
 for(let k=0;k<3;k++){const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L*.5)}wk.today=prog.wk.d.slice();wk.day1note=notes();
 // the 4th day pays 60 lifetime bananas, starts the streak and unlocks Jungle Regular
 prog.wk={w:W0,d:others.slice(0,3)};prog.wstreak=0;delete prog.ach.week1;const l0=prog.life;
 {const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L*.5)}wk.goal={paid:prog.life-l0,streak:prog.wstreak,done:prog.wdone,award:!!prog.ach.week1,note:notes()};
 // the 3rd day says one more to go
 prog.wk={w:W0,d:others.slice(0,2)};{const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L*.5)}wk.day3note=notes();
 // last week on 3 days: the shield keeps the streak and says so once, kindly
 state='menu';prog.wk={w:weekAdd(W0,-7),d:[1,2,3].map(i=>weekAdd(W0,i-7))};prog.wstreak=2;prog.wbest=2;weekState();wk.shield={streak:prog.wstreak,best:prog.wbest,note:prog.wnote};
 renderProgBtn();wk.shield.msg=notes();wk.shield.once=prog.wnote===null;renderProgBtn();wk.shield.again=notes();wk.line=document.getElementById('wkl').textContent;
 // last week done (4 days): streak kept as is
 prog.wk={w:weekAdd(W0,-7),d:[0,1,2,3].map(i=>weekAdd(W0,i-7))};prog.wstreak=5;weekState();wk.kept=prog.wstreak;
 // last week on 2 days, or a gap of a whole week: a fresh start, with no "lost" message anywhere
 prog.wk={w:weekAdd(W0,-7),d:[weekAdd(W0,-7),weekAdd(W0,-6)]};prog.wstreak=5;prog.wbest=5;weekState();wk.short={streak:prog.wstreak,best:prog.wbest};
 prog.wk={w:weekAdd(W0,-14),d:[0,1,2,3].map(i=>weekAdd(W0,i-14))};prog.wstreak=3;weekState();wk.gap=prog.wstreak;
 prog.wk={w:weekAdd(W0,-14),d:[0,1,2].map(i=>weekAdd(W0,i-14))};prog.wstreak=3;weekState();wk.gapShield=prog.wstreak;
 renderProgBtn();wk.freshLine=document.getElementById('wkl').textContent;wk.freshNotes=notes();
 // 4 weeks in a row unlocks Jungle Habit
 setMode('normal');start();for(let f=0;f<5;f++)update(dt);delete prog.ach.week4;prog.wstreak=3;prog.wk={w:W0,d:others.slice(0,3)};{const ni=mon.on+1;caught(ni,vines[ni],vines[ni].L*.5)}wk.habit=!!prog.ach.week4;
 // saved on the phone under crocSwing.prog
 wk.saved=JSON.parse(localStorage.getItem('crocSwing.prog')).wk.w===W0;
 out.wk=wk;}
__out(out);
`;
let result;
sandbox.__timers = timers;
sandbox.__vib = vib;
sandbox.__out = o => { result = o; };
const vm = require('vm');
try { vm.runInNewContext(js + harness + '\n}', sandbox, { timeout: 120000 }); }
catch (e) { console.log('  FAIL script threw: ' + (e && e.stack || e)); process.exit(1); }

check(result && result.zones, 'all 10 zones draw');
check(result.minWindow >= 0.07, 'hardest vines leave a fair timing window (min ' + result.minWindow.toFixed(2) + ')');
for (const [z, r] of Object.entries(result.twist)) {
  check(r.lo >= 0.07, `zone ${+z + 1} twisted vines stay reachable (min ${r.lo.toFixed(2)})`);
  if (r.has) check(r.n > 0, `zone ${+z + 1} actually has twisted vines`);
}
for (const z of [1, 2, 3, 4, 5, 6, 7, 8]) check(result['z' + z].level >= z * 10 + 1, `zone ${z + 1} plays without errors`);
check(result.batsSeen, 'bats appear in Twilight Vale');
check(result.bossLeapt, 'the boss croc leaps on boss levels');
check(result.swamp.state === 'over' && result.swamp.reason === 'swamp', 'the swamp rises and gets you if you wait too long');
check(result.run1.level >= 2, 'bot clears at least one level (reached ' + result.run1.level + ')');
check(result.run1.state === 'over', 'run ends on the results screen');
check(result.pauseHeld, 'pause freezes the timer');
check(result.resumed, 'resume returns to play');
check(result.timeUp.state === 'over' && result.timeUp.reason === 'time', "time running out ends the run as Time's up");
check(result.timeUpStuck.state === 'over' && result.timeUpStuck.reason === 'time', 'time up always reaches the results screen, even if Mango grabs a vine (' + JSON.stringify(result.timeUpStuck) + ')');
check(result.frenzy.on && result.frenzy.streak === 0, 'six perfect catches start Banana Frenzy');
check(result.frenzy.got === 2, 'during Frenzy the magnet pulls in a banana and it counts double (' + JSON.stringify(result.frenzy) + ')');
check(result.win.state === 'over' && result.win.reason === 'win', 'clearing level 99 shows the win screen');
check(result.normalKeep.unlocked === 3 && result.normalKeep.startZone === 3 && result.normalKeep.msg === '' && !/♥/.test(result.normalKeep.pill), 'Normal: failing your newest zone three times keeps it unlocked, with no tries shown (' + JSON.stringify(result.normalKeep) + ')');
check(result.try1.tries === 1 && result.try1.unlocked === 3 && /1 try left/.test(result.try1.msg), 'Hardcore: first failure in the newest zone leaves 1 try (' + JSON.stringify(result.try1) + ')');
check(result.tryZone1.unlocked === 3 && result.tryZone1.tries === 1, 'Hardcore: failing an earlier zone costs no tries (' + JSON.stringify(result.tryZone1) + ')');
check(result.cleanBonus.unlocked === 3 && result.cleanBonus.tries === 3, 'Hardcore: clearing a zone without failing gives 3 tries in the next');
check(result.hc.unlocked === 0 && result.hc.startZone === 0 && /Back to Zone 1/.test(result.hc.msg), 'hardcore sends you back to zone 1 (' + JSON.stringify(result.hc) + ')');
check(result.hcSeparate, 'hardcore progress does not touch normal progress');
check(result.dailySame, 'the daily jungle is the same on every screen size');
check(result.dailyZone, 'the daily starts in today’s jungle');
check(result.dailyLeftNormal, 'playing the daily never changes normal progress or tries');
check(result.normalRandom, 'normal mode still gets a fresh random jungle');
check(/#beat-57-GillyJ$/.test(result.link) && /#beat-hc-57-GillyJ$/.test(result.linkHc), 'share links carry the score and name (' + result.link + ')');
check(result.chal.mode === 'hc' && result.chal.n === 120 && result.chal.name === 'Kemar' && /Kemar got 120 bananas in Hardcore/.test(result.chal.text), 'a challenge link opens the right mode with a banner (' + JSON.stringify(result.chal) + ')');
check(result.ach1.swing && result.ach1.perf, 'awards unlock on the first vine and 3 perfects in a row');
check(result.missions.n === 3 && result.missions.kinds === 3 && result.missions.same, 'three different daily missions, the same all day');
check(result.missionPaid, 'completing a mission pays lifetime bananas');
check(result.lockedSkin === 'classic' && result.snowAt100 === 'classic' && result.unlockedSkin === 'snow', 'Snow Mango unlocks at 750 lifetime bananas (not 500)');
check(result.pirateLocked !== "pirate" && result.pirateBoss1 !== "pirate" && result.pirateOn === "pirate", "Pirate Mango needs Croc Whisperer (10 bosses), not one boss");
check(result.abDaily === null && result.frenDaily === 6, 'abilities are off in the Daily Challenge');
check(result.abKing === 'king' && result.frenKing === 4 && result.kingFrenzy === 10, 'King Mango: Frenzy after 4 perfects, lasting 10 s');
check(result.yaadTime === 3, 'Yaad Mango: +3 seconds per level');
check(Math.abs(result.ninjaBoost - 1.06) < 1e-9, 'Ninja Mango: launches 6% harder');
check(result.grabPlain < 0 && result.grabGinger > 0, 'Ginger: grabs from farther away');
for (const [id, lo] of Object.entries(result.abReach)) check(lo >= 0.05, id + ' ability keeps every vine reachable (worst window ' + lo.toFixed(3) + ')');
check(result.lifeAdd >= 120 && result.hoard, 'run bananas add to lifetime bananas and unlock Banana Hoard (' + result.lifeAdd + ')');
check(result.runs >= 1 && result.bestN > 0, 'runs and best score are saved');
check(result.mossSlid >= 0.1, 'mossy vines still leave a fair window after Mango slides down (worst ' + result.mossSlid.toFixed(2) + ')');
check(result.curve.h32 < 5 && result.curve.h99 <= 18 && result.curve.g99 === 11 && result.curve.g32 === 7, 'difficulty eases in: level 32 is gentle, level 99 needs 11 swings (' + JSON.stringify(result.curve) + ')');
check(result.slideWin >= 0.12, 'sliding vines leave a wide window (worst ' + result.slideWin.toFixed(2) + ')');
check(result.gfx.normalRing && result.gfx.leaves === 6, 'a catch shows a ring and a puff of leaves');
check(result.gfx.goldRing && result.gfx.stars >= 8, 'a perfect catch shows a gold ring and sparkles');
check(result.gfx.lift > 0.5, 'crocs lift their jaws when Mango flies low over them (' + result.gfx.lift.toFixed(2) + ')');
check(result.gfx.drew, 'flight with trail and speed lines draws without errors');
const hp = result.hap;
check(hp.supported, 'haptics are detected where the phone can vibrate');
check(hp.catch === '[12]' || hp.catch === '12', 'a catch gives a short buzz (' + hp.catch + ')');
check(hp.perfect === '[[14,40,14]]', 'a perfect catch gives a double buzz (' + hp.perfect + ')');
check(hp.frenzy === '[[20,40,20,40,40]]', 'Banana Frenzy gives a long buzz (' + hp.frenzy + ')');
check(/\[40,30,90\]/.test(hp.chomp), 'a chomp gives a strong buzz (' + hp.chomp + ')');
check(hp.menu === 0, 'the menu’s background monkey never buzzes');
check(hp.saved === 'false' && hp.off === 0 && hp.label === 'Buzz off', 'Buzz off stops every buzz and is remembered (' + JSON.stringify(hp) + ')');
check(hp.backOn, 'Buzz can be turned back on');
const nt = result.ntb, j = JSON.stringify;
check(nt.mid && nt.mid.need === 13 && nt.mid.name === 'Gilly' && nt.mid.rank === 2, 'next to beat is the player just above you, not #1 (' + j(nt.mid) + ')');
check(nt.off && nt.off.need === 31 && nt.off.name === 'Gilly', 'next to beat works before your score is on the board (' + j(nt.off) + ')');
check(nt.top && nt.top.top, 'top of the board says so (' + j(nt.top) + ')');
check(nt.tieAhead && nt.tieAhead.top && nt.tieBehind.need === 1 && nt.tieBehind.name === 'G' && nt.tieNew.need === 1 && nt.tieNew.name === 'G', 'ties: 1 more passes a player ranked level and ahead (' + j([nt.tieAhead, nt.tieBehind, nt.tieNew]) + ')');
check(nt.alone === null && nt.zero === null, 'nothing to beat when alone on the board or on 0 bananas');
check(nt.over === '🎯 13 more bananas to pass Gilly for #2 this week', 'results screen shows who to pass next (' + nt.over + ')');
check(nt.one === '🎯 1 more banana to pass Gilly for #2 this week', 'one banana reads as singular (' + nt.one + ')');
check(/21 more bananas to pass Kemar for #1/.test(nt.unsent), 'a better run saved on this device counts toward next to beat (' + nt.unsent + ')');
check(nt.board === '🎯 13 more bananas to pass Gilly for #2 this week', 'the leaderboard shows who to pass next (' + nt.board + ')');
check(nt.boardTop === '👑 You’re #1 this week. Keep the lead!', 'the leaderboard says when you lead (' + nt.boardTop + ')');
check(nt.offline === '' && nt.overOff === '', 'no next-to-beat line when the shared board is unreachable');
const wk = result.wk;
check(wk.freshOk, 'weekly streak: old saves without week data start a fresh week (' + wk.fresh + ')');
check(wk.menuDays === 0, 'weekly streak: the menu’s background monkey never counts a day');
check(wk.today.length === 1 && /Day 1 of 4 this week/.test(wk.day1note), 'weekly streak: a real catch counts today once (' + j(wk.today) + ' ' + wk.day1note + ')');
check(wk.goal.paid === 60 && wk.goal.streak === 1 && wk.goal.done === 1 && wk.goal.award && /Week goal done/.test(wk.goal.note), 'weekly streak: the 4th day pays 60 bananas, starts the streak and unlocks Jungle Regular (' + j(wk.goal) + ')');
check(/One more day/.test(wk.day3note), 'weekly streak: day 3 says one more day to go (' + wk.day3note + ')');
check(wk.shield.streak === 3 && wk.shield.best === 3 && /shield covered a missed day/.test(wk.shield.msg) && wk.shield.once && wk.shield.again === '', 'weekly streak: a 3-day week is covered by the banana shield, told once (' + j(wk.shield) + ')');
check(/3 weeks in a row/.test(wk.line), 'weekly streak: the menu shows the streak (' + wk.line + ')');
check(wk.kept === 5, 'weekly streak: a finished week keeps the streak');
check(wk.short.streak === 0 && wk.short.best === 5 && wk.gap === 0 && wk.gapShield === 0, 'weekly streak: a short week or a missed week starts fresh, best kept (' + j(wk.short) + ')');
check(!/lost|broke|miss(ed)? out/i.test(wk.freshLine + wk.freshNotes) && !/in a row/.test(wk.freshLine), 'weekly streak: never a "streak lost" message (' + wk.freshLine + ' ' + wk.freshNotes + ')');
check(wk.habit, 'weekly streak: 4 weeks in a row unlocks Jungle Habit');
check(wk.saved, 'weekly streak is saved in crocSwing.prog');

const bad = checks.filter(c => !c[0]).length;
console.log(`logic: ${checks.length - bad}/${checks.length} passed`);
process.exit(bad ? 1 : 0);
