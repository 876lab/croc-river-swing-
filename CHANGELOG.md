# Changelog

## 2026-12-25: gentle weekly streak

- New weekly goal: play on 4 days in a week (Monday to Sunday, Jamaica time) for +60 lifetime bananas. A day counts as soon as Mango catches a vine in any mode.
- Banana shield: if you finish a week on 3 days, the shield covers the missing day and your streak carries on. You get a new shield every Monday. The game tells you once, kindly, when the shield saved your streak.
- Streak: the menu shows "🗓️ This week: 2 of 4 days · 🔥 3 weeks in a row". The Missions tab has a weekly card with the seven days, a progress bar, the shield and your best streak. A short week quietly starts fresh. There is never a "streak lost" message, no timer and nothing to buy.
- Two new awards (21 in all): Jungle Regular (play 4 days in one week) and Jungle Habit (hit the week goal 4 weeks in a row).
- Saved in `crocSwing.prog` with defaults, so older saves load as they are. No server or leaderboard changes.
- Menu spacing is a touch tighter, so the new line fits on a 390×760 phone without scrolling.
- Why: broken streaks shown prominently make people quit, and repairable ones don't (Silverman & Barasch). Goals with a built-in spare beat both easy and hard goals (Sharif & Shu 2017). "Any 4 days" beats fixed days (Beshears, Milkman et al. 2021). Many children's apps use pressure tactics, so this one has none (Radesky et al. 2022).
- Tests: 12 logic checks and 6 browser checks. They cover: day counting (once per day, never by the menu's monkey), the 4th-day reward and award, the shield, a fresh start after a short or missed week with no "lost" wording, Jungle Habit, saving, the weekly card at 390 px, and the menu fitting a 760 px screen.
- Research: see RESEARCH.md (2026-12-25). Sources: Sharif & Shu (UCLA Anderson Review), Beshears et al. 2021 (PMC), Duolingo blog, Radesky et al. 2022 (PMC), GameAnalytics and AppsFlyer via GameDev Reports, Nitro via PPC Land, Poki State of Web Gaming 2026, Stripe, PayPal, Ko-fi, Lemon Squeezy and itch.io help pages, FTC (COPPA warning letter template, age-check policy statement), Davis Polk, Freeths (ICO), ASA, Jamaica Gleaner, Caribbean National Weekly.

## 2026-12-18: "Next to beat"

- Results screen: under your rank, a line shows the closest player ahead of you on the board you just played and how many bananas you need to pass them. For example, "🎯 13 more bananas to pass Gilly for #2 this week". The board is This week for Normal, Today for the Daily and Hardcore for Hardcore. If nobody is ahead, it says "👑 You're #1 this week. Keep the lead!".
- Leaderboard: the same line for whichever tab you're viewing.
- Uses your best on that board, including a better run saved on this phone that hasn't been sent yet. Ties count fairly (1 more banana passes someone level with you and ranked ahead). Nothing shows when you're alone on the board or the leaderboard can't be reached. No server or saved-data changes.
- Why: nearby goals push players harder than #1 alone, especially players lower down the board (Na & Han 2023), and players like seeing the full board too (Lessel et al. 2022). So we kept the full board and added the next spot up.
- Tests: logic checks for who to pass, ties, singular wording, unsent runs and offline. A browser check with a stand-in leaderboard server confirms the line on both screens and that the results screen still fits a 390 px phone.
- Research: see RESEARCH.md (2026-12-18). Sources: Lessel et al. 2022 (CHI PLAY), Na & Han 2023 (Internet Research), Finserås et al. 2021, Pocket Gamer and Trusted Reviews (Crossy Road), Sensor Tower via GameDev Reports, CrazyGames docs, Global Games Forum (Wooga), denis-obrien.com (Digicel GameNation), MacRumors (Texas SB 2420), FTC.

## 2026-12-12 (later): livelier crocs and Mango (owner request)

- Crocs: bigger and out in the river, with a proper snout, back ridges, a wagging tail, yellow slit eyes that blink, and ripples. They patrol slowly and lift their jaws, showing their teeth, when Mango flies low over them.
- River: reeds along the bank, sparkles on the water and a bright waterline.
- Mango: arms reach wide for the next vine in flight, with hands gripping the vine when he hangs. He stretches when he catches a vine, squashes as he jumps, blinks, and leaves a fading trail and speed lines in flight (off with Reduce Motion).
- Catches: a soft ring and a puff of leaves; a perfect catch gives a gold ring and sparkles.

## 2026-12-12: easier middle of the game (owner request)

Players were stuck around level 32. Simulated runs (a player with human reaction times, timing wobble and the odd hesitation) showed the game got much harder from level 21. In the simulation only 1–2% of runs finished zones 3 and 4. Now about 55% do, and the game gets harder gradually through to the temple.
- Mossy vines (Misty Falls) were unfair: Mango slid far down while hanging, which shrank the working window by about 40%, and the reachability check never tested that. He now slides less, and the check tests the slid-down grip.
- Sliding vines (Sunset Ridge) pulled their anchor backward just as you let go. They now move with your swing and slide about half as far.
- A gentler difficulty curve: gaps, swing speed and timing windows ease in through the middle zones, and the top difficulty is lower. Every vine has a wider guaranteed window (more again for twisted vines). Late levels need fewer swings (11 at most, was 13).
- Mossy and cracked vines hold a little longer. Bats are rarer and knock Mango off course instead of stopping him dead. The temple mixes in fewer twisted vines.
- Boss levels: a longer warning before the croc leaps, and fewer leaps.
- Normal mode has no tries now: a zone you reach stays unlocked, so failing no longer sends you back a zone. Hardcore keeps its 2 tries and the drop back to Zone 1.
- The Daily Challenge layout changes with the new curve (still the same for everyone each day). Scores may run higher from now on.

## 2026-12-11

- Phone buzz (haptics): a light buzz when Mango catches a vine, a double buzz on a perfect, a long one for Banana Frenzy and level clears, and a strong one on a chomp, snapped vine or bat hit. Only in real runs, never on the menu. Turn it off with "Buzz on/off" in the pause menu (remembered on the device). Android phones vibrate. iPhones get a light tick only on iOS versions that allow it, because iPhone Safari doesn't let web pages vibrate.
- Tests: haptics checks, and the server test now waits for the server to stop before cleaning up (it sometimes failed for no real reason).
- Research: retention benchmarks, leaderboards and streaks, ad prices, COPPA 2025 and sponsor rules (see RESEARCH.md). Sources: caniuse (navigator.vibrate), ios-haptics README, GameAnalytics 2026 benchmarks, Landers et al. 2017, Kivetz et al. 2006, Silverman & Barasch, TopOn 2025 H1, AppsFlyer, FTC, Federal Register (COPPA rule), Apple and Google Play policies.

## 2026-12-08 (evening)

- Skins a bit harder again (owner request): Snow 750, Ginger 2,500, Night 6,000, Golden 15,000 lifetime bananas; Croc Whisperer 10 bosses (Pirate), Frenzy Master 40 Frenzies (Ninja), Hardcore Legend clear Zone 4 (Croc Hunter), Yaad Regular 10 Daily days (Yaad).
- Every monkey now has an ability (on in Normal and Hardcore, off in the Daily Challenge so it stays fair): Snow Mango Cool Grip, Ginger Long Arms, Night Monkey Night Vision, Yaad Mango Yaad Spirit (+3 s per level), Pirate Mango Treasure Hunter, Croc Hunter Croc Sense, Ninja Mango Ninja Leap, Golden Mango Banana Magnet, King Mango Royal Frenzy. Each card shows its ability.
- Harder unlocks: Snow 500, Ginger 1,500, Night 4,000, Golden 10,000 lifetime bananas. Pirate needs Croc Whisperer (5 bosses), Ninja needs the new Frenzy Master (25 Frenzies), Croc Hunter the new Hardcore Legend (clear Zone 3 in Hardcore), Yaad Mango the new Yaad Regular (Daily on 7 days). 19 awards now. Skins unlocked under the old rules may lock again until earned.
- Sharing sends one message with the link inside, so X keeps the text.
- The Ko-fi "Buy Mango a banana" link is on the menu and results screen; the menu fits phone screens; the menu's background monkey no longer earns awards.

## 2026-12-08

- Missions & monkeys (new menu button):
  - Daily missions: three a day (easy, medium, hard), the same for everyone, new at midnight Jamaica time. For example "Hit 4 perfects in a row" or "Clear 10 levels in one run". They pay 20–80 lifetime bananas.
  - Awards: 16 achievements, from First Swing to Golden Banana (beat King Snapjaw), with progress shown for counting ones.
  - Monkeys: 10 skins, looks only. Snow Mango, Ginger, Night Monkey and Golden Mango unlock with lifetime bananas (100/300/750/2,000). Yaad Mango (Jamaica-colours bandana, for sharing), Pirate Mango (Boss Slayer), Croc Hunter (Hardcore Hero), Ninja Mango (Frenzy Fiend) and King Mango (Golden Banana) unlock with awards.
  - Lifetime bananas = every run's bananas plus mission rewards. They never change leaderboard scores.
- Fix: a page-wide canvas style no longer swallows the skin previews.

- Growth kit:
  - Share score: a button on the results screen opens the phone's share sheet (WhatsApp and the rest), or copies the message. The message carries your score and medal plus a "Beat my score" link.
  - Beat-my-score links (`#beat-432-Gilly`, `#beat-hc-…`, `#beat-daily-YYYYMMDD-…`): the game opens in the right mode with a banner ("Gilly got 432 bananas. Can you beat it?") and says on the results screen whether you beat it.
  - Link previews: a picture card (og.png) with title and description when the link is pasted in WhatsApp and similar apps.
- Daily Challenge (new mode): the same jungle for everyone each day (seeded layout, same on any screen), starting in one of the first four zones. Play it as often as you like; your best today counts. It never changes Normal or Hardcore progress, and a new one starts at midnight Jamaica time.
- Leaderboard tabs: Today (daily), This week (Normal, resets Monday), All time, Hardcore. The board opens on This week for Normal players, so newcomers have a board they can win.
- Server: daily and weekly boards (admin delete clears them too), plus counts of shares, challenge-link visits and daily runs on the stats page.

- Banana Frenzy (players asked for a reward for perfect streaks): 6 perfect catches in a row gives 8 seconds of double bananas, a banana magnet, a gold glow on Mango and +5 seconds. A "Perfect 4/6" counter under the swing goal shows how close you are.
- Anonymous play counting on the leaderboard server: the game sends "open", "run" and "end" (with the level reached), tagged with a random id per phone and no personal info. The owner sees players today, this week, this month and ever, new vs returning, runs, and where runs end, on a private page (/stats?key=…). The menu says plays are counted anonymously.

- Leaderboard reachable from more networks: the server also answers at https://157.245.98.232 (Let's Encrypt's free 6-day IP certificate, renewed by Caddy), because some Wi-Fi networks block sslip.io names. The game tries both addresses and uses whichever answers.

- Lost runs recovered: once per visit, if this device's best saved run beats what the leaderboard has for you, it's sent automatically (no duplicates).

- Scores that can't be sent (no connection at game over) are kept and sent automatically on the next chance: when the leaderboard opens or refreshes, or when you come back to the game. The message now says why the leaderboard couldn't be reached.
- Inside Claude without the shared database, the game no longer tries the outside server (Claude blocks it), and it points players to the GitHub link.

- Fixed: when time ran out at the moment Mango grabbed a vine, he hung there forever, so the results screen never came and the score wasn't posted. Time up now always ends the run.
- Sound on iPhone/iPad: the game asks iOS to play like media (so the silent switch doesn't mute it) and unlocks audio on the first tap.

- The live leaderboard is on: the GitHub version posts scores to the DigitalOcean server (https://157-245-98-232.sslip.io), with Normal and Hardcore boards refreshing every 10 seconds while open.
- Setup fix: setup.sh no longer quits silently when nothing else uses ports 80/443. Added server/install.sh, a one-line installer that can be typed without spaces.

- Hardcore mode: the same game, but failing your newest zone twice sends you back to Zone 1. It has its own progress (Normal progress is never touched) and its own leaderboard, with Normal and Hardcore tabs. Switch modes on the menu; a red level label shows you're in Hardcore.
- Leaderboard server: a second board for Hardcore (`board=hc`); old requests still go to the Normal board.

- Two tries per new zone: fail twice in your newest zone and you drop back one zone (zone 1 has no limit). Clearing a zone without failing gives 3 tries in the next one. Leaving mid-run in your newest zone uses a try, so quitting before a fall doesn't dodge it. Hearts show your tries on the zone picker, in the level pill and on the results screen.

## 2026-12-07 (later): the jungle fights back

- Story: King Snapjaw stole the Golden Banana; Mango swings 99 levels to win it back. Shown on the menu, the zone banners and the ending.
- A new twist in every zone, introduced with a tip and growing more common through the zone: springy flower vines (Midday Canopy), slippery mossy vines (Misty Falls), vines sliding on a rope rail (Sunset Ridge), bats (Twilight Vale), wind gusts with an arrow (Rainy Season), darkness lit by a firefly (Moonlit Jungle), a swamp that rises while you wait (Firefly Swamp), cracked vines that snap (Storm Peak), and everything mixed at the Golden Temple. Every gap, twists included, is checked to be reachable before it appears.
- Boss levels every 10th level and on level 99: the croc leaps where you hang, after bubbles and a warning. Beating a boss gives +10 bananas. Level 99 is King Snapjaw himself.
- A jungle soundtrack made in code (its own key and tempo per zone, tense on boss levels), Mango's "ooh-ooh" voice, croc snaps, splashes, cracks and thunder, and a separate Music on/off.
- Screen shake on chomps, snaps and bat hits (off with Reduce Motion).
- The camera keeps Mango and the next vine on screen, with slightly closer vines on phones.

## 2026-12-07

- Built Croc River Swing: tap-to-release vine swinging over a crocodile river.
- Made swinging fairer: a stronger, forward-pushing launch, and the next vine swings toward you (phase-locked). Every gap is checked to be reachable.
- Bananas, a level timer and swing goals. 99 levels across ten jungle zones, with unlockable start zones.
- Flappy Bird-inspired retention: instant retry, medals (Bronze to Diamond), "So close!" near-miss feedback, "N more to beat your best" nudges, and a leaderboard. Sources: The Conversation (flow in Flappy Bird), Time (Flappy medals and scoreboard), Larche et al. 2017 (near-misses in Candy Crush).
- Player names and leaderboard: shared inside Claude; server code for the DigitalOcean droplet in `server/`.
- Pause menu (resume, restart, exit to menu), auto-pause when the app is hidden, and a "New version ready" notice.
- App icon and home-screen install (manifest).
- Taps work the instant a new level starts.
- Quit game button (menu and pause): saves progress, stops the game and sound, and explains how to close the app on this device.
