# Croc River Swing

A one-tap jungle arcade game. King Snapjaw stole the Golden Banana! Swing Mango the monkey from vine to vine above a crocodile river, collect bananas, and climb through 99 levels across ten jungle zones. Each zone adds a new twist: springy, mossy, sliding and snapping vines, bats, wind, darkness and a rising swamp. A croc boss guards the end of each zone.

## How to play

- **Tap** (or press Space) to let go of the vine. Fly, then grab the next vine.
- Make the **swing goal** for each level before the **timer** runs out.
- **Bananas** are your score and add 2 seconds each. Golden bananas are worth 5.
- Catch the glowing tip of a vine for a **Perfect** bonus. Six in a row sets off **Banana Frenzy**.
- **Missions & monkeys:** three new daily missions, a gentle weekly goal (play 4 of 7 days, with a banana shield for one missed day), 21 awards, and 10 monkey skins to unlock with lifetime bananas and awards.
- **Daily Challenge:** the same jungle for everyone each day, with its own leaderboard.
- Earn **Bronze, Silver, Gold, Platinum or Diamond** medals per run.
- Reach a new zone to unlock it as a starting point; in Normal it stays unlocked. In **Hardcore mode** you get **2 tries** to clear your newest zone (3 if you cleared the previous one without failing), and failing both sends you back to Zone 1. Hardcore has its own progress and its own leaderboard.

## Play it

Open `index.html` in any browser, or play it online: https://876lab.github.io/croc-river-swing-/

The whole game is one self-contained HTML file: no build step and no dependencies apart from two Google Fonts.

## Leaderboard

When played inside Claude, best runs go to a shared leaderboard. Anywhere else, including GitHub Pages, scores and unlocked zones are saved in the player's own browser.

## Leaderboard server (DigitalOcean)

The `server/` folder holds a tiny leaderboard API: Node 18+, no dependencies, with scores kept in one JSON file. Each player keeps their best banana run, scores are sanity-checked against the level reached, and posts are rate-limited.

Install it on an Ubuntu droplet. It sets up Node, a systemd service and free HTTPS through Caddy:

```bash
git clone https://github.com/876lab/croc-river-swing-.git
sudo bash croc-river-swing-/server/setup.sh
```

Without a domain, the API address is `https://<droplet-ip-with-dashes>.sslip.io`. To use your own domain, point it at the droplet and run `sudo DOMAIN=scores.example.com bash croc-river-swing-/server/setup.sh`. Then set `LB_API` near the bottom of `index.html` to that address.

To update, `git pull` and run the setup script again: scores are kept.

To remove a cheater, find their `id` with `curl https://<api>/scores`, then run:

```bash
sudo bash -c 'source /etc/croc-leaderboard.env; curl -X DELETE -H "Authorization: Bearer $ADMIN_TOKEN" https://<api>/scores/<id>'
```
