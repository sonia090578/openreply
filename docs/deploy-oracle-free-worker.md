# Oracle Cloud Always Free worker

Run `npm run worker` 24/7 at $0. Uses the same Neon + Upstash URLs as Vercel (public URLs, not localhost).

## 1. Create the VM

1. Sign up at [Oracle Cloud Free Tier](https://www.oracle.com/cloud/free/).
2. **Create VM instance** → **Always Free** → shape **VM.Standard.E2.1.Micro** (or Ampere A1 if available).
3. Image: **Ubuntu 22.04**.
4. Add your **SSH public key**.
5. Open ingress: none required for the worker (outbound only to Neon, Upstash, Meta).

## 2. Install the worker

SSH in, then:

```bash
git clone https://github.com/sonia090578/openreply.git
cd openreply
nano .env   # paste the same env as Vercel + local Mac (DATABASE_URL, REDIS_URL, ENCRYPTION_KEY, …)
bash scripts/oracle-worker-bootstrap.sh
pm2 startup   # run the sudo command it prints
pm2 save
```

Check: `curl -s https://openreply-six-teal.vercel.app/api/health` → `worker.healthy: true`.

## 3. Stop the Mac worker

```bash
launchctl bootout gui/$(id -u)/com.openreply.dm-worker
```

Only one worker should consume the queue.

## Updates

```bash
cd ~/openreply && git pull && npm ci && npx prisma generate && pm2 restart openreply-worker
```