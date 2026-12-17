import "dotenv/config";
import { getDMQueue } from "../lib/queue/client";

async function main() {
  const queue = getDMQueue();
  const failed = await queue.getFailed(0, 50);
  console.log("Failed jobs:", failed.length);
  for (const job of failed) {
    await job.retry();
    console.log("Retried", job.id, job.name);
  }
  const delayed = await queue.getDelayed(0, 50);
  for (const job of delayed) {
    await job.promote();
    console.log("Promoted delayed", job.id);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});