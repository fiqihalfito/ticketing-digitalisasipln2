import { and, eq, inArray } from "drizzle-orm";
import { data, redirect } from "react-router";
import { db } from "~/db";
import {
  authAccountsTable,
  authUsersTable,
  catalogHelpTopicsTable,
  orgDepartementsTable,
  orgSubDepartmentsTable,
  orgSubTeamsTable,
  orgTeamLeadersTable,
  orgTeamMembersTable,
  orgTeamsTable,
} from "~/db/schema";
import { verifyPassword } from "./password.server";
import { getSessionUserId } from "./session.server";

export interface TeamMembershipInfo {
  orgTeamMemberId: string;
  orgTeamId: string;
  teamName: string;
  orgSubTeamId: string | null;
  subTeamName: string | null;
  orgSubDepartmentId: string;
  roleMember: "requester" | "executioner";
}

export interface LeaderTeamInfo {
  orgTeamLeaderId: string;
  orgTeamId: string;
  teamName: string;
  orgSubDepartmentId: string;
  isOperationalTeam: boolean;
  hasRequesterMembers: boolean;
}

export interface UserContext {
  user: {
    id: string;
    name: string;
    email: string;
    role: string | null;
    image: string | null;
    banned: boolean;
  };
  isAdmin: boolean;
  memberships: TeamMembershipInfo[];
  leaderTeams: LeaderTeamInfo[];
  leaderTeamIds: string[];
  headedSubDepartments: Array<{ orgSubDepartmentId: string; name: string }>;
  headedDepartments: Array<{ orgDepartementId: string; name: string }>;
  isExecutioner: boolean;
  isOperationalLeader: boolean;
  isRequesterApprover: boolean;
  isHead: boolean;
  canAccessDesk: boolean;
  defaultHomePath: "/desk" | "/portal";
}

export async function getUserContext(
  userId: string
): Promise<UserContext | null> {
  const userRows = await db
    .select({
      id: authUsersTable.id,
      name: authUsersTable.name,
      email: authUsersTable.email,
      role: authUsersTable.role,
      image: authUsersTable.image,
      banned: authUsersTable.banned,
    })
    .from(authUsersTable)
    .where(eq(authUsersTable.id, userId))
    .limit(1);

  const user = userRows[0];
  if (!user || user.banned) {
    return null;
  }

  const [membershipsRows, leaderRows, headedSubDepts, headedDepts] =
    await Promise.all([
      db
        .select({
          orgTeamMemberId: orgTeamMembersTable.orgTeamMemberId,
          orgTeamId: orgTeamMembersTable.orgTeamId,
          teamName: orgTeamsTable.name,
          orgSubTeamId: orgTeamMembersTable.orgSubTeamId,
          subTeamName: orgSubTeamsTable.name,
          orgSubDepartmentId: orgTeamsTable.orgSubDepartmentId,
          roleMember: orgTeamMembersTable.roleMember,
        })
        .from(orgTeamMembersTable)
        .innerJoin(
          orgTeamsTable,
          eq(orgTeamMembersTable.orgTeamId, orgTeamsTable.orgTeamId)
        )
        .leftJoin(
          orgSubTeamsTable,
          eq(orgTeamMembersTable.orgSubTeamId, orgSubTeamsTable.orgSubTeamId)
        )
        .where(eq(orgTeamMembersTable.authUserId, user.id)),

      db
        .select({
          orgTeamLeaderId: orgTeamLeadersTable.orgTeamLeaderId,
          orgTeamId: orgTeamLeadersTable.orgTeamId,
          teamName: orgTeamsTable.name,
          orgSubDepartmentId: orgTeamsTable.orgSubDepartmentId,
        })
        .from(orgTeamLeadersTable)
        .innerJoin(
          orgTeamsTable,
          eq(orgTeamLeadersTable.orgTeamId, orgTeamsTable.orgTeamId)
        )
        .where(eq(orgTeamLeadersTable.authUserId, user.id)),

      db
        .select({
          orgSubDepartmentId: orgSubDepartmentsTable.orgSubDepartmentId,
          name: orgSubDepartmentsTable.name,
        })
        .from(orgSubDepartmentsTable)
        .where(eq(orgSubDepartmentsTable.authUserId, user.id)),

      db
        .select({
          orgDepartementId: orgDepartementsTable.orgDepartementId,
          name: orgDepartementsTable.name,
        })
        .from(orgDepartementsTable)
        .where(eq(orgDepartementsTable.authUserId, user.id)),
    ]);

  const ledTeamIds = leaderRows.map((l) => l.orgTeamId);
  let teamMembersByLedTeam: Array<{
    orgTeamId: string;
    roleMember: "requester" | "executioner";
  }> = [];
  let topicsByLedTeam: Array<{ orgTeamId: string }> = [];

  if (ledTeamIds.length > 0) {
    [teamMembersByLedTeam, topicsByLedTeam] = await Promise.all([
      db
        .select({
          orgTeamId: orgTeamMembersTable.orgTeamId,
          roleMember: orgTeamMembersTable.roleMember,
        })
        .from(orgTeamMembersTable)
        .where(inArray(orgTeamMembersTable.orgTeamId, ledTeamIds)),
      db
        .select({
          orgTeamId: catalogHelpTopicsTable.orgTeamId,
        })
        .from(catalogHelpTopicsTable)
        .where(inArray(catalogHelpTopicsTable.orgTeamId, ledTeamIds)),
    ]);
  }

  const leaderTeams: LeaderTeamInfo[] = leaderRows.map((leader) => {
    const members = teamMembersByLedTeam.filter(
      (m) => m.orgTeamId === leader.orgTeamId
    );
    const hasExecutioners = members.some((m) => m.roleMember === "executioner");
    const hasRequesters = members.some((m) => m.roleMember === "requester");
    const hasTopics = topicsByLedTeam.some(
      (t) => t.orgTeamId === leader.orgTeamId
    );
    return {
      ...leader,
      isOperationalTeam: hasExecutioners || hasTopics,
      hasRequesterMembers: hasRequesters,
    };
  });

  const isAdmin = user.role === "admin";
  const isExecutioner = membershipsRows.some(
    (m) => m.roleMember === "executioner"
  );
  const isOperationalLeader = leaderTeams.some((l) => l.isOperationalTeam);
  const isRequesterApprover = leaderTeams.some((l) => l.hasRequesterMembers);
  const isHead = headedSubDepts.length > 0 || headedDepts.length > 0;
  const canAccessDesk =
    isAdmin || isExecutioner || isOperationalLeader || isHead;

  return {
    user,
    isAdmin,
    memberships: membershipsRows,
    leaderTeams,
    leaderTeamIds: ledTeamIds,
    headedSubDepartments: headedSubDepts,
    headedDepartments: headedDepts,
    isExecutioner,
    isOperationalLeader,
    isRequesterApprover,
    isHead,
    canAccessDesk,
    defaultHomePath: canAccessDesk ? "/desk" : "/portal",
  };
}

