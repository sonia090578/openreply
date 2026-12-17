/**
 * Read-only checks for a personal OpenReply deployment (no secrets printed).
 * Usage: npx tsx scripts/verify-live-setup.ts
 */
import "dotenv/config";
import { readFileSync } from "fs";
import { join } from "path";
import pg from "pg";

const base = process.env.NEXTAUTH_URL?.replace(/\/$/, "");

async function main() {
  console.log("=== Env (present / missing) ===");
  const keys = [
    "NEXTAUTH_URL",
    "DATABASE_URL",
    "REDIS_URL",
    "ENCRYPTION_KEY",
    "FACEBOOK_APP_SECRET",
    "INSTAGRAM_APP_SECRET",
    "WEBHOOK_VERIFY_TOKEN",
    "META_APP_ID",
    "META_LOGIN_CONFIG_ID",
  ];
  for (const k of keys) {
    console.log(k, process.env[k]?.trim() ? "ok" : "MISSING");
  }

  if (base) {
    console.log("\n=== Remote health ===");
    const res = await fetch(`${base}/api/health`);
    console.log("status", res.status, await res.text());
  }

  const envFile = readFileSync(join(process.cwd(), ".env"), "utf8");
  const dbUrl = envFile.match(/^DATABASE_URL=(.+)$/m)?.[1]?.trim();
  if (dbUrl) {
    const pool = new pg.Pool({ connectionString: dbUrl });
    const ig = await pool.query(
      `SELECT username, "webhookSubscribed", "metaLogin" FROM "InstagramAccount" LIMIT 1`
    );
    const dm = await pool.query(
      `SELECT status, left("errorMessage", 100) as err FROM "DmLog" ORDER BY "createdAt" DESC LIMIT 1`
    );
    console.log("\n=== DB ===");
    console.log("InstagramAccount", ig.rows[0] ?? "none");
    console.log("Latest DmLog", dm.rows[0] ?? "none");
    await pool.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});