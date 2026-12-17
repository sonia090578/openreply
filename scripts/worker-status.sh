#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LABEL="com.openreply.dm-worker"
DOMAIN="gui/$(id -u)"
LOG_DIR="$HOME/Library/Logs/OpenReply"

echo "=== launchd ($LABEL) ==="
launchctl print "$DOMAIN/$LABEL" 2>/dev/null | sed -n '1,20p' || echo "Not loaded (run: npm run worker:install-mac)"

echo ""
echo "=== Recent worker log ==="
if [[ -s "$LOG_DIR/worker.err.log" ]]; then
  tail -n 15 "$LOG_DIR/worker.err.log"
elif [[ -s "$LOG_DIR/worker.log" ]]; then
  tail -n 15 "$LOG_DIR/worker.log"
else
  echo "(no logs yet)"
fi

if [[ -f "$ROOT/.env" ]]; then
  BASE=$(grep '^NEXTAUTH_URL=' "$ROOT/.env" | cut -d= -f2-)
  BASE=${BASE%$'\r'}
  BASE=${BASE//\"/}
  if [[ -n "$BASE" ]]; then
    echo ""
    echo "=== /api/health ==="
    curl -sf "${BASE}/api/health" | python3 -m json.tool 2>/dev/null || curl -sf "${BASE}/api/health"
  fi
fi