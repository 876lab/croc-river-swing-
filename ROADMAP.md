# Croc River Swing roadmap

## Owner

The owner lives in Jamaica and plays on his iPhone. He wants a game people keep coming back to, a leaderboard that friends compete on, and in time money from the game through monetization and sponsors. He reads summaries on his phone: keep them short, plain and free of jargon.

## Architecture

- `index.html`: the whole game in one file (canvas drawing, physics with zone twists, bosses, procedural music and sound, leaderboard client). No build step. `trial()` and `makeVine()` guarantee every gap is reachable, twists included.
- `icon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `manifest.json`: app icon and home-screen install.
- `version.json` and `const VERSION` in index.html: when they differ, players see a "New version ready" notice.
- `server/`: the leaderboard API (`server.js`, Node 18+, no dependencies) and `setup.sh`, which the owner runs on his DigitalOcean droplet.
- `tests/`: `run.sh` runs everything. `logic.js` runs the game script headlessly with a bot player, `server.js` exercises the API, and `browser.js` clicks through the screens in Chromium at 390 px and saves screenshots to `tests/out/`.
- Hosting: GitHub Pages from `main` at https://876lab.github.io/croc-river-swing-/
- Claude version: https://claude.ai/artifact/B5pZfASucWua7SLBJeQDrT (same index.html plus icon files). There, the leaderboard uses the artifact's own shared database, because the artifact cannot call outside servers.
- Player stats: the server's `/event` endpoint counts anonymous plays; the owner's private page is `/stats?key=STATS_KEY` (the key is in /etc/croc-leaderboard.env, and setup.sh prints the link). Use it to judge what to build: where runs end shows which zone is too hard.
- Modes: Normal, Hardcore and Daily. Daily uses a seeded layout (`vr`/`seeded()`, `genW`/`genLK` fixed so every screen gets the same jungle) and keys under `crocSwing.daily.<day>.`. Days and weeks are Jamaica time (`jmDay`, `jmWeek`).
- Progress: `crocSwing.prog` holds lifetime bananas, award unlocks, counters, the chosen skin and today's mission progress (shared across modes). Skins are drawn by `paintMonkey(ctx, skin, …)`, and new ones are an entry in SKINS (fur/tail/face colours plus an optional accessory).
- Boards: normal (all time), week (Normal runs, from Monday), daily (per day), hc. In Claude: `scores`, `weekscores`, `dailyscores`, `hcscores`, with day/week fields. Hardcore progress uses localStorage keys prefixed `crocSwing.hc.`, and its leaderboard is `hcscores/<viewer id>` in Claude and `board=hc` on the server.
- Leaderboard server: live at https://157.245.98.232 and https://157-245-98-232.sslip.io (some Wi-Fi blocks sslip.io; the game uses whichever answers; `LB_APIS` in index.html) on the owner's DigitalOcean droplet (shared with Futures Radar; Caddy serves HTTPS and ufw allows ports 80/443).
- Leaderboard: inside Claude it uses the artifact db (`scores/<viewer id>`). On GitHub it uses the server at `LB_API` in index.html. With no server it falls back to this device only.

## Binding rules

1. **Every change bumps the version.** Change `const VERSION` in index.html and `version.json` together. tests/run.sh checks that they match.
2. **Keep it fair.** Every new vine must stay reachable: makeVine checks this, and tests/logic.js holds the minimum timing window. Never make a run unwinnable to push a purchase.
3. **Privacy.** Stats stay anonymous: a random device id, never names, the leaderboard id or anything personal. Don't add third-party analytics without the owner.
4. **Never break saved data.** Keep the localStorage keys under `crocSwing.*` (Hardcore under `crocSwing.hc.*`) and the leaderboard document shape `{name, bananas, level, at}`. When adding a field, give it a default.
4. **Leaderboard server.** Don't make breaking changes to the API (`GET /scores`, `POST /scores`). If you change anything in `server/`, the summary must tell the owner to re-run `sudo bash croc-river-swing-/server/setup.sh` after `git pull` on the droplet. Never touch the droplet yourself.
5. **Player-friendly engagement.** Allowed: clear goals, levels, medals, missions and achievements, daily challenges, cosmetic unlocks, near-miss and "almost there" feedback, leaderboards, sharing. Not allowed: fake scarcity or countdown pressure to buy, paid random rewards (loot boxes), pay-to-win, guilt or nagging, hidden costs, or tricks aimed at children.
6. **Money and sponsors.** Players may be children, so no personalized or behavioural ads. Any ad or sponsor must be clearly labelled ("Sponsored"), contextual, and capped in how often it shows. Sponsor content uses local files and plain links (`rel="sponsored noopener"`), never third-party scripts. Ad networks, payments, in-app purchases, accounts, analytics, trackers, API keys and paid services all need the owner's decision first. Research them and write recommendations, but don't build them.
7. **Look and feel.** Mobile-first at 390 px, one-tap play, the jungle look, 44 px tap targets, and plain English. Keep the Claude version working: no external scripts, and fetch only the game's own files.
8. **One focused improvement per run.** Never remove a feature, never change repository settings or hosting, never delete branches.

## Plan (owner, 2026-12-08)

1. **Now: players and a live leaderboard.** Get the DigitalOcean leaderboard running, get friends playing, and make the game easy to share. All backlog work goes toward this first.
2. **Later: money.** Start once the leaderboard is live and there's a steady group of players. The owner decides when. Don't build any of the "Stage 2" items until he says go.

## Backlog

### Stage 1: players and leaderboard (build these first, in order)

- [x] **Done 2026-12-08 (evening): share text gets dropped on X.** Still check on X after posting that the og.png card shows. The iOS share sheet sends `text` and `url` separately, and X (and some other apps) keep only the link. In shareRun(), send one combined text with the link inside (`text: text+' '+url`, no separate `url`), and check that WhatsApp still shows the preview card. Also confirm the og.png card shows on X after posting.

- [x] **Done 2026-12-08 (evening): harder skin unlocks + skin abilities** (Ninja Leap is a 6% harder launch, built into launchAt so vine generation and reachability stay consistent).
  - Harder unlocks: Snow Mango 500 lifetime bananas, Ginger 1,500, Night Monkey 4,000, Golden Mango 10,000. Pirate Mango needs Croc Whisperer (beat 5 bosses), Ninja Mango a new award "Frenzy Master" (25 Frenzies), Croc Hunter a new award "Hardcore Legend" (clear Zone 3 in Hardcore), Yaad Mango a new award "Yaad Regular" (play the Daily on 7 different days). King Mango is unchanged. Social Monkey stays as an award without a skin.
  - One ability per skin, active in Normal and Hardcore and OFF in the Daily Challenge (say so on the Monkeys tab):
    - Ninja Mango, Ninja Leap: launch about 12% farther (scale velocity in release()).
    - Golden Mango, Banana Magnet: always-on small magnet (radius about 140, slower than Frenzy's).
    - Ginger, Long Arms: bigger grab reach (GRAB + about 10 in grabAt via a run-level bonus).
    - Pirate Mango, Treasure Hunter: banana chance 75% to 95%, golden 10% to 18% (in addVine).
    - King Mango, Royal Frenzy: Frenzy after 4 perfects (not 6), lasting 10 s. Update the "Perfect x/6" pill.
    - Night Monkey, Night Vision: lighter darkness in Moonlit Jungle, and the Perfect zone starts at 80% of the vine instead of 84% (also the glowing tip).
    - Snow Mango, Cool Grip: mossy and cracked vines hold 50% longer (grip0).
    - Croc Hunter, Croc Sense: boss warning 50% longer, swamp rises about 35% slower.
    - Yaad Mango, Yaad Spirit: +3 seconds at the start of every level.
  - Show each skin's ability on its card. Update the tests (awards count, unlock thresholds) and add tests for a few abilities plus "abilities off in Daily". Existing unlocks under the old rules may re-lock; mention it in the changelog.

- [x] **Owner request (done 2026-12-08):** set `LB_API` in index.html to the address `server/setup.sh` prints, once the owner sends it. Then check that the GitHub version posts and reads scores on both boards (Normal and Hardcore) and that the open board refreshes every 10 seconds.
- [x] **Share your run (done 2026-12-08):** a "Share" button on the results screen. Use the Web Share API where it's available (GitHub Pages on phones), otherwise copy the text "I got N bananas on level L in Croc River Swing! https://876lab.github.io/croc-river-swing-/". Never claim it was sent. Include the medal and mode ("Hardcore") when relevant.
- [x] **Challenge a friend (done 2026-12-08):** a "Beat my score" link (`#beat-<bananas>`, a plain hash per the page rules) that opens the game with a banner such as "Your friend got 85 bananas. Can you beat it?". The result screen says whether you beat it.
- [x] **Daily challenge (done 2026-12-08, with a daily leaderboard and a weekly board):** a seeded vine layout that's the same for everyone each day, with its own daily best saved on the device. A daily leaderboard would need a server change (rule 4).
- [x] **Missions and achievements (done 2026-12-08: 3 seeded daily missions, 16 awards):** 10–15 goals, such as "3 perfects in a row", "grab a golden banana" or "clear a zone without dropping". Show progress on the menu and reward with cosmetic unlocks.
- [x] **Monkey skins (done 2026-12-08: 10 skins):** cosmetic monkeys unlocked with lifetime bananas. This lays the groundwork for future optional paid cosmetics.
- [x] **Haptics (done 2026-12-11):** buzz on catches, perfects, Frenzy, level clears, snaps, bat hits and chomps, with a "Buzz on/off" switch in the pause menu (`crocSwing.haptics`). Android uses `navigator.vibrate`; iPhone Safari has no vibrate, so it flicks a hidden switch, which ticks only on iOS versions that allow it (reportedly blocked from iOS 26.5). The switch is hidden on devices with neither.
- [x] **Owner request (done 2026-12-12): make the middle of the game fair.** Mossy and sliding vine fixes, gentler curve, softer bats and bosses, no tries in Normal.
- [ ] **Owner to decide: one free save per run.** The first fall in a run, Mango grabs the vine again instead of being eaten. Biggest effect on how far people get, but it changes how scores compare with older ones.
- [x] **Done 2026-12-18: "Next to beat" (goal-gradient, research 2026-12-11):** on the results screen and leaderboard, show the score just above yours on the board you played ("12 more to pass Kemar"), not only #1. Leaderboards work like a hidden goal, and the next spot up is a closer, more motivating one.
- [x] **Done 2026-12-25: gentle weekly streak (research 2026-12-11):** "Play 4 of 7 days this week" with a small cosmetic reward, one free "banana shield" repair per week, and never a "streak lost" message. Store it in `crocSwing.prog` with a default. Broken streaks shown prominently make people quit; repairable ones don't.
- [ ] **Head-start progress bars:** zone and mission progress bars that start part-filled (for example, counting the level you start on), so the goal looks closer (goal-gradient effect).
- [ ] **"You passed Kemar!" (research 2026-12-18):** when a run lifts you past players on the board you played, the results screen names them ("You passed Kemar and Tash!") with a small burst. It celebrates the goal "Next to beat" sets. Compare the board from before the run with your new best; no server change needed.
- [ ] **Show your monkey on the share card (research 2026-12-18):** Crossy Road's characters drove sharing. Add the player's chosen skin to the share message text ("…playing as Ninja Mango") and, where the phone allows sharing images, a small picture of Mango in that skin, drawn by `paintMonkey`. Local drawing only, no uploads.
- [ ] **"What this game stores" note (research 2026-12-25):** a short plain-English page or panel, linked from the menu's privacy line: what the game keeps on the phone (`crocSwing.*`), what it sends (an anonymous play count with a random device id, and your leaderboard name and scores), why, and how long the server keeps it (read `server/` to state it truthfully). This answers what the FTC's December 2026 warning letters said children's sites leave out. No tracking added. If the server has no retention limit, propose one to the owner rather than changing `server/`.

