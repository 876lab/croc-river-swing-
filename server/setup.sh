#!/usr/bin/env bash
# Installs (or updates) the Croc River Swing leaderboard on an Ubuntu/Debian droplet.
#
#   git clone https://github.com/876lab/croc-river-swing-.git
#   sudo bash croc-river-swing-/server/setup.sh
#
# Optional settings, put before "bash":
#   DOMAIN=scores.example.com   a domain whose DNS A record points at this droplet.
#                               Without it the address is <your-ip>.sslip.io (free, no DNS setup).
#   ALLOWED_ORIGINS=https://876lab.github.io   sites allowed to call the API.
#   IP_CERT=0                   don't also serve https://<droplet-ip> (on by default; it helps players whose
#                               Wi-Fi blocks sslip.io; uses Let's Encrypt's free 6-day IP certificates, renewed automatically).
#
# Safe to run again: it updates the code and restarts, keeping scores and the admin token.
set -euo pipefail

[ "$(id -u)" -eq 0 ] || { echo "Please run with sudo: sudo bash $0"; exit 1; }
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP=/opt/croc-leaderboard
DATA=/var/lib/croc-leaderboard
ENVF=/etc/croc-leaderboard.env
PORT=8787
ORIGINS="${ALLOWED_ORIGINS:-https://876lab.github.io}"
say(){ printf '\n\033[1;33m==> %s\033[0m\n' "$*"; }

say "Checking Node.js"
need_node=1
if command -v node >/dev/null; then
  major=$(node -p 'process.versions.node.split(".")[0]')
  [ "$major" -ge 18 ] && need_node=0
fi
if [ $need_node -eq 1 ]; then
  apt-get update -y
  apt-get install -y ca-certificates curl gnupg
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi
NODE_BIN="$(command -v node)"
echo "Using $NODE_BIN ($(node -v))"

say "Installing the leaderboard service"
id croc >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin croc
install -d -o root -g root -m 755 "$APP"
install -d -o croc -g croc -m 750 "$DATA"
install -o root -g root -m 644 "$HERE/server.js" "$APP/server.js"
if [ ! -f "$ENVF" ]; then
  TOKEN="$(head -c 32 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 40)"
  printf 'PORT=%s\nHOST=127.0.0.1\nDATA_DIR=%s\nALLOWED_ORIGINS=%s\nADMIN_TOKEN=%s\n' "$PORT" "$DATA" "$ORIGINS" "$TOKEN" > "$ENVF"
else
  sed -i "s#^ALLOWED_ORIGINS=.*#ALLOWED_ORIGINS=$ORIGINS#" "$ENVF"
fi
grep -q '^STATS_KEY=' "$ENVF" || echo "STATS_KEY=$(head -c 32 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 24)" >> "$ENVF"
chmod 600 "$ENVF"

cat > /etc/systemd/system/croc-leaderboard.service <<EOF
[Unit]
Description=Croc River Swing leaderboard
After=network.target

[Service]
User=croc
Group=croc
EnvironmentFile=$ENVF
ExecStart=$NODE_BIN $APP/server.js
Restart=always
RestartSec=2
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=$DATA

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable croc-leaderboard >/dev/null 2>&1
systemctl restart croc-leaderboard
sleep 1
curl -fsS "http://127.0.0.1:$PORT/health" >/dev/null || { journalctl -u croc-leaderboard -n 30 --no-pager; echo "The service did not start."; exit 1; }
echo "Service is running on 127.0.0.1:$PORT"

say "Working out the public address"
IP="$(curl -fsS --max-time 3 http://169.254.169.254/metadata/v1/interfaces/public/0/ipv4/address 2>/dev/null || curl -fsS --max-time 5 https://api.ipify.org || true)"
if [ -z "${DOMAIN:-}" ]; then
  [ -n "$IP" ] || { echo "Couldn't work out this droplet's IP address. Run again with DOMAIN=your.domain"; exit 1; }
  DOMAIN="$(echo "$IP" | tr . -).sslip.io"
fi
echo "Address: https://$DOMAIN"
[ "${IP_CERT:-1}" = 1 ] && [ -n "$IP" ] && echo "Also:    https://$IP"

