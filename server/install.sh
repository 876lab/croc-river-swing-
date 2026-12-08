#!/usr/bin/env bash
# One-line installer for the leaderboard, typed without spaces:
#   curl${IFS}-fsSL${IFS}https://raw.githubusercontent.com/876lab/croc-river-swing-/main/server/install.sh|sudo${IFS}bash
# Downloads (or updates) the game repository, then runs server/setup.sh.
set -euo pipefail
[ "$(id -u)" -eq 0 ] || { echo "Please run as root (add sudo)."; exit 1; }
command -v git >/dev/null || { apt-get update -y && apt-get install -y git; }
cd /root
if [ -d croc-river-swing-/.git ]; then
  git -C croc-river-swing- pull --ff-only
else
  git clone https://github.com/876lab/croc-river-swing-.git
fi
bash /root/croc-river-swing-/server/setup.sh
