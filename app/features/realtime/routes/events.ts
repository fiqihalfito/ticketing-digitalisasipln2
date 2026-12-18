import type { Route } from "./+types/events";
import { getOptionalUser } from "~/lib/auth.server";
import {
  type LiveEventPayload,
  subscribeTicket,
  subscribeUser,
} from "~/lib/events.server";
import { canViewTicket } from "~/lib/rbac.server";
import { getTicketAccessTarget } from "~/lib/tickets.server";

export async function loader({ request }: Route.LoaderArgs) {
  const ctx = await getOptionalUser(request);
  if (!ctx) {
    return new Response("Unauthorized", { status: 401 });
  }

  const url = new URL(request.url);
  const ticketIdParam = url.searchParams.get("ticketId");
  let allowedTicketId: string | null = null;

  if (ticketIdParam) {
    const info = await getTicketAccessTarget(ticketIdParam);
    if (info && canViewTicket(ctx, info.target)) {
      allowedTicketId = ticketIdParam;
    }
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;

      const send = (payload: LiveEventPayload) => {
        if (closed) {
          return;
        }
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
          );
        } catch {
          cleanup();
        }
      };

      const unsubUser = subscribeUser(ctx.user.id, send);
      const unsubTicket = allowedTicketId
        ? subscribeTicket(allowedTicketId, send)
        : () => {};

      const heartbeat = setInterval(() => {
        if (closed) {
          return;
        }
        try {
          controller.enqueue(encoder.encode(": keep-alive\n\n"));
        } catch {
          cleanup();
        }
      }, 25_000);

      const cleanup = () => {
        if (closed) {
          return;
        }
        closed = true;
        clearInterval(heartbeat);
        unsubUser();
        unsubTicket();
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      send({
        type: "ping",
        timestamp: new Date().toISOString(),
      });

      request.signal.addEventListener("abort", cleanup, { once: true });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
