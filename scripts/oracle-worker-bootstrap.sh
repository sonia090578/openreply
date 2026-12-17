#!/usr/bin/env bash
# Run once on a fresh Ubuntu 22.04/24.04 VM (Oracle Cloud Always Free is fine).
# Usage: curl -fsSL <raw-url> | bash
# Or copy this repo and: sudo bash scripts/oracle-worker-bootstrap.sh
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/openreply}"
REPO_URL="${REPO_URL:-https://github.com/sonia090578/openreply.git}"

echo "==> System packages"
sudo apt-get update -qq
sudo apt-get install -y -qq git ca-certificates curl build-essential

if ! command -v node >/dev/null || [[ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]]; then
  echo "==> Node.js 20"
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y -qq nodejs
fi

echo "==> PM2"
sudo npm install -g pm2

if [[ ! -d "$APP_DIR/.git" ]]; then
  echo "==> Clone $REPO_URL"
  git clone "$REPO_URL" "$APP_DIR"
fi

cd "$APP_DIR"
git pull --ff-only || true
npm ci
npx prisma generate

if [[ ! -f .env ]]; then
  echo ""
  echo "Create $APP_DIR/.env with the SAME values as Vercel (DATABASE_URL, REDIS_URL,"
  echo "ENCRYPTION_KEY, NEXTAUTH_SECRET, META_*, FACEBOOK_APP_SECRET, etc.) then run:"
  echo "  cd $APP_DIR && pm2 start ecosystem.config.cjs && pm2 save && pm2 startup"
  exit 0
fi

pm2 delete openreply-worker 2>/dev/null || true
pm2 start ecosystem.config.cjs
pm2 save
echo "==> Run: pm2 startup   (and execute the printed sudo command)"
pm2 status
echo "Worker logs: pm2 logs openreply-worker"