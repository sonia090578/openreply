#!/usr/bin/env bash
# Installs the OpenReply DM worker as a per-user launchd job (survives logout,
# restarts on crash, loads .env from the project via worker/dm-worker.ts).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LABEL="com.openreply.dm-worker"
PLIST="$HOME/Library/LaunchAgents/${LABEL}.plist"
LOG_DIR="$HOME/Library/Logs/OpenReply"
TEMPLATE="$ROOT/scripts/mac-worker.plist.template"
NPM="$(command -v npm)"
NODE_BIN="$(dirname "$NPM")"
# launchd does not load your shell profile; include common Node install locations.
WORKER_PATH="$NODE_BIN:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
DOMAIN="gui/$(id -u)"

if [[ ! -f "$ROOT/.env" ]]; then
  echo "Missing $ROOT/.env — copy .env.example and fill in values first." >&2
  exit 1
fi
if [[ ! -f "$TEMPLATE" ]]; then
  echo "Missing $TEMPLATE" >&2
  exit 1
fi

mkdir -p "$LOG_DIR" "$HOME/Library/LaunchAgents"
sed \
  -e "s|@PROJECT_ROOT@|$ROOT|g" \
  -e "s|@NPM@|$NPM|g" \
  -e "s|@LOG_DIR@|$LOG_DIR|g" \
  -e "s|@PATH@|$WORKER_PATH|g" \
  -e "s|@HOME@|$HOME|g" \
  "$TEMPLATE" > "$PLIST"

launchctl bootout "$DOMAIN/$LABEL" 2>/dev/null || true
launchctl bootstrap "$DOMAIN" "$PLIST"
launchctl enable "$DOMAIN/$LABEL" 2>/dev/null || true
launchctl kickstart -k "$DOMAIN/$LABEL" || launchctl start "$LABEL"

echo "Installed $LABEL"
echo "  Logs: $LOG_DIR/worker.log"
echo "  Health: curl -s \"\$(grep '^NEXTAUTH_URL=' \"$ROOT/.env\" | cut -d= -f2-)/api/health\""
echo "  Stop:   launchctl bootout $DOMAIN/$LABEL"
echo "  Start:  launchctl kickstart -k $DOMAIN/$LABEL"