### Fair play: remove cheaters, make cheating and bots hard (owner request 2026-12-08, after the skins work)

Be honest in summaries: a game that runs in the browser can never be made cheat-proof, so the goal is to make cheating slow and costly, catch the obvious cases, and make removal one tap. Each step below is its own run. Steps that change `server/` need the owner to re-run the installer.

- [ ] **One-tap removal for the owner:** a private admin page on the server (`/admin?key=ADMIN_TOKEN`, phone-friendly) listing every board with Delete and Ban buttons. Banned players (by leaderboard id and device id) can't post again. Show a "flagged" marker on suspicious scores (next item).
- [ ] **Plausibility checks on the server:** reject or flag scores that can't happen, such as more bananas than the levels reached allow, a run that ended faster than the levels could be cleared, too many runs per minute from one device or IP, or sudden huge jumps. Keep thresholds generous so real players are never blocked; prefer "flag for the owner" over "reject".
- [ ] **Run tickets:** at run start the game asks the server for a signed ticket (run id, start time, seed). A score is only accepted with a valid, unused ticket and a believable duration. This stops faking a score with a single web request.
- [ ] **Replay verification (strongest):** the game records the moments the player taps (and the seed). On submit, the server re-plays the run with the same physics (move the physics into a shared module with a fixed time step, so the browser and Node give identical results) and only accepts the score it computes itself. Show a small "verified" tick; the weekly and daily boards could accept verified runs only.
- [ ] **Harder for bots and AI:** a bot can read the vines' motion and compute the perfect release, so (a) add small unpredictable variation that humans don't notice but breaks pre-computed timing (tiny random swing-speed drift, gusts, banana positions decided late), seeded by the server ticket so replays still verify; (b) server-side checks for inhuman play, such as near-identical reaction times across hundreds of swings, perfect rates far above the best humans, or no idle time ever. Flag these for the owner rather than auto-banning.
- [ ] **Research first:** before building, look up how browser games (for example on CrazyGames or Poki, and open-source leaderboard projects) handle cheating, and record what works and what's overkill in RESEARCH.md.

