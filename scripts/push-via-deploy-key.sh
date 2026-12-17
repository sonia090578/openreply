#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
export GIT_SSH_COMMAND="ssh -i \"$ROOT/.deploy-keys/github_push\" -o StrictHostKeyChecking=yes -o IdentitiesOnly=yes"
git remote set-url origin git@github.com:sonia090578/openreply.git
git push origin main
echo "Pushed. Vercel should redeploy from main within a minute or two."