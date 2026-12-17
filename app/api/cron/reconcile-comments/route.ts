import { NextRequest, NextResponse } from "next/server";
import { reconcileComments } from "@/lib/polling/comment-reconciler";
import { drainDMQueueForMs } from "@/lib/queue/ephemeral-drain";

export const maxDuration = 60;

function authorize(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET || process.env.NEXTAUTH_SECRET;
  return request.headers.get("authorization") === `Bearer ${cronSecret}`;
}

/** Poll Instagram for missed comments, then process the send queue (serverless worker burst). */
export async function GET(request: NextRequest) {
  if (!authorize(request)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const budgetMs = Number(process.env.CRON_QUEUE_DRAIN_MS ?? 50_000);
  await reconcileComments();
  const drain = await drainDMQueueForMs(budgetMs);

  return NextResponse.json({
    success: true,
    drain,
  });
}

export async function POST(request: NextRequest) {
  return GET(request);
}