say "Setting up HTTPS"
web_proc="$( { ss -ltnpH '( sport = :80 or sport = :443 )' 2>/dev/null | grep -o 'users:(("[^"]*' | sed 's/users:(("//' | sort -u | tr '\n' ' '; } || true )"
if [ -n "$web_proc" ] && ! echo "$web_proc" | grep -q caddy; then
  cat <<EOF

Ports 80/443 are already used by: $web_proc
I won't touch that web server. Add this to its config to publish the leaderboard instead.

For nginx (then run: sudo certbot --nginx -d $DOMAIN):

  server {
    server_name $DOMAIN;
    location / {
      proxy_pass http://127.0.0.1:$PORT;
      proxy_set_header X-Forwarded-For \$remote_addr;
    }
  }

The leaderboard service itself is installed and running.
EOF
  exit 0
fi

if ! command -v caddy >/dev/null; then
  apt-get install -y debian-keyring debian-archive-keyring apt-transport-https curl gnupg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -y
  apt-get install -y caddy
fi

CF=/etc/caddy/Caddyfile
SITE="$DOMAIN {
	encode gzip
	reverse_proxy 127.0.0.1:$PORT
}"
# The bare IP address needs Let's Encrypt's short-lived profile (IP certificates are only issued that way).
IPSITE="$IP {
	tls {
		issuer acme {
			profile shortlived
		}
	}
	encode gzip
	reverse_proxy 127.0.0.1:$PORT
}"
if [ "${IP_CERT:-1}" = 1 ] && [ -n "$IP" ]; then BODY="$SITE
$IPSITE"; else BODY="$SITE"; fi
BLOCK="# croc-leaderboard begin
$BODY
# croc-leaderboard end"
touch "$CF"
# Replace our earlier block if present, keep everything else in the file.
sed -i '/# croc-leaderboard begin/,/# croc-leaderboard end/d' "$CF"
# A fresh Caddy install ships a demo ":80" site; drop it only if it's the untouched default.
if grep -q '^:80 {' "$CF" && grep -q 'root \* /usr/share/caddy' "$CF" && [ "$(grep -cv '^\s*\(#.*\)\?$' "$CF")" -le 6 ]; then : > "$CF"; fi
BASE="$(cat "$CF")"
printf '%s\n' "$BLOCK" >> "$CF"
if ! caddy validate --config "$CF" --adapter caddyfile >/dev/null 2>&1 && [ "$BODY" != "$SITE" ]; then
  echo "This Caddy version can't do IP certificates; serving https://$DOMAIN only."
  IP_CERT=0
  printf '%s\n# croc-leaderboard begin\n%s\n# croc-leaderboard end\n' "$BASE" "$SITE" > "$CF"
fi
caddy validate --config "$CF" --adapter caddyfile >/dev/null
systemctl enable caddy >/dev/null 2>&1
systemctl reload caddy 2>/dev/null || systemctl restart caddy

if command -v ufw >/dev/null && ufw status | grep -q 'Status: active'; then
  ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null
  echo "Opened ports 80 and 443 in ufw"
fi

say "Checking https://$DOMAIN/health (the certificate can take up to a minute)"
for i in $(seq 1 20); do
  if curl -fsS --max-time 5 "https://$DOMAIN/health" >/dev/null 2>&1; then OK=1; break; fi
  sleep 4
done

IPOK=0
if [ "${IP_CERT:-1}" = 1 ] && [ -n "$IP" ]; then
  say "Checking https://$IP/health (the IP certificate can take up to a minute)"
  for i in $(seq 1 20); do
    if curl -fsS --max-time 5 "https://$IP/health" >/dev/null 2>&1; then IPOK=1; break; fi
    sleep 4
  done
fi

echo
if [ "$IPOK" = 1 ]; then printf '\033[1;32mIP address works too: https://%s\033[0m\n' "$IP"
elif [ "${IP_CERT:-1}" = 1 ] && [ -n "$IP" ]; then echo "The IP address isn't answering over HTTPS yet (the game will use $DOMAIN). Details: sudo journalctl -u caddy -n 50"; fi
if [ "${OK:-0}" = 1 ]; then
  printf '\033[1;32mDone! Leaderboard API: https://%s\033[0m\n' "$DOMAIN"
else
  echo "The service is installed but https://$DOMAIN isn't answering yet."
  echo "Check that the DigitalOcean cloud firewall allows inbound ports 80 and 443, then: sudo journalctl -u caddy -n 50"
fi
SK="$(grep '^STATS_KEY=' "$ENVF" | cut -d= -f2)"
if [ "$IPOK" = 1 ]; then SBASE="https://$IP"; else SBASE="https://$DOMAIN"; fi
printf '\n\033[1;33mYour private player stats page (bookmark it, keep it to yourself):\033[0m\n%s/stats?key=%s\n\n' "$SBASE" "$SK"
echo "Admin token (to delete a score) is in $ENVF"
echo "Delete a score:  curl -X DELETE -H \"Authorization: Bearer \$TOKEN\" https://$DOMAIN/scores/<id>"
