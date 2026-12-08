# Changelog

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
