import { and, asc, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { data } from "react-router";
import { db } from "~/db";
import {
  authUsersTable,
  catalogApplicationServicesTable,
  catalogHelpTopicsTable,
  orgDepartementsTable,
  orgOrganizationsTable,
  orgSubDepartmentsTable,
  orgSubTeamsTable,
  orgTeamLeadersTable,
  orgTeamMembersTable,
  orgTeamsTable,
  ticketActivitiesTable,
  ticketAssignmentsTable,
  ticketChatAttachmentsTable,
  ticketChatsTable,
  ticketsTable,
} from "~/db/schema";
import type { UserContext } from "./auth.server";
import { emitToTicket } from "./events.server";
import { notifyUsers } from "./notifications.server";
import {
  canApproveTicket,
  canAssignTicket,
  canChangeOperationalStatus,
  canChangePriority,
  canConfirmOrReopenTicket,
  canSelfAssignTicket,
  canViewTicket,
  canWriteInternalNote,
  getTicketPermissions,
  type TicketAccessTarget,
} from "./rbac.server";
import { uploadAttachmentFile, validateAttachmentFile } from "./storage.server";
import { extractPlainText, isTiptapEmpty, type TiptapDoc } from "./tiptap";

export type TicketStatus =
  | "pending_approval"
  | "open"
  | "in_progress"
  | "resolved"
  | "closed"
  | "rejected";

export type TicketPriority = "low" | "medium" | "high";

export async function getTicketAccessTarget(
  ticketId: string
): Promise<{
  target: TicketAccessTarget;
  ticketRow: typeof ticketsTable.$inferSelect;
  serviceName: string;
  topicTitle: string;
  requiresApproval: boolean;
  teamName: string;
  subTeamName: string | null;
  subDepartmentName: string;
  departmentName: string;
  organizationName: string;
} | null> {
  const rows = await db
    .select({
      ticket: ticketsTable,
      serviceName: catalogApplicationServicesTable.name,
      topicTitle: catalogHelpTopicsTable.title,
      requiresApproval: catalogHelpTopicsTable.requiresApproval,
      teamName: orgTeamsTable.name,
      subTeamName: orgSubTeamsTable.name,
      subDepartmentId: orgSubDepartmentsTable.orgSubDepartmentId,
      subDepartmentName: orgSubDepartmentsTable.name,
      departmentId: orgDepartementsTable.orgDepartementId,
      departmentName: orgDepartementsTable.name,
      organizationName: orgOrganizationsTable.name,
    })
    .from(ticketsTable)
    .innerJoin(
      catalogHelpTopicsTable,
      eq(ticketsTable.catalogHelpTopicId, catalogHelpTopicsTable.catalogHelpTopicId)
    )
    .innerJoin(
      catalogApplicationServicesTable,
      eq(
        catalogHelpTopicsTable.catalogApplicationServiceId,
        catalogApplicationServicesTable.catalogApplicationServiceId
      )
    )
    .innerJoin(
      orgTeamsTable,
      eq(ticketsTable.assignedTeamId, orgTeamsTable.orgTeamId)
    )
    .leftJoin(
      orgSubTeamsTable,
      eq(ticketsTable.assignedSubTeamId, orgSubTeamsTable.orgSubTeamId)
    )
    .innerJoin(
      orgSubDepartmentsTable,
      eq(orgTeamsTable.orgSubDepartmentId, orgSubDepartmentsTable.orgSubDepartmentId)
    )
    .innerJoin(
      orgDepartementsTable,
      eq(orgSubDepartmentsTable.orgDepartementId, orgDepartementsTable.orgDepartementId)
    )
    .innerJoin(
      orgOrganizationsTable,
      eq(orgDepartementsTable.orgOrganizationId, orgOrganizationsTable.orgOrganizationId)
    )
    .where(eq(ticketsTable.ticketId, ticketId))
    .limit(1);

  const row = rows[0];
  if (!row) {
    return null;
  }

  const [requesterTeams, assignees] = await Promise.all([
    db
      .select({
        orgTeamId: orgTeamMembersTable.orgTeamId,
        subDepartmentId: orgSubDepartmentsTable.orgSubDepartmentId,
        departmentId: orgSubDepartmentsTable.orgDepartementId,
      })
      .from(orgTeamMembersTable)
      .innerJoin(
        orgTeamsTable,
        eq(orgTeamMembersTable.orgTeamId, orgTeamsTable.orgTeamId)
      )
      .innerJoin(
        orgSubDepartmentsTable,
        eq(orgTeamsTable.orgSubDepartmentId, orgSubDepartmentsTable.orgSubDepartmentId)
      )
      .where(eq(orgTeamMembersTable.authUserId, row.ticket.requesterUserId)),

    db
      .select({
        authUserId: orgTeamMembersTable.authUserId,
      })
      .from(ticketAssignmentsTable)
      .innerJoin(
        orgTeamMembersTable,
        eq(ticketAssignmentsTable.assigneeMemberId, orgTeamMembersTable.orgTeamMemberId)
      )
      .where(eq(ticketAssignmentsTable.ticketId, ticketId)),
  ]);

  const target: TicketAccessTarget = {
    ticketId: row.ticket.ticketId,
    requesterUserId: row.ticket.requesterUserId,
    assignedTeamId: row.ticket.assignedTeamId,
    assignedSubTeamId: row.ticket.assignedSubTeamId,
    assignedSubDepartmentId: row.subDepartmentId,
    assignedDepartmentId: row.departmentId,
    requesterTeamIds: requesterTeams.map((r) => r.orgTeamId),
    requesterSubDepartmentIds: requesterTeams.map((r) => r.subDepartmentId),
    requesterDepartmentIds: requesterTeams.map((r) => r.departmentId),
    assignedMemberUserIds: assignees.map((a) => a.authUserId),
    status: row.ticket.status,
  };

  return {
    target,
    ticketRow: row.ticket,
    serviceName: row.serviceName,
    topicTitle: row.topicTitle,
    requiresApproval: row.requiresApproval,
    teamName: row.teamName,
    subTeamName: row.subTeamName,
    subDepartmentName: row.subDepartmentName,
    departmentName: row.departmentName,
    organizationName: row.organizationName,
  };
}

async function notifyOperationalQueue(
  actorUserId: string,
  ticket: {
    ticketId: string;
    ticketNumber: string;
    title: string;
    assignedTeamId: string;
    assignedSubTeamId: string | null;
    serviceName: string;
    subTeamName: string | null;
  }
) {
  const [leaders, executioners] = await Promise.all([
    db
      .select({ authUserId: orgTeamLeadersTable.authUserId })
      .from(orgTeamLeadersTable)
      .where(eq(orgTeamLeadersTable.orgTeamId, ticket.assignedTeamId)),
    db
      .select({ authUserId: orgTeamMembersTable.authUserId })
      .from(orgTeamMembersTable)
      .where(
        and(
          eq(orgTeamMembersTable.orgTeamId, ticket.assignedTeamId),
          eq(orgTeamMembersTable.roleMember, "executioner"),
          ticket.assignedSubTeamId
            ? eq(orgTeamMembersTable.orgSubTeamId, ticket.assignedSubTeamId)
            : undefined
        )
      ),
  ]);

  const recipientIds = new Set<string>([
    ...leaders.map((l) => l.authUserId),
    ...executioners.map((e) => e.authUserId),
  ]);

  const unitLabel = ticket.subTeamName
    ? `${ticket.serviceName} - ${ticket.subTeamName}`
    : ticket.serviceName;

  await notifyUsers(
    actorUserId,
    Array.from(recipientIds).map((userId) => ({
      userId,
      ticketId: ticket.ticketId,
      type: "ticket_open",
      title: `Tiket Masuk: ${ticket.ticketNumber}`,
      message: `${ticket.title} (${unitLabel})`,
      linkUrl: `/desk/tickets/${ticket.ticketId}`,
    }))
  );
}

export async function createTicket(
  ctx: UserContext,
  input: {
    helpTopicId: string;
    title: string;
    priority: TicketPriority;
    description: TiptapDoc;
    files: File[];
  }
) {
  for (const file of input.files) {
    const err = validateAttachmentFile(file);
    if (err) {
      throw new Error(err);
    }
  }

  const topicRows = await db
    .select({
      topic: catalogHelpTopicsTable,
      serviceName: catalogApplicationServicesTable.name,
      subTeamName: orgSubTeamsTable.name,
    })
    .from(catalogHelpTopicsTable)
    .innerJoin(
      catalogApplicationServicesTable,
      eq(
        catalogHelpTopicsTable.catalogApplicationServiceId,
        catalogApplicationServicesTable.catalogApplicationServiceId
      )
    )
    .leftJoin(
      orgSubTeamsTable,
      eq(catalogHelpTopicsTable.orgSubTeamId, orgSubTeamsTable.orgSubTeamId)
    )
    .where(eq(catalogHelpTopicsTable.catalogHelpTopicId, input.helpTopicId))
    .limit(1);

  const topicRow = topicRows[0];
  if (!topicRow) {
    throw data({ ok: false, error: "Help topic tidak ditemukan." }, { status: 404 });
  }

  const initialStatus: TicketStatus = topicRow.topic.requiresApproval
    ? "pending_approval"
    : "open";

  const requesterMembership =
    ctx.memberships.find((m) => m.roleMember === "requester") ??
    ctx.memberships[0] ??
    null;

  const created = await db.transaction(async (tx) => {
    const seqResult = await tx.execute<{ seq: number }>(
      sql`SELECT nextval('ticket_number_seq')::int AS seq`
    );
    const seq = Number(seqResult[0]?.seq ?? 1);
    const ticketNumber = `TKT-${String(seq).padStart(4, "0")}`;

    const [inserted] = await tx
      .insert(ticketsTable)
      .values({
        seqNumber: seq,
        ticketNumber,
        orgTeamMemberId: requesterMembership?.orgTeamMemberId ?? null,
        requesterUserId: ctx.user.id,
        catalogHelpTopicId: topicRow.topic.catalogHelpTopicId,
        assignedTeamId: topicRow.topic.orgTeamId,
        assignedSubTeamId: topicRow.topic.orgSubTeamId,
        status: initialStatus,
        priority: input.priority,
        title: input.title.trim(),
        description: input.description,
      })
      .returning();

    await tx.insert(ticketActivitiesTable).values({
      ticketId: inserted.ticketId,
      actorUserId: ctx.user.id,
      action: "created",
      detail: {
        status: initialStatus,
        ticketNumber,
        service: topicRow.serviceName,
        topic: topicRow.topic.title,
      },
    });

    return inserted;
  });

  if (input.files.length > 0) {
    const storedFiles = await Promise.all(
      input.files.map((file) => uploadAttachmentFile(created.ticketId, file))
    );
    await db.insert(ticketChatAttachmentsTable).values(
      storedFiles.map((sf) => ({
        ticketId: created.ticketId,
        ticketChatId: null,
        title: sf.title,
        urlFile: sf.key,
        mimeType: sf.mimeType,
        fileSize: sf.fileSize,
        uploadedByUserId: ctx.user.id,
      }))
    );
  }

  if (initialStatus === "pending_approval") {
    const requesterTeamIds = ctx.memberships.map((m) => m.orgTeamId);
    if (requesterTeamIds.length > 0) {
      const approvers = await db
        .select({ authUserId: orgTeamLeadersTable.authUserId })
        .from(orgTeamLeadersTable)
        .where(inArray(orgTeamLeadersTable.orgTeamId, requesterTeamIds));

      await notifyUsers(
        ctx.user.id,
        approvers.map((a) => ({
          userId: a.authUserId,
          ticketId: created.ticketId,
          type: "approval_requested",
          title: `Persetujuan Tiket ${created.ticketNumber}`,
          message: `${ctx.user.name} mengajukan tiket: ${created.title}`,
          linkUrl: `/portal/approvals`,
        }))
      );
    }
  } else {
    await notifyOperationalQueue(ctx.user.id, {
      ticketId: created.ticketId,
      ticketNumber: created.ticketNumber,
      title: created.title,
      assignedTeamId: created.assignedTeamId,
      assignedSubTeamId: created.assignedSubTeamId,
      serviceName: topicRow.serviceName,
      subTeamName: topicRow.subTeamName,
    });
  }

  return created;
}

export async function approveTicket(ctx: UserContext, ticketId: string) {
  const info = await getTicketAccessTarget(ticketId);
  if (!info) {
    throw data("Tiket tidak ditemukan.", { status: 404 });
  }
  if (!canApproveTicket(ctx, info.target)) {
    throw data("Anda tidak memiliki izin untuk menyetujui tiket ini.", {
      status: 403,
    });
  }

  await db.transaction(async (tx) => {
    await tx
      .update(ticketsTable)
      .set({
        status: "open",
        approvedByUserId: ctx.user.id,
        approvedAt: new Date(),
      })
      .where(eq(ticketsTable.ticketId, ticketId));

    await tx.insert(ticketActivitiesTable).values({
      ticketId,
      actorUserId: ctx.user.id,
      action: "approved",
      detail: { from: "pending_approval", to: "open" },
    });
  });

  await Promise.all([
    notifyUsers(ctx.user.id, [
      {
        userId: info.ticketRow.requesterUserId,
        ticketId,
        type: "ticket_approved",
        title: `Tiket ${info.ticketRow.ticketNumber} Disetujui`,
        message: `Disetujui oleh ${ctx.user.name} dan diteruskan ke ${info.teamName}`,
        linkUrl: `/portal/tickets/${ticketId}`,
      },
    ]),
    notifyOperationalQueue(ctx.user.id, {
      ticketId,
      ticketNumber: info.ticketRow.ticketNumber,
      title: info.ticketRow.title,
      assignedTeamId: info.ticketRow.assignedTeamId,
      assignedSubTeamId: info.ticketRow.assignedSubTeamId,
      serviceName: info.serviceName,
      subTeamName: info.subTeamName,
    }),
  ]);

  emitToTicket(ticketId, {
    type: "ticket_updated",
    ticketId,
    timestamp: new Date().toISOString(),
  });
}

export async function rejectTicket(
  ctx: UserContext,
  ticketId: string,
  reason: string
) {
  const trimmedReason = reason.trim();
  if (!trimmedReason) {
    throw data({ ok: false, error: "Alasan penolakan wajib diisi." }, { status: 400 });
  }
  const info = await getTicketAccessTarget(ticketId);
  if (!info) {
    throw data("Tiket tidak ditemukan.", { status: 404 });
  }
  if (!canApproveTicket(ctx, info.target)) {
    throw data("Anda tidak memiliki izin untuk menolak tiket ini.", {
      status: 403,
    });
  }

  await db.transaction(async (tx) => {
    await tx
      .update(ticketsTable)
      .set({
        status: "rejected",
        approvedByUserId: ctx.user.id,
        approvedAt: new Date(),
        rejectionReason: trimmedReason,
      })
      .where(eq(ticketsTable.ticketId, ticketId));

    await tx.insert(ticketActivitiesTable).values({
      ticketId,
      actorUserId: ctx.user.id,
      action: "rejected",
      detail: { from: "pending_approval", to: "rejected", reason: trimmedReason },
    });
  });

  await notifyUsers(ctx.user.id, [
    {
      userId: info.ticketRow.requesterUserId,
      ticketId,
      type: "ticket_rejected",
      title: `Tiket ${info.ticketRow.ticketNumber} Ditolak`,
      message: `${ctx.user.name}: ${trimmedReason}`,
      linkUrl: `/portal/tickets/${ticketId}`,
    },
  ]);

  emitToTicket(ticketId, {
    type: "ticket_updated",
    ticketId,
    timestamp: new Date().toISOString(),
  });
}

export async function assignTicketMembers(
  ctx: UserContext,
  ticketId: string,
  assigneeMemberIds: string[]
) {
  const info = await getTicketAccessTarget(ticketId);
  if (!info) {
    throw data("Tiket tidak ditemukan.", { status: 404 });
  }
  if (!canAssignTicket(ctx, info.target)) {
    throw data("Anda tidak memiliki izin menugaskan tiket ini.", {
      status: 403,
    });
  }

  const uniqueIds = Array.from(new Set(assigneeMemberIds.filter(Boolean)));
  const validMembers =
    uniqueIds.length > 0
      ? await db
          .select({
            orgTeamMemberId: orgTeamMembersTable.orgTeamMemberId,
            authUserId: orgTeamMembersTable.authUserId,
            name: authUsersTable.name,
          })
          .from(orgTeamMembersTable)
          .innerJoin(
            authUsersTable,
            eq(orgTeamMembersTable.authUserId, authUsersTable.id)
          )
          .where(
            and(
              inArray(orgTeamMembersTable.orgTeamMemberId, uniqueIds),
              eq(orgTeamMembersTable.orgTeamId, info.ticketRow.assignedTeamId),
              eq(orgTeamMembersTable.roleMember, "executioner")
            )
          )
      : [];

  if (validMembers.length !== uniqueIds.length) {
    throw data(
      { ok: false, error: "Satu atau lebih executioner tidak valid untuk tim ini." },
      { status: 400 }
    );
  }

  const existingAssignments = await db
    .select({
      assigneeMemberId: ticketAssignmentsTable.assigneeMemberId,
    })
    .from(ticketAssignmentsTable)
    .where(eq(ticketAssignmentsTable.ticketId, ticketId));

  const existingSet = new Set(
    existingAssignments.map((a) => a.assigneeMemberId)
  );
  const nextSet = new Set(uniqueIds);

  const newlyAdded = validMembers.filter(
    (m) => !existingSet.has(m.orgTeamMemberId)
  );

  await db.transaction(async (tx) => {
    await tx
      .delete(ticketAssignmentsTable)
      .where(eq(ticketAssignmentsTable.ticketId, ticketId));

    if (uniqueIds.length > 0) {
      await tx.insert(ticketAssignmentsTable).values(
        uniqueIds.map((memberId) => ({
          ticketId,
          assigneeMemberId: memberId,
          assignedByUserId: ctx.user.id,
        }))
      );
    }

    await tx.insert(ticketActivitiesTable).values({
      ticketId,
      actorUserId: ctx.user.id,
      action: "assigned",
      detail: {
        assignees: validMembers.map((m) => m.name),
        count: validMembers.length,
      },
    });
  });

  if (newlyAdded.length > 0) {
    await notifyUsers(
      ctx.user.id,
      newlyAdded.map((m) => ({
        userId: m.authUserId,
        ticketId,
        type: "ticket_assigned",
        title: `Penugasan Tiket ${info.ticketRow.ticketNumber}`,
        message: `${ctx.user.name} menugaskan Anda pada tiket: ${info.ticketRow.title}`,
        linkUrl: `/desk/tickets/${ticketId}`,
      }))
    );
  }

  emitToTicket(ticketId, {
    type: "ticket_updated",
    ticketId,
    timestamp: new Date().toISOString(),
  });
}

export async function addSingleAssignee(
  ctx: UserContext,
  ticketId: string,
  assigneeMemberId: string
) {
  const existing = await db
    .select({ assigneeMemberId: ticketAssignmentsTable.assigneeMemberId })
    .from(ticketAssignmentsTable)
    .where(eq(ticketAssignmentsTable.ticketId, ticketId));

  const nextIds = Array.from(
    new Set([...existing.map((e) => e.assigneeMemberId), assigneeMemberId])
  );
  await assignTicketMembers(ctx, ticketId, nextIds);
}

export async function removeSingleAssignee(
  ctx: UserContext,
  ticketId: string,
  assigneeMemberId: string
) {
  const existing = await db
    .select({ assigneeMemberId: ticketAssignmentsTable.assigneeMemberId })
    .from(ticketAssignmentsTable)
    .where(eq(ticketAssignmentsTable.ticketId, ticketId));

  const nextIds = existing
    .map((e) => e.assigneeMemberId)
    .filter((id) => id !== assigneeMemberId);
  await assignTicketMembers(ctx, ticketId, nextIds);
}

export async function selfAssignTicket(ctx: UserContext, ticketId: string) {
  const info = await getTicketAccessTarget(ticketId);
  if (!info) {
    throw data("Tiket tidak ditemukan.", { status: 404 });
  }
  if (!canSelfAssignTicket(ctx, info.target)) {
    throw data("Anda tidak dapat mengambil tiket ini.", { status: 403 });
  }

  const membership = ctx.memberships.find(
    (m) =>
      m.roleMember === "executioner" &&
      m.orgTeamId === info.ticketRow.assignedTeamId &&
      (!info.ticketRow.assignedSubTeamId ||
        m.orgSubTeamId === info.ticketRow.assignedSubTeamId)
  );
  if (!membership) {
    throw data("Keanggotaan executioner tidak ditemukan.", { status: 403 });
  }

  await db.transaction(async (tx) => {
    await tx
      .insert(ticketAssignmentsTable)
      .values({
        ticketId,
        assigneeMemberId: membership.orgTeamMemberId,
        assignedByUserId: ctx.user.id,
      })
      .onConflictDoNothing();

    await tx.insert(ticketActivitiesTable).values({
      ticketId,
      actorUserId: ctx.user.id,
      action: "self_assigned",
      detail: { assignee: ctx.user.name },
    });
  });

  const leaders = await db
    .select({ authUserId: orgTeamLeadersTable.authUserId })
    .from(orgTeamLeadersTable)
    .where(eq(orgTeamLeadersTable.orgTeamId, info.ticketRow.assignedTeamId));

  await notifyUsers(
    ctx.user.id,
    leaders.map((l) => ({
      userId: l.authUserId,
      ticketId,
      type: "ticket_self_assigned",
      title: `Tiket Diambil: ${info.ticketRow.ticketNumber}`,
      message: `${ctx.user.name} mengambil tiket: ${info.ticketRow.title}`,
      linkUrl: `/desk/tickets/${ticketId}`,
    }))
  );

  emitToTicket(ticketId, {
    type: "ticket_updated",
    ticketId,
    timestamp: new Date().toISOString(),
  });
}

export async function updateTicketStatus(
  ctx: UserContext,
  ticketId: string,
  nextStatus: "open" | "in_progress" | "resolved" | "closed"
) {
  const info = await getTicketAccessTarget(ticketId);
  if (!info) {
    throw data("Tiket tidak ditemukan.", { status: 404 });
  }
  if (!canChangeOperationalStatus(ctx, info.target)) {
    throw data("Anda tidak memiliki izin mengubah status tiket ini.", {
      status: 403,
    });
  }
  if (info.ticketRow.status === nextStatus) {
    return;
  }

  const now = new Date();
  const patch: Partial<typeof ticketsTable.$inferInsert> = {
    status: nextStatus,
  };
  if (nextStatus === "resolved") {
    patch.resolvedAt = now;
  } else if (nextStatus === "closed") {
    patch.resolvedAt = info.ticketRow.resolvedAt ?? now;
    patch.closedAt = now;
  } else if (nextStatus === "open" || nextStatus === "in_progress") {
    patch.resolvedAt = null;
    patch.closedAt = null;
  }

  await db.transaction(async (tx) => {
    await tx
      .update(ticketsTable)
      .set(patch)
      .where(eq(ticketsTable.ticketId, ticketId));

    await tx.insert(ticketActivitiesTable).values({
      ticketId,
      actorUserId: ctx.user.id,
      action: "status_changed",
      detail: { from: info.ticketRow.status, to: nextStatus },
    });
  });

  const statusLabels: Record<string, string> = {
    open: "Open",
    in_progress: "Sedang Dikerjakan",
    resolved: "Selesai (Menunggu Konfirmasi)",
    closed: "Ditutup",
  };

  await notifyUsers(ctx.user.id, [
    {
      userId: info.ticketRow.requesterUserId,
      ticketId,
      type: "status_changed",
      title: `Status ${info.ticketRow.ticketNumber}: ${statusLabels[nextStatus]}`,
      message: `${ctx.user.name} memperbarui status tiket Anda menjadi ${statusLabels[nextStatus]}.`,
      linkUrl: `/portal/tickets/${ticketId}`,
    },
  ]);

  emitToTicket(ticketId, {
    type: "ticket_updated",
    ticketId,
    timestamp: new Date().toISOString(),
  });
}

export async function updateTicketPriority(
  ctx: UserContext,
  ticketId: string,
  nextPriority: TicketPriority
) {
  const info = await getTicketAccessTarget(ticketId);
  if (!info) {
    throw data("Tiket tidak ditemukan.", { status: 404 });
  }
  if (!canChangePriority(ctx, info.target)) {
    throw data("Anda tidak memiliki izin mengubah prioritas tiket ini.", {
      status: 403,
    });
  }
  if (info.ticketRow.priority === nextPriority) {
    return;
  }

  await db.transaction(async (tx) => {
    await tx
      .update(ticketsTable)
      .set({ priority: nextPriority })
      .where(eq(ticketsTable.ticketId, ticketId));

    await tx.insert(ticketActivitiesTable).values({
      ticketId,
      actorUserId: ctx.user.id,
      action: "priority_changed",
      detail: { from: info.ticketRow.priority, to: nextPriority },
    });
  });

  emitToTicket(ticketId, {
    type: "ticket_updated",
    ticketId,
    timestamp: new Date().toISOString(),
  });
}

export async function confirmCloseTicket(ctx: UserContext, ticketId: string) {
  const info = await getTicketAccessTarget(ticketId);
  if (!info) {
    throw data("Tiket tidak ditemukan.", { status: 404 });
  }
  if (!canConfirmOrReopenTicket(ctx, info.target)) {
    throw data("Tiket hanya dapat dikonfirmasi tutup saat status Resolved.", {
      status: 403,
    });
  }

  await db.transaction(async (tx) => {
    await tx
      .update(ticketsTable)
      .set({
        status: "closed",
        closedAt: new Date(),
      })
      .where(eq(ticketsTable.ticketId, ticketId));

    await tx.insert(ticketActivitiesTable).values({
      ticketId,
      actorUserId: ctx.user.id,
      action: "confirmed_closed",
      detail: { from: "resolved", to: "closed" },
    });
  });

  await notifyUsers(
    ctx.user.id,
    info.target.assignedMemberUserIds.map((uid) => ({
      userId: uid,
      ticketId,
      type: "ticket_closed",
      title: `Tiket ${info.ticketRow.ticketNumber} Ditutup`,
      message: `${ctx.user.name} mengonfirmasi tiket telah selesai.`,
      linkUrl: `/desk/tickets/${ticketId}`,
    }))
  );

  emitToTicket(ticketId, {
    type: "ticket_updated",
    ticketId,
    timestamp: new Date().toISOString(),
  });
}

export async function reopenTicket(
  ctx: UserContext,
  ticketId: string,
  note?: string
) {
  const info = await getTicketAccessTarget(ticketId);
  if (!info) {
    throw data("Tiket tidak ditemukan.", { status: 404 });
  }
  if (!canConfirmOrReopenTicket(ctx, info.target)) {
    throw data("Tiket hanya dapat dibuka kembali saat status Resolved.", {
      status: 403,
    });
  }

  await db.transaction(async (tx) => {
    await tx
      .update(ticketsTable)
      .set({
        status: "in_progress",
        resolvedAt: null,
        closedAt: null,
      })
      .where(eq(ticketsTable.ticketId, ticketId));

    await tx.insert(ticketActivitiesTable).values({
      ticketId,
      actorUserId: ctx.user.id,
      action: "reopened",
      detail: {
        from: "resolved",
        to: "in_progress",
        note: note?.trim() || null,
      },
    });
  });

  const recipients = new Set<string>(info.target.assignedMemberUserIds);
  if (recipients.size === 0) {
    const leaders = await db
      .select({ authUserId: orgTeamLeadersTable.authUserId })
      .from(orgTeamLeadersTable)
      .where(eq(orgTeamLeadersTable.orgTeamId, info.ticketRow.assignedTeamId));
    for (const l of leaders) {
      recipients.add(l.authUserId);
    }
  }

  await notifyUsers(
    ctx.user.id,
    Array.from(recipients).map((uid) => ({
      userId: uid,
      ticketId,
      type: "ticket_reopened",
      title: `Tiket ${info.ticketRow.ticketNumber} Dibuka Kembali`,
      message: note?.trim()
        ? `${ctx.user.name}: ${note.trim()}`
        : `${ctx.user.name} membuka kembali tiket karena kendala belum selesai.`,
      linkUrl: `/desk/tickets/${ticketId}`,
    }))
  );

  emitToTicket(ticketId, {
    type: "ticket_updated",
    ticketId,
    timestamp: new Date().toISOString(),
  });
}

export async function addTicketChatMessage(
  ctx: UserContext,
  ticketId: string,
  input: {
    bodyChat: TiptapDoc;
    isInternal: boolean;
    files: File[];
  }
) {
  const info = await getTicketAccessTarget(ticketId);
  if (!info) {
    throw data("Tiket tidak ditemukan.", { status: 404 });
  }
  if (!canViewTicket(ctx, info.target)) {
    throw data("Anda tidak memiliki akses ke tiket ini.", { status: 403 });
  }
  if (input.isInternal && !canWriteInternalNote(ctx, info.target)) {
    throw data("Anda tidak memiliki izin menulis Internal Note.", {
      status: 403,
    });
  }
  if (!input.isInternal && info.ticketRow.status === "rejected") {
    throw new Error("Tiket yang ditolak tidak menerima pesan baru.");
  }
  if (isTiptapEmpty(input.bodyChat) && input.files.length === 0) {
    throw new Error("Pesan atau lampiran tidak boleh kosong.");
  }
  for (const file of input.files) {
    const err = validateAttachmentFile(file);
    if (err) {
      throw new Error(err);
    }
  }

  const membership =
    ctx.memberships.find((m) => m.orgTeamId === info.ticketRow.assignedTeamId) ??
    ctx.memberships[0] ??
    null;

  const [chat] = await db
    .insert(ticketChatsTable)
    .values({
      ticketId,
      senderUserId: ctx.user.id,
      orgTeamMemberId: membership?.orgTeamMemberId ?? null,
      bodyChat: input.bodyChat,
      isInternal: input.isInternal,
    })
    .returning();

  if (input.files.length > 0) {
    const stored = await Promise.all(
      input.files.map((file) => uploadAttachmentFile(ticketId, file))
    );
    await db.insert(ticketChatAttachmentsTable).values(
      stored.map((sf) => ({
        ticketId,
        ticketChatId: chat.ticketChatId,
        title: sf.title,
        urlFile: sf.key,
        mimeType: sf.mimeType,
        fileSize: sf.fileSize,
        uploadedByUserId: ctx.user.id,
      }))
    );
  }

  const previewText =
    extractPlainText(input.bodyChat).trim().slice(0, 100) ||
    `Mengirim ${input.files.length} lampiran`;

  if (input.isInternal) {
    const leaders = await db
      .select({ authUserId: orgTeamLeadersTable.authUserId })
      .from(orgTeamLeadersTable)
      .where(eq(orgTeamLeadersTable.orgTeamId, info.ticketRow.assignedTeamId));

    const recipients = new Set<string>([
      ...info.target.assignedMemberUserIds,
      ...leaders.map((l) => l.authUserId),
    ]);

    await notifyUsers(
      ctx.user.id,
      Array.from(recipients).map((uid) => ({
        userId: uid,
        ticketId,
        type: "internal_note",
        title: `Internal Note: ${info.ticketRow.ticketNumber}`,
        message: `${ctx.user.name}: ${previewText}`,
        linkUrl: `/desk/tickets/${ticketId}`,
      }))
    );
  } else {
    const isSenderRequester = ctx.user.id === info.ticketRow.requesterUserId;
    if (isSenderRequester) {
      const recipients = new Set<string>(info.target.assignedMemberUserIds);
      if (recipients.size === 0) {
        const leaders = await db
          .select({ authUserId: orgTeamLeadersTable.authUserId })
          .from(orgTeamLeadersTable)
          .where(eq(orgTeamLeadersTable.orgTeamId, info.ticketRow.assignedTeamId));
        for (const l of leaders) {
          recipients.add(l.authUserId);
        }
      }
      await notifyUsers(
        ctx.user.id,
        Array.from(recipients).map((uid) => ({
          userId: uid,
          ticketId,
          type: "chat_message",
          title: `Balasan Pemohon: ${info.ticketRow.ticketNumber}`,
          message: `${ctx.user.name}: ${previewText}`,
          linkUrl: `/desk/tickets/${ticketId}`,
        }))
      );
    } else {
      await notifyUsers(ctx.user.id, [
        {
          userId: info.ticketRow.requesterUserId,
          ticketId,
          type: "chat_message",
          title: `Balasan Tiket: ${info.ticketRow.ticketNumber}`,
          message: `${ctx.user.name}: ${previewText}`,
          linkUrl: `/portal/tickets/${ticketId}`,
        },
      ]);
    }
  }

  emitToTicket(ticketId, {
    type: "chat_created",
    ticketId,
    timestamp: new Date().toISOString(),
  });

  return chat;
}

export async function getTicketDetailForUser(
  ctx: UserContext,
  ticketId: string
) {
  const info = await getTicketAccessTarget(ticketId);
  if (!info) {
    throw data("Tiket tidak ditemukan.", { status: 404 });
  }

  const permissions = getTicketPermissions(ctx, info.target);
  if (!permissions.canView) {
    throw data("Anda tidak memiliki akses untuk melihat tiket ini.", {
      status: 403,
    });
  }

  const [
    requesterRows,
    approverRows,
    assigneesRows,
    chatsRows,
    attachmentsRows,
    activitiesRows,
    eligibleExecutionersRows,
  ] = await Promise.all([
    db
      .select({
        id: authUsersTable.id,
        name: authUsersTable.name,
        email: authUsersTable.email,
      })
      .from(authUsersTable)
      .where(eq(authUsersTable.id, info.ticketRow.requesterUserId))
      .limit(1),

    info.ticketRow.approvedByUserId
      ? db
          .select({
            id: authUsersTable.id,
            name: authUsersTable.name,
            email: authUsersTable.email,
          })
          .from(authUsersTable)
          .where(eq(authUsersTable.id, info.ticketRow.approvedByUserId))
          .limit(1)
      : Promise.resolve([]),

    db
      .select({
        ticketAssignmentId: ticketAssignmentsTable.ticketAssignmentId,
        assigneeMemberId: ticketAssignmentsTable.assigneeMemberId,
        userId: authUsersTable.id,
        name: authUsersTable.name,
        email: authUsersTable.email,
        subTeamName: orgSubTeamsTable.name,
      })
      .from(ticketAssignmentsTable)
      .innerJoin(
        orgTeamMembersTable,
        eq(
          ticketAssignmentsTable.assigneeMemberId,
          orgTeamMembersTable.orgTeamMemberId
        )
      )
      .innerJoin(
        authUsersTable,
        eq(orgTeamMembersTable.authUserId, authUsersTable.id)
      )
      .leftJoin(
        orgSubTeamsTable,
        eq(orgTeamMembersTable.orgSubTeamId, orgSubTeamsTable.orgSubTeamId)
      )
      .where(eq(ticketAssignmentsTable.ticketId, ticketId))
      .orderBy(asc(ticketAssignmentsTable.createdAt)),

    db
      .select({
        ticketChatId: ticketChatsTable.ticketChatId,
        senderUserId: ticketChatsTable.senderUserId,
        senderName: authUsersTable.name,
        senderEmail: authUsersTable.email,
        bodyChat: ticketChatsTable.bodyChat,
        isInternal: ticketChatsTable.isInternal,
        createdAt: ticketChatsTable.createdAt,
      })
      .from(ticketChatsTable)
      .innerJoin(
        authUsersTable,
        eq(ticketChatsTable.senderUserId, authUsersTable.id)
      )
      .where(
        permissions.canViewInternalNotes
          ? eq(ticketChatsTable.ticketId, ticketId)
          : and(
              eq(ticketChatsTable.ticketId, ticketId),
              eq(ticketChatsTable.isInternal, false)
            )
      )
      .orderBy(asc(ticketChatsTable.createdAt)),

    db
      .select({
        ticketChatAttachmentId:
          ticketChatAttachmentsTable.ticketChatAttachmentId,
        ticketChatId: ticketChatAttachmentsTable.ticketChatId,
        title: ticketChatAttachmentsTable.title,
        mimeType: ticketChatAttachmentsTable.mimeType,
        fileSize: ticketChatAttachmentsTable.fileSize,
        createdAt: ticketChatAttachmentsTable.createdAt,
      })
      .from(ticketChatAttachmentsTable)
      .where(eq(ticketChatAttachmentsTable.ticketId, ticketId))
      .orderBy(asc(ticketChatAttachmentsTable.createdAt)),

    db
      .select({
        ticketActivityId: ticketActivitiesTable.ticketActivityId,
        actorUserId: ticketActivitiesTable.actorUserId,
        actorName: authUsersTable.name,
        action: ticketActivitiesTable.action,
        detail: ticketActivitiesTable.detail,
        createdAt: ticketActivitiesTable.createdAt,
      })
      .from(ticketActivitiesTable)
      .innerJoin(
        authUsersTable,
        eq(ticketActivitiesTable.actorUserId, authUsersTable.id)
      )
      .where(eq(ticketActivitiesTable.ticketId, ticketId))
      .orderBy(asc(ticketActivitiesTable.createdAt)),

    permissions.canAssign
      ? db
          .select({
            orgTeamMemberId: orgTeamMembersTable.orgTeamMemberId,
            userId: authUsersTable.id,
            name: authUsersTable.name,
            email: authUsersTable.email,
            orgSubTeamId: orgTeamMembersTable.orgSubTeamId,
            subTeamName: orgSubTeamsTable.name,
          })
          .from(orgTeamMembersTable)
          .innerJoin(
            authUsersTable,
            eq(orgTeamMembersTable.authUserId, authUsersTable.id)
          )
          .leftJoin(
            orgSubTeamsTable,
            eq(orgTeamMembersTable.orgSubTeamId, orgSubTeamsTable.orgSubTeamId)
          )
          .where(
            and(
              eq(orgTeamMembersTable.orgTeamId, info.ticketRow.assignedTeamId),
              eq(orgTeamMembersTable.roleMember, "executioner"),
              eq(authUsersTable.banned, false)
            )
          )
          .orderBy(asc(orgSubTeamsTable.name), asc(authUsersTable.name))
      : Promise.resolve([]),
  ]);

  const initialAttachments = attachmentsRows.filter(
    (a) => a.ticketChatId === null
  );
  const attachmentsByChatId = new Map<string, typeof attachmentsRows>();
  for (const att of attachmentsRows) {
    if (att.ticketChatId) {
      const list = attachmentsByChatId.get(att.ticketChatId) ?? [];
      list.push(att);
      attachmentsByChatId.set(att.ticketChatId, list);
    }
  }

  return {
    ticket: {
      ticketId: info.ticketRow.ticketId,
      ticketNumber: info.ticketRow.ticketNumber,
      title: info.ticketRow.title,
      description: info.ticketRow.description,
      status: info.ticketRow.status,
      priority: info.ticketRow.priority,
      assignedTeamId: info.ticketRow.assignedTeamId,
      assignedSubTeamId: info.ticketRow.assignedSubTeamId,
      rejectionReason: info.ticketRow.rejectionReason,
      approvedAt: info.ticketRow.approvedAt,
      resolvedAt: info.ticketRow.resolvedAt,
      closedAt: info.ticketRow.closedAt,
      createdAt: info.ticketRow.createdAt,
      updatedAt: info.ticketRow.updatedAt,
      serviceName: info.serviceName,
      topicTitle: info.topicTitle,
      requiresApproval: info.requiresApproval,
      teamName: info.teamName,
      subTeamName: info.subTeamName,
      subDepartmentName: info.subDepartmentName,
      departmentName: info.departmentName,
      organizationName: info.organizationName,
    },
    requester: requesterRows[0] ?? {
      id: info.ticketRow.requesterUserId,
      name: "Pemohon",
      email: "",
    },
    approver: approverRows[0] ?? null,
    assignees: assigneesRows,
    initialAttachments,
    chats: chatsRows.map((c) => ({
      ...c,
      attachments: attachmentsByChatId.get(c.ticketChatId) ?? [],
    })),
    activities: activitiesRows,
    eligibleExecutioners: eligibleExecutionersRows,
    permissions,
  };
}
