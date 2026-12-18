import { eq, inArray, or, type SQL } from "drizzle-orm";
import { db } from "~/db";
import {
  catalogApplicationServicesTable,
  catalogHelpTopicsTable,
  orgDepartementsTable,
  orgSubDepartmentsTable,
  orgSubTeamsTable,
  orgTeamsTable,
  ticketAssignmentsTable,
  ticketsTable,
} from "~/db/schema";
import type { UserContext } from "./auth.server";

export async function getDeskScopeCondition(
  ctx: UserContext
): Promise<SQL | undefined> {
  if (ctx.isAdmin) {
    return undefined;
  }

  const conditions: SQL[] = [];

  const memberTeamIds = ctx.memberships
    .filter((m) => m.roleMember === "executioner")
    .map((m) => m.orgTeamId);
  const allTeamIds = Array.from(
    new Set([...ctx.leaderTeamIds, ...memberTeamIds])
  );

  if (allTeamIds.length > 0) {
    conditions.push(inArray(ticketsTable.assignedTeamId, allTeamIds));
  }

  const memberIds = ctx.memberships.map((m) => m.orgTeamMemberId);
  if (memberIds.length > 0) {
    const myAssigned = await db
      .select({ ticketId: ticketAssignmentsTable.ticketId })
      .from(ticketAssignmentsTable)
      .where(inArray(ticketAssignmentsTable.assigneeMemberId, memberIds));
    const myTicketIds = myAssigned.map((r) => r.ticketId);
    if (myTicketIds.length > 0) {
      conditions.push(inArray(ticketsTable.ticketId, myTicketIds));
    }
  }

  const headedSubIds = ctx.headedSubDepartments.map(
    (s) => s.orgSubDepartmentId
  );
  const headedDeptIds = ctx.headedDepartments.map((d) => d.orgDepartementId);

  if (headedSubIds.length > 0 || headedDeptIds.length > 0) {
    const teamRows = await db
      .select({ orgTeamId: orgTeamsTable.orgTeamId })
      .from(orgTeamsTable)
      .innerJoin(
        orgSubDepartmentsTable,
        eq(
          orgTeamsTable.orgSubDepartmentId,
          orgSubDepartmentsTable.orgSubDepartmentId
        )
      )
      .where(
        headedSubIds.length > 0 && headedDeptIds.length > 0
          ? or(
              inArray(orgSubDepartmentsTable.orgSubDepartmentId, headedSubIds),
              inArray(orgSubDepartmentsTable.orgDepartementId, headedDeptIds)
            )
          : headedSubIds.length > 0
            ? inArray(orgSubDepartmentsTable.orgSubDepartmentId, headedSubIds)
            : inArray(orgSubDepartmentsTable.orgDepartementId, headedDeptIds)
      );

    const headedTeamIds = teamRows.map((t) => t.orgTeamId);
    if (headedTeamIds.length > 0) {
      conditions.push(inArray(ticketsTable.assignedTeamId, headedTeamIds));
    }
  }

  if (conditions.length === 0) {
    return eq(ticketsTable.requesterUserId, ctx.user.id);
  }
  return conditions.length === 1 ? conditions[0] : or(...conditions);
}

export async function getDeskFilterOptions() {
  const [services, subTeams] = await Promise.all([
    db
      .select({
        id: catalogApplicationServicesTable.catalogApplicationServiceId,
        name: catalogApplicationServicesTable.name,
      })
      .from(catalogApplicationServicesTable)
      .orderBy(catalogApplicationServicesTable.name),
    db
      .select({
        id: orgSubTeamsTable.orgSubTeamId,
        name: orgSubTeamsTable.name,
        teamName: orgTeamsTable.name,
      })
      .from(orgSubTeamsTable)
      .innerJoin(orgTeamsTable, eq(orgSubTeamsTable.orgTeamId, orgTeamsTable.orgTeamId))
      .orderBy(orgSubTeamsTable.name),
  ]);
  return { services, subTeams };
}

export {
  catalogHelpTopicsTable,
  orgDepartementsTable,
};