### Stage 2: money (waiting for owner; research and keep RESEARCH.md current, but don't build)

- [ ] **Waiting for owner: "Watch an ad, get your try back."** When a player loses a try in their newest zone, offer one opt-in rewarded ad to win it back, at most once per zone attempt. It's never forced, the game stays fully playable without it, and no button shows when no ad is available. Build it behind a small ad adapter so the network can change, and keep the Claude artifact version ad-free (it can't load outside scripts).
- [ ] **Waiting for owner: publish on CrazyGames first.** Their SDK provides rewarded and midgame ads with a revenue share (€100 minimum payout, monthly, PayPal or wire via Tipalti). Only their SDK's ads are allowed there. The owner creates the developer account. Then integrate the SDK (loading, gameplay start/stop, rewarded ads) in a CrazyGames build, so the GitHub version stays ad-free unless the owner decides otherwise.
- [ ] **Waiting for owner: Poki (optional).** Curated: 50/50 on Poki traffic, 100% on traffic we bring. They prefer web-exclusive deals, so weigh that against CrazyGames before applying.
- [ ] **Waiting for owner: Google AdSense H5 Games Ads on our own site.** This needs a custom domain (about US$10–15 a year; GitHub Pages supports custom domains), an AdSense account (18+), approval for the H5 Games Ads beta, a privacy policy and consent handling.
- [ ] **Waiting for owner: local sponsors.** A `SPONSORS` list in index.html (empty by default, so nothing shows). For each sponsor: name, logo file in `sponsors/`, link, message, and where it shows. A labelled "Sponsored" card on the results screen and an optional "presented by" line on a zone banner, capped at once per run. Plus a README section on adding a sponsor, and a test that nothing shows when the list is empty.
- [ ] **Waiting for owner: "Supporter pack"** (no ads plus exclusive skins). Research 2026-12-25: Stripe doesn't support Jamaica, so the simplest route is a fixed-price Ko-fi shop item paid through PayPal (Ko-fi keeps 5%) that delivers an unlock code; the game would accept the code to unlock an exclusive skin, with no gameplay edge. Avoid Lemon Squeezy (closing March 2027). Needs the owner to set up the Ko-fi shop item and decide the price.
- [ ] **Waiting for owner: first local sponsor, small and month-long (research 2026-12-11).** No published prices exist for Jamaican game sponsorships, so start with one local business on a flat monthly fee or a trade (prizes for the weekly contest), shown as one "Sponsored" card on the results screen (builds on the "local sponsors" item above). Keep it outside play, with local image files only and no tracking, since children may play (COPPA as amended in 2025, FTC kids' advertising guidance).

- [ ] **Waiting for owner: weekly contest "presented by" a local sponsor (research 2026-12-18).** Digicel, Pizza Hut and SportsMax have already paid for Jamaican gaming tournament prizes (J$10,000–100,000). Pitch one local brand a small weekly prize for the This-week #1 (phone credit or a food voucher), shown as one "Sponsored" card plus a "presented by" line on the This-week tab. Needs simple contest rules (no purchase needed, how the winner is picked, a parent's OK for under-18 winners). Builds on the "local sponsors" item.
- [ ] **Waiting for owner: if the game ever goes into the App Store,** plan for app store age checks: Texas's SB 2420 has been in force since 4 June 2026 and needs Apple's Declared Age Range API and a parent's consent for minors (fines up to US$10,000 per violation). The web version isn't affected.

- [x] **Ko-fi tips (2026-12-08):** https://ko-fi.com/mangothemonkey, "Buy Mango a banana" at $3, PayPal connected. A quiet "🍌 Buy Mango a banana" link sits on the menu and results screen (never a popup, never during play). On Ko-fi, check the owner opted out of "Contributor" status, which charges 5% even on one-time tips.

### Stage 3: Mango art, shop and plush (owner request 2026-12-08; waiting for owner, money rules apply)

- [ ] **Mango art pack for the Ko-fi gallery.** Render high-resolution Mango images straight from the game's own drawing code (`paintMonkey`), in every skin and pose (swinging, flying, celebrating, with King Snapjaw), plus phone wallpapers. Mango is our own character, so these are ours to use and sell. Save them in `art/` and deliver as PNGs.
- [ ] **Sell digital graphics: start in the Ko-fi Shop, no new website needed.** Ko-fi Shop sells digital downloads with automatic delivery for a 5% fee on the free plan (Gold, $12 a month, removes it). Products: wallpaper packs, sticker packs (WhatsApp sticker set), printable colouring pages, a "Mango and King Snapjaw" poster. Add a "Shop" link in the game next to the support button.
- [ ] **Later, our own shop site.** Only if Ko-fi sales justify it: a simple shop page on GitHub Pages (same style as the game) that links to each Ko-fi product, or a custom domain shared with the AdSense plan.
- [ ] **NFTs: owner decision, research first.** Claude can't mint them: minting needs the owner's own crypto wallet and payment of network fees, and is a money decision. Before deciding, research in RESEARCH.md: current demand for game-character NFTs, the cheapest low-fee chains, marketplaces that accept Jamaica-based sellers, tax, and how players feel about NFTs in games (many dislike them). Plain art downloads on Ko-fi are the simpler first step and earn from the same art.
- [ ] **Mango plush (teddy).** Don't pay for stock up front: use a pre-order campaign so it's only made if enough people buy. Options: Makeship (crowdfunded plush campaigns, they help design it) or Fourthwall (300-unit minimum per design, sample about $150–200, pre-orders up to 3 weeks). Before applying: a plush reference sheet of Mango (front, side, back, colours) drawn from the game art, and a player count large enough to sell about 300. Use the stats page to judge when the audience is big enough.

## Notes from runs

- 2026-12-25 (weekly run): Researched streak design (goals with a spare day, flexible days, Duolingo's tests, "lures" in children's apps), browser-game ad earnings, payment options from Jamaica (Stripe no, PayPal and Ko-fi yes), and new children's privacy actions (FTC warning letters of 22 Dec 2026, UK ICO review); see RESEARCH.md. Built the gentle weekly streak: play on 4 of 7 days for +60 lifetime bananas, a banana shield that covers one missed day a week, a streak count, two new awards, and never a "streak lost" message. Skipped "one free save per run" (owner's decision). Added a "What this game stores" note to Stage 1 and payment details to the Supporter pack. Note for future runs: a few logic checks use random vines and very occasionally fail on their own (seen this run for mossy vines, croc jaws and bats, also on the unchanged game); re-run before suspecting a change. Next run: head-start progress bars.

