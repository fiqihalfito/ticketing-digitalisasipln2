import { EventEmitter } from "node:events";

export interface LiveEventPayload {
  type: "notification" | "ticket_updated" | "chat_created" | "ping";
  ticketId?: string;
  title?: string;
  message?: string;
  linkUrl?: string;
  timestamp: string;
}

const globalForEvents = globalThis as unknown as {
  __ticketingEventBus?: EventEmitter;
};

const bus =
  globalForEvents.__ticketingEventBus ??
  (() => {
    const emitter = new EventEmitter();
    emitter.setMaxListeners(500);
    globalForEvents.__ticketingEventBus = emitter;
    return emitter;
  })();

export function emitToUser(userId: string, payload: LiveEventPayload): void {
  bus.emit(`user:${userId}`, payload);
}

export function emitToTicket(
  ticketId: string,
  payload: LiveEventPayload
): void {
  bus.emit(`ticket:${ticketId}`, payload);
}

export function subscribeUser(
  userId: string,
  handler: (payload: LiveEventPayload) => void
): () => void {
  const channel = `user:${userId}`;
  bus.on(channel, handler);
  return () => {
    bus.off(channel, handler);
  };
}

export function subscribeTicket(
  ticketId: string,
  handler: (payload: LiveEventPayload) => void
): () => void {
  const channel = `ticket:${ticketId}`;
  bus.on(channel, handler);
  return () => {
    bus.off(channel, handler);
  };
}
