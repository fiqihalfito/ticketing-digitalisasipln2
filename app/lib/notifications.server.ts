import { db } from "~/db";
import { notificationsTable } from "~/db/schema";
import { emitToUser } from "./events.server";

export interface NotificationInput {
  userId: string;
  ticketId?: string | null;
  type: string;
  title: string;
  message: string;
  linkUrl: string;
}

export async function notifyUsers(
  actorUserId: string,
  items: NotificationInput[]
): Promise<void> {
  const seen = new Set<string>();
  const filtered = items.filter((item) => {
    if (item.userId === actorUserId) {
      return false;
    }
    const key = `${item.userId}:${item.type}:${item.ticketId ?? ""}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });

  if (filtered.length === 0) {
    return;
  }

  await db.insert(notificationsTable).values(
    filtered.map((item) => ({
      userId: item.userId,
      ticketId: item.ticketId ?? null,
      type: item.type,
      title: item.title,
      message: item.message,
      linkUrl: item.linkUrl,
    }))
  );

  const now = new Date().toISOString();
  for (const item of filtered) {
    emitToUser(item.userId, {
      type: "notification",
      ticketId: item.ticketId ?? undefined,
      title: item.title,
      message: item.message,
      linkUrl: item.linkUrl,
      timestamp: now,
    });
  }
}