- 2026-12-18 (weekly run): Researched nearby-goal leaderboards, near-misses (mixed evidence), ad and purchase revenue by country, CrazyGames' ad guidance, a Jamaican gaming sponsor precedent (Digicel, Pizza Hut, SportsMax prizes) and app store age-check laws (RESEARCH.md). Built "Next to beat": the results screen and leaderboard show who to pass next and how many bananas it takes, or "You're #1 … Keep the lead!". Tested with a stand-in leaderboard server, since this run couldn't reach the real one. Skipped "one free save per run" because it's the owner's decision. Added two Stage 1 ideas ("You passed Kemar!", your monkey on the share card) and two owner items (sponsored weekly contest, App Store age checks). Next run: gentle weekly streak.

- 2026-12-12 (owner request, graphics): Built the first two graphics ideas, livelier crocs (they react to Mango) and Mango's animation and catch effects. Still open, if the owner wants them: a richer jungle (bark, ferns, falling leaves, birds), animated zone title cards and a Frenzy edge glow, and hiding the menu monkey's floating text behind the menu card.

- 2026-12-12 (owner request: players stuck around level 32): Rebalanced with a simulated human-like player run through the real game code.
  - **Before (share of runs finishing each zone):** zones 1–2 about 50%, zones 3–4 about 2%, zone 5 and later about 5% or less.
  - **Causes:** mossy vines (unfair slide), sliding vines (anchor pulled back on release), bats (near-certain death), a steep curve around level 21, and the Normal drop-back rule.
  - **After:** zones 1–4 55–70%, zones 5–7 about 30%, zones 8–9 11–16%. The temple is still very hard (a few in 200 simulated runs win from level 91); tune it with real data if players reach it.
  - **Check against real data:** the stats page's "where runs end" chart.
  - **Next for retention:** an optional "one free save per run" (owner to decide; it changes score comparisons), then "Next to beat".

