import { desc, eq, inArray } from "drizzle-orm";
import { Plus, Search, Ticket } from "lucide-react";
import { Form, Link, useNavigate } from "react-router";
import type { Route } from "./+types/index";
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
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/components/ui/empty";
import { Input } from "~/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "~/components/ui/tabs";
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
import { requireUser } from "~/lib/auth.server";
import { formatRelativeTime } from "~/lib/format";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Tiket Saya — Portal Layanan PLN 2" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const ctx = await requireUser(request);
  const url = new URL(request.url);
  const tab = url.searchParams.get("tab") ?? "all";
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();

  const rows = await db
    .select({
      ticketId: ticketsTable.ticketId,
      ticketNumber: ticketsTable.ticketNumber,
      title: ticketsTable.title,
      status: ticketsTable.status,
      priority: ticketsTable.priority,
      createdAt: ticketsTable.createdAt,
      updatedAt: ticketsTable.updatedAt,
      serviceName: catalogApplicationServicesTable.name,
      topicTitle: catalogHelpTopicsTable.title,
      teamName: orgTeamsTable.name,
      subTeamName: orgSubTeamsTable.name,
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
    .where(eq(ticketsTable.requesterUserId, ctx.user.id))
    .orderBy(desc(ticketsTable.createdAt));

  const ticketIds = rows.map((r) => r.ticketId);
  const assigneeRows =
    ticketIds.length > 0
      ? await db
          .select({
            ticketId: ticketAssignmentsTable.ticketId,
            name: authUsersTable.name,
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
          .where(inArray(ticketAssignmentsTable.ticketId, ticketIds))
      : [];

  const assigneesMap = new Map<string, string[]>();
  for (const a of assigneeRows) {
    const arr = assigneesMap.get(a.ticketId) ?? [];
    arr.push(a.name);
    assigneesMap.set(a.ticketId, arr);
  }

  const counts = {
    all: rows.length,
    pending_approval: rows.filter((r) => r.status === "pending_approval").length,
    active: rows.filter((r) => r.status === "open" || r.status === "in_progress")
      .length,
    resolved: rows.filter((r) => r.status === "resolved").length,
    closed: rows.filter((r) => r.status === "closed").length,
    rejected: rows.filter((r) => r.status === "rejected").length,
  };

  const filtered = rows.filter((row) => {
    if (tab === "pending_approval" && row.status !== "pending_approval") {
      return false;
    }
    if (
      tab === "active" &&
      row.status !== "open" &&
      row.status !== "in_progress"
    ) {
      return false;
    }
    if (tab === "resolved" && row.status !== "resolved") {
      return false;
    }
    if (tab === "closed" && row.status !== "closed") {
      return false;
    }
    if (tab === "rejected" && row.status !== "rejected") {
      return false;
    }
    if (q) {
      const hay = `${row.ticketNumber} ${row.title} ${row.serviceName} ${row.topicTitle}`.toLowerCase();
      if (!hay.includes(q)) {
        return false;
      }
    }
    return true;
  });

  return {
    tab,
    q: url.searchParams.get("q") ?? "",
    counts,
    tickets: filtered.map((r) => ({
      ...r,
      assignees: assigneesMap.get(r.ticketId) ?? [],
    })),
  };
}

export default function PortalIndex({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();

  function handleTabChange(nextTab: string) {
    const params = new URLSearchParams();
    if (nextTab !== "all") {
      params.set("tab", nextTab);
    }
    if (loaderData.q) {
      params.set("q", loaderData.q);
    }
    const qs = params.toString();
    navigate(qs ? `/portal?${qs}` : "/portal");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">Tiket Saya</h1>
          <p className="text-sm text-muted-foreground">
            Pantau status permohonan layanan, persetujuan atasan, dan balasan tim operasional.
          </p>
        </div>

        <Button render={<Link to="/portal/new" />} nativeButton={false}>
          <Plus data-icon="inline-start" />
          Buat Tiket Baru
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Menunggu Persetujuan</CardDescription>
            <CardTitle className="text-2xl">
              {loaderData.counts.pending_approval}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Dalam Proses</CardDescription>
            <CardTitle className="text-2xl">{loaderData.counts.active}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Perlu Konfirmasi</CardDescription>
            <CardTitle className="text-2xl">
              {loaderData.counts.resolved}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Selesai & Ditutup</CardDescription>
            <CardTitle className="text-2xl">
              {loaderData.counts.closed}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={loaderData.tab} onValueChange={handleTabChange}>
          <TabsList className="flex-wrap">
            <TabsTrigger value="all">
              Semua ({loaderData.counts.all})
            </TabsTrigger>
            <TabsTrigger value="pending_approval">
              Persetujuan ({loaderData.counts.pending_approval})
            </TabsTrigger>
            <TabsTrigger value="active">
              Aktif ({loaderData.counts.active})
            </TabsTrigger>
            <TabsTrigger value="resolved">
              Konfirmasi ({loaderData.counts.resolved})
            </TabsTrigger>
            <TabsTrigger value="closed">
              Ditutup ({loaderData.counts.closed})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <Form method="get" className="flex items-center gap-2">
          {loaderData.tab !== "all" ? (
            <input type="hidden" name="tab" value={loaderData.tab} />
          ) : null}
          <Input
            name="q"
            defaultValue={loaderData.q}
            placeholder="Cari nomor atau judul tiket..."
            className="w-full sm:w-64"
          />
          <Button type="submit" variant="outline" size="icon" aria-label="Cari">
            <Search />
          </Button>
        </Form>
      </div>

      {loaderData.tickets.length === 0 ? (
        <Card>
          <CardContent className="py-10">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Ticket />
                </EmptyMedia>
                <EmptyTitle>Belum ada tiket</EmptyTitle>
                <EmptyDescription>
                  Buat tiket baru untuk mengajukan perubahan data, penambahan user, atau pelaporan kendala layanan.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button render={<Link to="/portal/new" />} nativeButton={false}>
                  <Plus data-icon="inline-start" />
                  Buat Tiket Pertama
                </Button>
              </EmptyContent>
            </Empty>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {loaderData.tickets.map((t) => (
            <Link
              key={t.ticketId}
              to={`/portal/tickets/${t.ticketId}`}
              className="block rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card className="transition-colors hover:bg-muted/40">
                <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="font-mono text-xs">
                        {t.ticketNumber}
                      </Badge>
                      <TicketStatusBadge status={t.status} />
                      <TicketPriorityBadge priority={t.priority} />
                    </div>
                    <h2 className="truncate text-base font-semibold text-foreground">
                      {t.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>{t.serviceName}</span>
                      <span>•</span>
                      <span>{t.topicTitle}</span>
                      <span>•</span>
                      <span>
                        {t.subTeamName
                          ? `${t.teamName} (${t.subTeamName})`
                          : t.teamName}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-1 text-xs text-muted-foreground sm:items-end">
                    <span>
                      {t.assignees.length > 0
                        ? `PIC: ${t.assignees.join(", ")}`
                        : "Belum ada PIC"}
                    </span>
                    <span>Diperbarui {formatRelativeTime(t.updatedAt)}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
