import { createDMWorker } from "@/lib/queue/dm-worker";

/**
 * Run a short-lived BullMQ consumer (for Vercel cron / QStash). Returns when the
 * queue is idle or the time budget elapses.
 */
export function drainDMQueueForMs(budgetMs: number): Promise<{ timedOut: boolean }> {
  return new Promise((resolve) => {
    const worker = createDMWorker();
    let settled = false;
    const finish = (timedOut: boolean) => {
      if (settled) return;
      settled = true;
      void worker.close().then(() => resolve({ timedOut }));
    };

    const timer = setTimeout(() => finish(true), budgetMs);
    worker.on("drained", () => {
      clearTimeout(timer);
      finish(false);
    });
    worker.on("error", () => {
      // Keep draining until timeout; worker may recover on Redis blips.
    });
  });
}