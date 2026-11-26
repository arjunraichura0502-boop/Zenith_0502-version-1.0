import { NextRequest, NextResponse } from "next/server";
import { requireStaffUser } from "@/lib/admin-auth";
import { subscribeZenithEvents } from "@/lib/realtime-bus";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const authResult = await requireStaffUser(req);
  if (!authResult.ok) return authResult.response;

  const encoder = new TextEncoder();
  let unsubscribe: (() => void) | null = null;
  let keepAlive: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({
            type: "connected",
            timestamp: new Date().toISOString(),
            summary: "Realtime operations feed connected",
          })}\n\n`
        )
      );

      unsubscribe = subscribeZenithEvents((event) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        } catch {
          // Stream closed
        }
      });

      keepAlive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": keepalive\n\n"));
        } catch {
          // Stream closed
        }
      }, 25000);
    },
    cancel() {
      if (keepAlive) clearInterval(keepAlive);
      if (unsubscribe) unsubscribe();
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