- 2026-12-11 (weekly run): Researched retention, ad prices and sponsor and children's ad rules (RESEARCH.md). Built haptics with a Buzz on/off switch in the pause menu. On iPhone, web pages can't vibrate; the hidden-switch tick works only on some iOS versions, so the owner may feel nothing on his phone (Android players will). Fixed a flaky cleanup in tests/server.js (no server code changed). Added three Stage 1 ideas from the research: "Next to beat", a gentle weekly streak, and head-start progress bars. Next run: "Next to beat".

- 2026-12-08: Added daily missions, 16 awards and 10 monkey skins with the owner. Stage 1 left: haptics. Good next ideas: seasonal skins (Christmas, Independence Day), a mission streak, more awards for Hardcore and Daily.

- 2026-12-08: Built the growth kit with the owner: share button, beat-my-score links, link preview image, Daily Challenge, weekly board and 4 leaderboard tabs. The owner is promoting in WhatsApp groups, on TikTok/Reels and with weekly contests. Next in Stage 1: missions, skins, haptics. Watch the stats page for shares and challenge visits.

- 2026-12-08: The owner's home Wi-Fi blocks sslip.io (mobile data works). Added the IP-address endpoint. If that ever fails, the lasting fix is a real domain (about US$10–15 a year, also needed later for AdSense).

- 2026-12-08: The leaderboard server went live on the droplet and the GitHub version now posts to it. Fixed a setup.sh bug that quit silently when ports 80/443 were free.

- 2026-12-07: Added zone twists, bosses, music and sound, and the Mango and King Snapjaw story (with Claude). The weekly run should check balance in later zones: bot runs clear zones, but human feedback matters more.

- 2026-12-07: Project set up with Claude. 99 levels, ten zones, medals, the shared Claude leaderboard, the DigitalOcean server code (not yet installed), app icon, pause menu, update notice and tests.
