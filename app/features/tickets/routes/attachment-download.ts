import { eq } from "drizzle-orm";
import type { Route } from "./+types/attachment-download";
import { db } from "~/db";
import { ticketChatAttachmentsTable, ticketChatsTable } from "~/db/schema";
import { getOptionalUser } from "~/lib/auth.server";
import { canViewInternalNotes, canViewTicket } from "~/lib/rbac.server";
import { readAttachmentFile } from "~/lib/storage.server";
import { getTicketAccessTarget } from "~/lib/tickets.server";

export async function loader({ request, params }: Route.LoaderArgs) {
  const ctx = await getOptionalUser(request);
  if (!ctx) {
    return new Response("Unauthorized", { status: 401 });
  }

  const attachmentId = params.attachmentId;
  const rows = await db
    .select({
      attachment: ticketChatAttachmentsTable,
      chatIsInternal: ticketChatsTable.isInternal,
    })
    .from(ticketChatAttachmentsTable)
    .leftJoin(
      ticketChatsTable,
      eq(
        ticketChatAttachmentsTable.ticketChatId,
        ticketChatsTable.ticketChatId
      )
    )
    .where(eq(ticketChatAttachmentsTable.ticketChatAttachmentId, attachmentId))
    .limit(1);

  const row = rows[0];
  if (!row) {
    return new Response("Not Found", { status: 404 });
  }

  const info = await getTicketAccessTarget(row.attachment.ticketId);
  if (!info || !canViewTicket(ctx, info.target)) {
    return new Response("Forbidden", { status: 403 });
  }

  if (row.chatIsInternal && !canViewInternalNotes(ctx, info.target)) {
    return new Response("Forbidden", { status: 403 });
  }

  const file = await readAttachmentFile(row.attachment.urlFile);
  if (!file) {
    return new Response("File tidak ditemukan di storage", { status: 404 });
  }

  const safeFilename = row.attachment.title.replace(/["\r\n]/g, "_");
  const isInline =
    row.attachment.mimeType.startsWith("image/") ||
    row.attachment.mimeType === "application/pdf";

  const arrayBuf = file.bytes.buffer.slice(
    file.bytes.byteOffset,
    file.bytes.byteOffset + file.bytes.byteLength
  ) as ArrayBuffer;

  return new Response(arrayBuf, {
    headers: {
      "Content-Type": row.attachment.mimeType || "application/octet-stream",
      "Content-Disposition": `${isInline ? "inline" : "attachment"}; filename="${safeFilename}"`,
      "Cache-Control": "private, max-age=300",
    },
  });
}
