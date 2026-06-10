// src/app/api/agents/events/route.ts
// SSE endpoint — streams live AgentEvent[] to the Live Agent Feed UI

import { NextRequest, NextResponse } from "next/server";
import { getAgentEvents } from "@/lib/db/store";
import { DEMO_TENANT_ID } from "@/lib/db/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder();
  let intervalId: NodeJS.Timeout;
  let lastEventCount = 0;

  const stream = new ReadableStream({
    start(controller) {
      // Send initial data immediately
      const events = getAgentEvents(DEMO_TENANT_ID);
      lastEventCount = events.length;
      const data = `data: ${JSON.stringify(events)}\n\n`;
      controller.enqueue(encoder.encode(data));

      // Poll for new events every 3 seconds
      intervalId = setInterval(() => {
        try {
          const currentEvents = getAgentEvents(DEMO_TENANT_ID);
          if (currentEvents.length !== lastEventCount) {
            lastEventCount = currentEvents.length;
            const update = `data: ${JSON.stringify(currentEvents)}\n\n`;
            controller.enqueue(encoder.encode(update));
          } else {
            // Send heartbeat to keep connection alive
            controller.enqueue(encoder.encode(": heartbeat\n\n"));
          }
        } catch {
          clearInterval(intervalId);
          controller.close();
        }
      }, 3000);

      // Handle client disconnect
      req.signal.addEventListener("abort", () => {
        clearInterval(intervalId);
        controller.close();
      });
    },
    cancel() {
      clearInterval(intervalId);
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-store, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
