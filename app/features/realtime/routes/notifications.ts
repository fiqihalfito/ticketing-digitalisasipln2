import { and, eq } from "drizzle-orm";
import { data } from "react-router";
import type { Route } from "./+types/notifications";
import { db } from "~/db";
import { notificationsTable } from "~/db/schema";
import { getOptionalUser } from "~/lib/auth.server";

export async function action({ request }: Route.ActionArgs) {
  const ctx = await getOptionalUser(request);
  if (!ctx) {
    return data({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  if (intent === "mark_all_read") {
    await db
      .update(notificationsTable)
      .set({ isRead: true })
      .where(
        and(
          eq(notificationsTable.userId, ctx.user.id),
          eq(notificationsTable.isRead, false)
        )
      );
    return data({ ok: true });
  }

  if (intent === "mark_read") {
    const notificationId = String(formData.get("notificationId") ?? "");
    if (!notificationId) {
      return data({ ok: false, error: "Missing notificationId" }, { status: 400 });
    }
    await db
      .update(notificationsTable)
      .set({ isRead: true })
      .where(
        and(
          eq(notificationsTable.notificationId, notificationId),
          eq(notificationsTable.userId, ctx.user.id)
        )
      );
    return data({ ok: true });
  }

  return data({ ok: false, error: "Invalid intent" }, { status: 400 });
}
