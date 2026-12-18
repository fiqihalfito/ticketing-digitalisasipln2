import { and, desc, eq, inArray } from "drizzle-orm";
import { ArrowRight, Inbox } from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/dashboard";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/components/ui/empty";
import { Progress } from "~/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { db } from "~/db";
import {
  authUsersTable,
  catalogApplicationServicesTable,
  catalogHelpTopicsTable,
  orgSubTeamsTable,
  orgTeamMembersTable,
  orgTeamsTable,
  ticketAssignmentsTable,
  ticketsTable,
} from "~/db/schema";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "~/features/tickets/components/ticket-badges";
import { requireDeskAccess } from "~/lib/auth.server";
import { getDeskScopeCondition } from "~/lib/desk-scope.server";
import { formatRelativeTime } from "~/lib/format";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Dashboard Operasional — PLN 2 Desk" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const ctx = await requireDeskAccess(request);
  const scope = await getDeskScopeCondition(ctx);

  const tickets = await db
    .select({
      ticketId: ticketsTable.ticketId,
      ticketNumber: ticketsTable.ticketNumber,
      title: ticketsTable.title,
      status: ticketsTable.status,
      priority: ticketsTable.priority,
      createdAt: ticketsTable.createdAt,
      serviceName: catalogApplicationServicesTable.name,
      topicTitle: catalogHelpTopicsTable.title,
      teamName: orgTeamsTable.name,
      subTeamName: orgSubTeamsTable.name,
      requesterName: authUsersTable.name,
    })
    .from(ticketsTable)
    .innerJoin(
      authUsersTable,
      eq(ticketsTable.requesterUserId, authUsersTable.id)
    )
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
    .where(scope)
    .orderBy(desc(ticketsTable.createdAt));

  const ticketIds = tickets.map((t) => t.ticketId);
  const assignments =
    ticketIds.length > 0
      ? await db
          .select({
            ticketId: ticketAssignmentsTable.ticketId,
            memberId: orgTeamMembersTable.orgTeamMemberId,
            name: authUsersTable.name,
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
          .where(inArray(ticketAssignmentsTable.ticketId, ticketIds))
      : [];

  const assignedTicketSet = new Set(assignments.map((a) => a.ticketId));
  const ticketStatusMap = new Map(tickets.map((t) => [t.ticketId, t.status]));

  const kpi = {
    openUnassigned: tickets.filter(
      (t) => t.status === "open" && !assignedTicketSet.has(t.ticketId)
    ).length,
    openTotal: tickets.filter((t) => t.status === "open").length,
    inProgress: tickets.filter((t) => t.status === "in_progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
    closed: tickets.filter((t) => t.status === "closed").length,
  };

  const subTeamCountsMap = new Map<string, number>();
  const serviceCountsMap = new Map<string, number>();
  for (const t of tickets) {
    if (t.status === "pending_approval" || t.status === "rejected") {
      continue;
    }
    const subKey = t.subTeamName || "Umum";
    subTeamCountsMap.set(subKey, (subTeamCountsMap.get(subKey) ?? 0) + 1);
    serviceCountsMap.set(
      t.serviceName,
      (serviceCountsMap.get(t.serviceName) ?? 0) + 1
    );
  }

  const executioners = await db
    .select({
      memberId: orgTeamMembersTable.orgTeamMemberId,
      name: authUsersTable.name,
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
        eq(orgTeamMembersTable.roleMember, "executioner"),
        eq(authUsersTable.banned, false)
      )
    )
    .orderBy(orgSubTeamsTable.name, authUsersTable.name);

  const workloadMap = new Map<
    string,
    { active: number; resolved: number; total: number }
  >();
  for (const a of assignments) {
    const st = ticketStatusMap.get(a.ticketId);
    const cur = workloadMap.get(a.memberId) ?? {
      active: 0,
      resolved: 0,
      total: 0,
    };
    cur.total += 1;
    if (st === "open" || st === "in_progress") {
      cur.active += 1;
    } else if (st === "resolved" || st === "closed") {
      cur.resolved += 1;
    }
    workloadMap.set(a.memberId, cur);
  }

  const workload = executioners.map((e) => ({
    ...e,
    ...(workloadMap.get(e.memberId) ?? { active: 0, resolved: 0, total: 0 }),
  }));

  const recentOpen = tickets
    .filter((t) => t.status === "open" || t.status === "in_progress")
    .slice(0, 6);

  return {
    userName: ctx.user.name,
    kpi,
    subTeamBreakdown: Array.from(subTeamCountsMap.entries()).map(
      ([name, total]) => ({ name, total })
    ),
    serviceBreakdown: Array.from(serviceCountsMap.entries()).map(
      ([name, total]) => ({ name, total })
    ),
    workload,
    recentOpen,
  };
}

export default function DeskDashboardPage({
  loaderData,
}: Route.ComponentProps) {
  const maxServiceTotal = Math.max(
    1,
    ...loaderData.serviceBreakdown.map((s) => s.total)
  );
  const maxSubTeamTotal = Math.max(
    1,
    ...loaderData.subTeamBreakdown.map((s) => s.total)
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">
            Dashboard Operasional
          </h1>
          <p className="text-sm text-muted-foreground">
            Ringkasan antrean tiket masuk, distribusi sub-tim, dan beban kerja executioner.
          </p>
        </div>

        <Button render={<Link to="/desk/tickets" />} nativeButton={false}>
          Buka Antrean Tiket
          <ArrowRight data-icon="inline-end" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Open (Belum Diambil)</CardDescription>
            <CardTitle className="text-3xl">
              {loaderData.kpi.openUnassigned}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Total Open: {loaderData.kpi.openTotal} tiket
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Sedang Dikerjakan</CardDescription>
            <CardTitle className="text-3xl">
              {loaderData.kpi.inProgress}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Tiket aktif dalam eksekusi
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Menunggu Konfirmasi</CardDescription>
            <CardTitle className="text-3xl">{loaderData.kpi.resolved}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Selesai oleh tim, tunggu user
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Ditutup</CardDescription>
            <CardTitle className="text-3xl">{loaderData.kpi.closed}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Tiket selesai terkonfirmasi
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Distribusi Sub-Tim</CardTitle>
            <CardDescription>
              Volume tiket operasional per sub-tim keahlian (DBA, DEVOPS).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {loaderData.subTeamBreakdown.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada data.</p>
            ) : (
              loaderData.subTeamBreakdown.map((item) => (
                <div key={item.name} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-muted-foreground">
                      {item.total} tiket
                    </span>
                  </div>
                  <Progress
                    value={Math.round((item.total / maxSubTeamTotal) * 100)}
                  />
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Distribusi Layanan</CardTitle>
            <CardDescription>
              Jumlah tiket operasional berdasarkan aplikasi layanan.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {loaderData.serviceBreakdown.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada data.</p>
            ) : (
              loaderData.serviceBreakdown.map((item) => (
                <div key={item.name} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-muted-foreground">
                      {item.total} tiket
                    </span>
                  </div>
                  <Progress
                    value={Math.round((item.total / maxServiceTotal) * 100)}
                  />
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tiket Aktif Terbaru</CardTitle>
            <CardDescription>
              Antrean open & in-progress yang membutuhkan tindak lanjut.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loaderData.recentOpen.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Inbox />
                  </EmptyMedia>
                  <EmptyTitle>Antrean bersih</EmptyTitle>
                  <EmptyDescription>
                    Tidak ada tiket open atau in-progress saat ini.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <div className="flex flex-col gap-3">
                {loaderData.recentOpen.map((t) => (
                  <Link
                    key={t.ticketId}
                    to={`/desk/tickets/${t.ticketId}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline" className="font-mono text-xs">
                          {t.ticketNumber}
                        </Badge>
                        <TicketStatusBadge status={t.status} />
                        <TicketPriorityBadge priority={t.priority} />
                      </div>
                      <span className="truncate text-sm font-medium">
                        {t.title}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {t.serviceName} • {t.subTeamName || t.teamName} • Oleh{" "}
                        {t.requesterName}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatRelativeTime(t.createdAt)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Beban Kerja Executioner</CardTitle>
            <CardDescription>
              Distribusi tiket aktif dan selesai pada anggota tim operasional.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Sub-Tim</TableHead>
                  <TableHead className="text-right">Aktif</TableHead>
                  <TableHead className="text-right">Selesai</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loaderData.workload.map((w) => (
                  <TableRow key={w.memberId}>
                    <TableCell className="font-medium">{w.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{w.subTeamName || "-"}</Badge>
                    </TableCell>
                    <TableCell className="text-right">{w.active}</TableCell>
                    <TableCell className="text-right">{w.resolved}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
