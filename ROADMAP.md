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
- Modes: Normal and Hardcore. Hardcore progress uses localStorage keys prefixed `crocSwing.hc.`, and its leaderboard is `hcscores/<viewer id>` in Claude and `board=hc` on the server.
- Leaderboard: inside Claude it uses the artifact db (`scores/<viewer id>`). On GitHub it uses the server at `LB_API` in index.html. With no server it falls back to this device only.

## Binding rules

1. **Every change bumps the version.** Change `const VERSION` in index.html and `version.json` together. tests/run.sh checks that they match.
2. **Keep it fair.** Every new vine must stay reachable: makeVine checks this, and tests/logic.js holds the minimum timing window. Never make a run unwinnable to push a purchase.
3. **Never break saved data.** Keep the localStorage keys under `crocSwing.*` (Hardcore under `crocSwing.hc.*`) and the leaderboard document shape `{name, bananas, level, at}`. When adding a field, give it a default.
4. **Leaderboard server.** Don't make breaking changes to the API (`GET /scores`, `POST /scores`). If you change anything in `server/`, the summary must tell the owner to re-run `sudo bash croc-river-swing-/server/setup.sh` after `git pull` on the droplet. Never touch the droplet yourself.
5. **Player-friendly engagement.** Allowed: clear goals, levels, medals, missions and achievements, daily challenges, cosmetic unlocks, near-miss and "almost there" feedback, leaderboards, sharing. Not allowed: fake scarcity or countdown pressure to buy, paid random rewards (loot boxes), pay-to-win, guilt or nagging, hidden costs, or tricks aimed at children.
6. **Money and sponsors.** Players may be children, so no personalized or behavioural ads. Any ad or sponsor must be clearly labelled ("Sponsored"), contextual, and capped in how often it shows. Sponsor content uses local files and plain links (`rel="sponsored noopener"`), never third-party scripts. Ad networks, payments, in-app purchases, accounts, analytics, trackers, API keys and paid services all need the owner's decision first. Research them and write recommendations, but don't build them.
7. **Look and feel.** Mobile-first at 390 px, one-tap play, the jungle look, 44 px tap targets, and plain English. Keep the Claude version working: no external scripts, and fetch only the game's own files.
8. **One focused improvement per run.** Never remove a feature, never change repository settings or hosting, never delete branches.

## Backlog

- [ ] **Owner request, waiting for owner:** set `LB_API` in index.html to the address `server/setup.sh` prints, once the owner sends it. Then check the GitHub version posts and reads scores.
- [ ] **Sponsor slot (owner-filled):** a `SPONSORS` list in index.html (empty by default, so nothing shows). For each sponsor: name, logo file in `sponsors/`, link, message, and the zones or screens it appears on. Show it as a labelled card on the results screen and as an optional "presented by" line on a zone banner, capped at once per run. Add a short README section on how the owner adds a sponsor, plus a test that nothing shows when the list is empty.
- [ ] **Share your run:** a "Share" button on the results screen. Use the Web Share API where it's available (GitHub Pages on phones), otherwise copy the text "I got N bananas on level L in Croc River Swing! <link>". Never claim it was sent.
- [ ] **Daily challenge:** a seeded vine layout that's the same for everyone each day, with its own daily best saved on the device. A daily leaderboard would need a server change (rule 4).
- [ ] **Missions and achievements:** 10–15 goals, such as "3 perfects in a row", "grab a golden banana" or "clear a zone without dropping". Show progress on the menu and reward with cosmetic unlocks.
- [ ] **Monkey skins:** cosmetic monkeys unlocked with lifetime bananas. This lays the groundwork for future optional paid cosmetics (owner's decision).
- [ ] **Haptics:** `navigator.vibrate` on catch and chomp where supported, with an off switch.
- [ ] **Waiting for owner:** rewarded "second chance" (one revive per run after a short sponsor message or video). Research networks, payouts and rules for kids' games, and recommend in RESEARCH.md.
- [ ] **Waiting for owner:** "Supporter pack" (no ads plus exclusive skins). Research payment options that work from Jamaica.

## Notes from runs

- 2026-12-07: Added zone twists, bosses, music and sound, and the Mango and King Snapjaw story (with Claude). The weekly run should check balance in later zones: bot runs clear zones, but human feedback matters more.

- 2026-12-07: Project set up with Claude. 99 levels, ten zones, medals, the shared Claude leaderboard, the DigitalOcean server code (not yet installed), app icon, pause menu, update notice and tests.
