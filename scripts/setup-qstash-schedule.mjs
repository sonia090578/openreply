#!/usr/bin/env node
/**
 * Create the 5-minute reconcile-comments QStash schedule (run once locally).
 * Requires QSTASH_TOKEN in env (Upstash QStash → Settings) and NEXTAUTH_SECRET
 * (must match Vercel production).
 */
import "dotenv/config";

const base = process.env.QSTASH_URL || "https://qstash-us-east-1.upstash.io";
const token = process.env.QSTASH_TOKEN;
const cronSecret = process.env.NEXTAUTH_SECRET;
const dest =
  process.env.CRON_BASE_URL ||
  "https://openreply-six-teal.vercel.app/api/cron/reconcile-comments";

if (!token) {
  console.error("Missing QSTASH_TOKEN (Upstash console → QStash → Settings).");
  process.exit(1);
}
if (!cronSecret) {
  console.error("Missing NEXTAUTH_SECRET in .env");
  process.exit(1);
}

const destUrl = dest.startsWith("http") ? dest : `https://${dest}`;
const url = `${base.replace(/\/$/, "")}/v2/schedules/${destUrl}`;
const res = await fetch(url, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Upstash-Cron": "*/5 * * * *",
    "Upstash-Forward-Authorization": `Bearer ${cronSecret}`,
  },
});

const text = await res.text();
if (!res.ok) {
  console.error(`QStash schedule failed (${res.status}):`, text.slice(0, 500));
  process.exit(1);
}
console.log("QStash schedule created:", text.slice(0, 500));