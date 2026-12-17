# Personal OpenReply (zero hosting cost)

| Piece | Where | Cost |
| --- | --- | --- |
| Web app + webhooks | Vercel (`openreply-six-teal.vercel.app`) | Free |
| Database | Neon PostgreSQL | Free tier |
| Queue | Upstash Redis | Free tier |
| Magic link email | Resend | Free tier |
| **DM worker + comment polling** | **Oracle Always Free VM** + PM2, **or** Mac `launchd`, **or** Upstash QStash → Vercel cron route | Free |

GitHub and Vercel do **not** run the queue consumer 24/7 by themselves. Pick **one** always-on path below.

## One-time checklist

### Option A — Oracle Cloud free VM (recommended, Mac can sleep)

1. Create an **Always Free** Ubuntu VM (see `docs/deploy-oracle-free-worker.md`).
2. Copy your `.env` to the VM (same values as Vercel).
3. On the VM:

```bash
bash scripts/oracle-worker-bootstrap.sh
pm2 startup   # run the sudo command it prints
```

### Option B — Upstash QStash (no VM; uses your existing Upstash account)

Vercel Hobby crons only run **once per day**. For ~5‑minute polling without a VM:

1. Deploy includes `POST /api/cron/reconcile-comments` (after you push).
2. In [Upstash Console](https://console.upstash.com) → **QStash** → Schedules → create:
   - URL: `https://openreply-six-teal.vercel.app/api/cron/reconcile-comments`
   - Method: `POST`
   - Header: `Authorization: Bearer <your CRON_SECRET>`
   - Cron: `*/5 * * * *`
3. `/api/health` → `worker.healthy` may stay false (no Redis heartbeat); DMs still send when QStash hits the route.

### Option C — Mac only (laptop must stay awake)

```bash
npm run worker:install-mac
npm run worker:status
```

Logs: `~/Library/Logs/OpenReply/worker.log`

### Vercel environment

Must match `.env` on the Mac worker machine:

- `FACEBOOK_APP_SECRET` **and** `INSTAGRAM_APP_SECRET` (webhook signature verification)
- `WEBHOOK_VERIFY_TOKEN`, `META_APP_ID`, `META_LOGIN_CONFIG_ID`, `ENCRYPTION_KEY`, `DATABASE_URL`, `REDIS_URL`, `NEXTAUTH_*`, `ALLOWED_EMAILS`

Redeploy after changing env vars.

### Meta app (developers.facebook.com)

- App **Live**
- Webhook: `https://openreply-six-teal.vercel.app/api/webhook`, verify token from env
- Subscribed fields: `comments`, `messages`
- Unified login redirect: `https://openreply-six-teal.vercel.app/api/instagram/callback`

### Instagram account (phone — required for API DMs)

Logged in as the professional account:

**Settings → Messages and story replies → Message controls → Connected tools → Allow access to messages ON**

Then reconnect in OpenReply Settings.

### Verify

```bash
npx tsx scripts/verify-live-setup.ts
curl -s https://openreply-six-teal.vercel.app/api/health
```

Comment `123` from another account; within ~5 minutes expect public reply + DM if messaging access is on.