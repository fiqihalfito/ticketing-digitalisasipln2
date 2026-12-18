export interface LiveEventPayload {
  type: "notification" | "ticket_updated" | "chat_created" | "ping";
  ticketId?: string;
  title?: string;
  message?: string;
  linkUrl?: string;
  timestamp: string;
}

type EventHandler = (payload: LiveEventPayload) => void;

const globalForEvents = globalThis as unknown as {
  __ticketingEventBus?: Map<string, Set<EventHandler>>;
};

const bus =
  globalForEvents.__ticketingEventBus ??
  (() => {
    const listeners = new Map<string, Set<EventHandler>>();
    globalForEvents.__ticketingEventBus = listeners;
    return listeners;
  })();

function emit(channel: string, payload: LiveEventPayload): void {
  const handlers = bus.get(channel);
  if (!handlers) return;
  for (const handler of handlers) {
    handler(payload);
  }
}

function subscribe(channel: string, handler: EventHandler): () => void {
  let handlers = bus.get(channel);
  if (!handlers) {
    handlers = new Set();
    bus.set(channel, handlers);
  }
  handlers.add(handler);
  return () => {
    handlers.delete(handler);
    if (handlers.size === 0) {
      bus.delete(channel);
    }
  };
}

export function emitToUser(userId: string, payload: LiveEventPayload): void {
  emit(`user:${userId}`, payload);
}

export function emitToTicket(
  ticketId: string,
  payload: LiveEventPayload
): void {
  emit(`ticket:${ticketId}`, payload);
}

export function subscribeUser(
  userId: string,
  handler: EventHandler
): () => void {
  return subscribe(`user:${userId}`, handler);
}

export function subscribeTicket(
  ticketId: string,
  handler: EventHandler
): () => void {
  return subscribe(`ticket:${ticketId}`, handler);
}
