"use client";

import * as React from "react";
import { useRevalidator } from "react-router";
import { toast } from "~/components/ui/toast";

export function useLiveEvents(ticketId?: string) {
  const revalidator = useRevalidator();
  const revalidatorRef = React.useRef(revalidator);
  revalidatorRef.current = revalidator;

  React.useEffect(() => {
    const params = new URLSearchParams();
    if (ticketId) {
      params.set("ticketId", ticketId);
    }
    const url = params.toString()
      ? `/api/events?${params.toString()}`
      : "/api/events";

    const es = new EventSource(url);

    es.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as {
          type?: string;
          title?: string;
          message?: string;
        };
        if (payload.type === "notification") {
          toast.add({
            title: payload.title || "Notifikasi Baru",
            description: payload.message,
            type: "info",
          });
          revalidatorRef.current.revalidate();
        } else if (
          payload.type === "ticket_updated" ||
          payload.type === "chat_created"
        ) {
          revalidatorRef.current.revalidate();
        }
      } catch {
        // ignore heartbeat / malformed payload
      }
    };

    return () => {
      es.close();
    };
  }, [ticketId]);
}