export async function getOptionalUser(
  request: Request
): Promise<UserContext | null> {
  const userId = await getSessionUserId(request);
  if (!userId) {
    return null;
  }
  return getUserContext(userId);
}

export async function requireUser(request: Request): Promise<UserContext> {
  const ctx = await getOptionalUser(request);
  if (!ctx) {
    const url = new URL(request.url);
    const redirectTo = `${url.pathname}${url.search}`;
    throw redirect(
      `/login?redirectTo=${encodeURIComponent(redirectTo || "/")}`
    );
  }
  return ctx;
}

export async function requireDeskAccess(
  request: Request
): Promise<UserContext> {
  const ctx = await requireUser(request);
  if (!ctx.canAccessDesk) {
    throw data(
      "Akses ditolak: halaman ini khusus untuk tim operasional dan manajemen.",
      { status: 403 }
    );
  }
  return ctx;
}

export async function requireAdmin(request: Request): Promise<UserContext> {
  const ctx = await requireUser(request);
  if (!ctx.isAdmin) {
    throw data(
      "Akses ditolak: halaman ini hanya dapat diakses oleh Administrator.",
      { status: 403 }
    );
  }
  return ctx;
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<
  | { ok: true; userId: string }
  | { ok: false; error: string }
> {
  const normalizedEmail = email.trim().toLowerCase();
  const userRows = await db
    .select({
      id: authUsersTable.id,
      banned: authUsersTable.banned,
      banReason: authUsersTable.banReason,
    })
    .from(authUsersTable)
    .where(eq(authUsersTable.email, normalizedEmail))
    .limit(1);

  const user = userRows[0];
  if (!user) {
    return { ok: false, error: "Email atau password salah." };
  }

  if (user.banned) {
    return {
      ok: false,
      error: user.banReason
        ? `Akun Anda dinonaktifkan: ${user.banReason}`
        : "Akun Anda sedang dinonaktifkan. Hubungi Administrator.",
    };
  }

  const accRows = await db
    .select({ password: authAccountsTable.password })
    .from(authAccountsTable)
    .where(
      and(
        eq(authAccountsTable.authUserId, user.id),
        eq(authAccountsTable.providerId, "credential")
      )
    )
    .limit(1);

  const storedHash = accRows[0]?.password;
  if (!storedHash || !verifyPassword(password, storedHash)) {
    return { ok: false, error: "Email atau password salah." };
  }

  return { ok: true, userId: user.id };
}
