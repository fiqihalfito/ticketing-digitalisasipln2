import type { UserContext } from "./auth.server";

export interface TicketAccessTarget {
  ticketId: string;
  requesterUserId: string;
  assignedTeamId: string;
  assignedSubTeamId: string | null;
  assignedSubDepartmentId: string;
  assignedDepartmentId: string;
  requesterTeamIds: string[];
  requesterSubDepartmentIds: string[];
  requesterDepartmentIds: string[];
  assignedMemberUserIds: string[];
  status:
    | "pending_approval"
    | "open"
    | "in_progress"
    | "resolved"
    | "closed"
    | "rejected";
}

export interface TicketPermissions {
  canView: boolean;
  canApprove: boolean;
  canAssign: boolean;
  canSelfAssign: boolean;
  canChangeOperationalStatus: boolean;
  canChangePriority: boolean;
  canConfirmOrReopen: boolean;
  canViewInternalNotes: boolean;
  canWriteInternalNote: boolean;
  canPostPublicChat: boolean;
}

export function canViewTicket(
  ctx: UserContext,
  ticket: TicketAccessTarget
): boolean {
  if (ctx.isAdmin) {
    return true;
  }
  if (ticket.requesterUserId === ctx.user.id) {
    return true;
  }
  if (
    ticket.requesterTeamIds.some((tid) => ctx.leaderTeamIds.includes(tid))
  ) {
    return true;
  }
  if (ctx.leaderTeamIds.includes(ticket.assignedTeamId)) {
    return true;
  }
  if (
    ctx.memberships.some(
      (m) =>
        m.roleMember === "executioner" &&
        m.orgTeamId === ticket.assignedTeamId
    )
  ) {
    return true;
  }
  if (ticket.assignedMemberUserIds.includes(ctx.user.id)) {
    return true;
  }
  const headedSubIds = ctx.headedSubDepartments.map(
    (s) => s.orgSubDepartmentId
  );
  if (
    headedSubIds.includes(ticket.assignedSubDepartmentId) ||
    ticket.requesterSubDepartmentIds.some((id) => headedSubIds.includes(id))
  ) {
    return true;
  }
  const headedDeptIds = ctx.headedDepartments.map((d) => d.orgDepartementId);
  if (
    headedDeptIds.includes(ticket.assignedDepartmentId) ||
    ticket.requesterDepartmentIds.some((id) => headedDeptIds.includes(id))
  ) {
    return true;
  }
  return false;
}

export function canApproveTicket(
  ctx: UserContext,
  ticket: TicketAccessTarget
): boolean {
  if (ticket.status !== "pending_approval") {
    return false;
  }
  if (ctx.isAdmin) {
    return true;
  }
  if (ticket.requesterTeamIds.some((tid) => ctx.leaderTeamIds.includes(tid))) {
    return true;
  }
  // Fallback if requester does not belong to any team with a team leader
  if (
    ticket.requesterTeamIds.length === 0 &&
    ctx.headedSubDepartments.some((s) =>
      ticket.requesterSubDepartmentIds.includes(s.orgSubDepartmentId)
    )
  ) {
    return true;
  }
  return false;
}

export function canAssignTicket(
  ctx: UserContext,
  ticket: TicketAccessTarget
): boolean {
  if (
    ticket.status === "pending_approval" ||
    ticket.status === "rejected" ||
    ticket.status === "closed"
  ) {
    return false;
  }
  if (ctx.isAdmin) {
    return true;
  }
  return ctx.leaderTeamIds.includes(ticket.assignedTeamId);
}

export function canSelfAssignTicket(
  ctx: UserContext,
  ticket: TicketAccessTarget
): boolean {
  if (ticket.status !== "open" && ticket.status !== "in_progress") {
    return false;
  }
  if (ticket.assignedMemberUserIds.includes(ctx.user.id)) {
    return false;
  }
  return ctx.memberships.some(
    (m) =>
      m.roleMember === "executioner" &&
      m.orgTeamId === ticket.assignedTeamId &&
      (!ticket.assignedSubTeamId ||
        m.orgSubTeamId === ticket.assignedSubTeamId)
  );
}

export function canChangeOperationalStatus(
  ctx: UserContext,
  ticket: TicketAccessTarget
): boolean {
  if (
    ticket.status === "pending_approval" ||
    ticket.status === "rejected"
  ) {
    return false;
  }
  if (ctx.isAdmin) {
    return true;
  }
  if (ctx.leaderTeamIds.includes(ticket.assignedTeamId)) {
    return true;
  }
  return ticket.assignedMemberUserIds.includes(ctx.user.id);
}

export function canChangePriority(
  ctx: UserContext,
  ticket: TicketAccessTarget
): boolean {
  if (ticket.status === "closed" || ticket.status === "rejected") {
    return false;
  }
  if (ctx.isAdmin) {
    return true;
  }
  return (
    ctx.leaderTeamIds.includes(ticket.assignedTeamId) ||
    ticket.assignedMemberUserIds.includes(ctx.user.id)
  );
}

export function canConfirmOrReopenTicket(
  ctx: UserContext,
  ticket: TicketAccessTarget
): boolean {
  if (ticket.status !== "resolved") {
    return false;
  }
  return ctx.isAdmin || ticket.requesterUserId === ctx.user.id;
}

export function canViewInternalNotes(
  ctx: UserContext,
  ticket: TicketAccessTarget
): boolean {
  if (ctx.isAdmin) {
    return true;
  }
  if (ctx.leaderTeamIds.includes(ticket.assignedTeamId)) {
    return true;
  }
  if (
    ctx.memberships.some(
      (m) =>
        m.roleMember === "executioner" &&
        m.orgTeamId === ticket.assignedTeamId
    )
  ) {
    return true;
  }
  if (
    ctx.headedSubDepartments.some(
      (s) => s.orgSubDepartmentId === ticket.assignedSubDepartmentId
    ) ||
    ctx.headedDepartments.some(
      (d) => d.orgDepartementId === ticket.assignedDepartmentId
    )
  ) {
    return true;
  }
  return false;
}

export function canWriteInternalNote(
  ctx: UserContext,
  ticket: TicketAccessTarget
): boolean {
  if (ctx.isAdmin) {
    return true;
  }
  if (ctx.leaderTeamIds.includes(ticket.assignedTeamId)) {
    return true;
  }
  return (
    ctx.memberships.some(
      (m) =>
        m.roleMember === "executioner" &&
        m.orgTeamId === ticket.assignedTeamId
    ) || ticket.assignedMemberUserIds.includes(ctx.user.id)
  );
}

export function getTicketPermissions(
  ctx: UserContext,
  ticket: TicketAccessTarget
): TicketPermissions {
  const view = canViewTicket(ctx, ticket);
  return {
    canView: view,
    canApprove: canApproveTicket(ctx, ticket),
    canAssign: canAssignTicket(ctx, ticket),
    canSelfAssign: canSelfAssignTicket(ctx, ticket),
    canChangeOperationalStatus: canChangeOperationalStatus(ctx, ticket),
    canChangePriority: canChangePriority(ctx, ticket),
    canConfirmOrReopen: canConfirmOrReopenTicket(ctx, ticket),
    canViewInternalNotes: canViewInternalNotes(ctx, ticket),
    canWriteInternalNote: canWriteInternalNote(ctx, ticket),
    canPostPublicChat:
      view && ticket.status !== "rejected" && ticket.status !== "closed",
  };
}
