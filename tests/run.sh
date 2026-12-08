#!/usr/bin/env bash
# Runs every check. Prints ALL CHECKS PASSED only when everything passes.
set -u
cd "$(dirname "$0")/.."
fail=0

echo "== syntax"
python3 - <<'EOF' || fail=1
import re, subprocess, sys
s = open('index.html').read()
js = re.findall(r'<script>(.*?)</script>', s, re.S)[-1]
open('/tmp/croc-game.js', 'w').write(js)
sys.exit(subprocess.call(['node', '--check', '/tmp/croc-game.js']))
EOF
node --check server/server.js || fail=1
bash -n server/setup.sh || fail=1
python3 -c "import json;json.load(open('manifest.json'))" || fail=1
python3 - <<'PY' || fail=1
import json, re
v = json.load(open('version.json'))['v']
m = re.search(r"const VERSION='([^']+)'", open('index.html').read())
if not m or m.group(1) != v:
    print("  FAIL VERSION in index.html and version.json must match (bump both together)"); raise SystemExit(1)
PY

echo "== game logic"
node tests/logic.js || fail=1

echo "== leaderboard server"
node tests/server.js || fail=1

echo "== browser"
[ -d node_modules/playwright ] || export NODE_PATH="$(npm root -g)"
node tests/browser.js || fail=1

if [ $fail -eq 0 ]; then echo "ALL CHECKS PASSED"; else echo "SOME CHECKS FAILED"; exit 1; fi
