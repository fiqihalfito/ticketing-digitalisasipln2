import * as React from "react";
import { and, desc, eq, inArray } from "drizzle-orm";
import { Hand, Inbox, Search, UserPlus } from "lucide-react";
import { data, Form, Link, useFetcher, useNavigate } from "react-router";
import type { Route } from "./+types/tickets";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Checkbox } from "~/components/ui/checkbox";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/components/ui/empty";
import { Input } from "~/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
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
import { requireDeskAccess } from "~/lib/auth.server";
import {
  getDeskFilterOptions,
  getDeskScopeCondition,
} from "~/lib/desk-scope.server";
import { formatRelativeTime } from "~/lib/format";
import {
  addSingleAssignee,
  selfAssignTicket,
  updateTicketStatus,
} from "~/lib/tickets.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Antrean Tiket — PLN 2 Desk" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const ctx = await requireDeskAccess(request);
  const url = new URL(request.url);
  const tab = url.searchParams.get("tab") ?? "team";
  const serviceId = url.searchParams.get("serviceId") ?? "";
  const subTeamId = url.searchParams.get("subTeamId") ?? "";
  const statusFilter = url.searchParams.get("status") ?? "";
  const priorityFilter = url.searchParams.get("priority") ?? "";
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();

  const [scope, filterOptions, executioners] = await Promise.all([
    getDeskScopeCondition(ctx),
    getDeskFilterOptions(),
    ctx.isAdmin || ctx.isOperationalLeader
      ? db
          .select({
            orgTeamMemberId: orgTeamMembersTable.orgTeamMemberId,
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
          .orderBy(orgSubTeamsTable.name, authUsersTable.name)
      : Promise.resolve([]),
  ]);

  const rows = await db
    .select({
      ticketId: ticketsTable.ticketId,
      ticketNumber: ticketsTable.ticketNumber,
      title: ticketsTable.title,
      status: ticketsTable.status,
      priority: ticketsTable.priority,
      assignedTeamId: ticketsTable.assignedTeamId,
      assignedSubTeamId: ticketsTable.assignedSubTeamId,
      createdAt: ticketsTable.createdAt,
      updatedAt: ticketsTable.updatedAt,
      serviceId: catalogApplicationServicesTable.catalogApplicationServiceId,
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

  const ticketIds = rows.map((r) => r.ticketId);
  const assigneesRows =
    ticketIds.length > 0
      ? await db
          .select({
            ticketId: ticketAssignmentsTable.ticketId,
            userId: authUsersTable.id,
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

  const assigneesByTicket = new Map<
    string,
    Array<{ userId: string; name: string }>
  >();
  for (const a of assigneesRows) {
    const list = assigneesByTicket.get(a.ticketId) ?? [];
    list.push({ userId: a.userId, name: a.name });
    assigneesByTicket.set(a.ticketId, list);
  }

  const enriched = rows.map((r) => {
    const assignees = assigneesByTicket.get(r.ticketId) ?? [];
    const assignedToMe = assignees.some((a) => a.userId === ctx.user.id);
    const canSelfAssign =
      (r.status === "open" || r.status === "in_progress") &&
      !assignedToMe &&
      ctx.memberships.some(
        (m) =>
          m.roleMember === "executioner" &&
          m.orgTeamId === r.assignedTeamId &&
          (!r.assignedSubTeamId || m.orgSubTeamId === r.assignedSubTeamId)
      );

    return {
      ...r,
      assignees,
      assignedToMe,
      canSelfAssign,
    };
  });

  const counts = {
    unassigned: enriched.filter(
      (t) =>
        (t.status === "open" || t.status === "in_progress") &&
        t.assignees.length === 0
    ).length,
    mine: enriched.filter((t) => t.assignedToMe).length,
    team: enriched.filter(
      (t) => t.status === "open" || t.status === "in_progress"
    ).length,
    resolved: enriched.filter((t) => t.status === "resolved").length,
    all: enriched.length,
  };

  const filtered = enriched.filter((t) => {
    if (tab === "unassigned") {
      if (
        !(t.status === "open" || t.status === "in_progress") ||
        t.assignees.length > 0
      ) {
        return false;
      }
    } else if (tab === "mine") {
      if (!t.assignedToMe) return false;
    } else if (tab === "team") {
      if (t.status !== "open" && t.status !== "in_progress") return false;
    } else if (tab === "resolved") {
      if (t.status !== "resolved") return false;
    }

    if (serviceId && t.serviceId !== serviceId) return false;
    if (subTeamId && t.assignedSubTeamId !== subTeamId) return false;
    if (statusFilter && t.status !== statusFilter) return false;
    if (priorityFilter && t.priority !== priorityFilter) return false;
    if (q) {
      const hay = `${t.ticketNumber} ${t.title} ${t.requesterName} ${t.serviceName} ${t.topicTitle}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return {
    tab,
    filters: {
      serviceId,
      subTeamId,
      status: statusFilter,
      priority: priorityFilter,
      q: url.searchParams.get("q") ?? "",
    },
    counts,
    filterOptions,
    executioners,
    canBulkAssign: ctx.isAdmin || ctx.isOperationalLeader,
    tickets: filtered,
  };
}

export async function action({ request }: Route.ActionArgs) {
  const ctx = await requireDeskAccess(request);
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  if (intent === "self_assign") {
    const ticketId = String(formData.get("ticketId") ?? "");
    if (!ticketId) {
      return data({ ok: false, error: "ID tiket tidak ditemukan." }, { status: 400 });
    }
    await selfAssignTicket(ctx, ticketId);
    return data({ ok: true });
  }

  if (intent === "bulk_assign") {
    const ticketIds = formData
      .getAll("ticketIds")
      .map(String)
      .filter(Boolean);
    const memberId = String(formData.get("assigneeMemberId") ?? "");
    if (ticketIds.length === 0 || !memberId) {
      return data(
        { ok: false, error: "Pilih minimal 1 tiket dan petugas." },
        { status: 400 }
      );
    }
    for (const tid of ticketIds) {
      await addSingleAssignee(ctx, tid, memberId);
    }
    return data({ ok: true });
  }

  if (intent === "bulk_status") {
    const ticketIds = formData
      .getAll("ticketIds")
      .map(String)
      .filter(Boolean);
    const nextStatus = String(formData.get("status") ?? "");
    if (
      ticketIds.length === 0 ||
      !["open", "in_progress", "resolved", "closed"].includes(nextStatus)
    ) {
      return data(
        { ok: false, error: "Pilih tiket dan status yang valid." },
        { status: 400 }
      );
    }
    for (const tid of ticketIds) {
      await updateTicketStatus(
        ctx,
        tid,
        nextStatus as "open" | "in_progress" | "resolved" | "closed"
      );
    }
    return data({ ok: true });
  }

  return data({ ok: false, error: "Aksi tidak valid." }, { status: 400 });
}

export default function DeskTicketsPage({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();
  const fetcher = useFetcher<{ ok?: boolean; error?: string }>();
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [bulkAssignee, setBulkAssignee] = React.useState<string | null>(null);
  const [bulkStatus, setBulkStatus] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data?.ok) {
      setSelectedIds([]);
      setBulkAssignee(null);
      setBulkStatus(null);
    }
  }, [fetcher.state, fetcher.data]);

  function navigateTab(nextTab: string) {
    const params = new URLSearchParams();
    params.set("tab", nextTab);
    if (loaderData.filters.serviceId)
      params.set("serviceId", loaderData.filters.serviceId);
    if (loaderData.filters.subTeamId)
      params.set("subTeamId", loaderData.filters.subTeamId);
    if (loaderData.filters.q) params.set("q", loaderData.filters.q);
    navigate(`/desk/tickets?${params.toString()}`);
  }

  const serviceItems = React.useMemo(
    () => [
      { label: "Semua Layanan", value: null },
      ...loaderData.filterOptions.services.map((s) => ({
        label: s.name,
        value: s.id,
      })),
    ],
    [loaderData.filterOptions.services]
  );

  const subTeamItems = React.useMemo(
    () => [
      { label: "Semua Sub-Tim", value: null },
      ...loaderData.filterOptions.subTeams.map((st) => ({
        label: st.name,
        value: st.id,
      })),
    ],
    [loaderData.filterOptions.subTeams]
  );

  const statusItems = [
    { label: "Semua Status", value: null },
    { label: "Open", value: "open" },
    { label: "Sedang Dikerjakan", value: "in_progress" },
    { label: "Selesai", value: "resolved" },
    { label: "Ditutup", value: "closed" },
    { label: "Menunggu Persetujuan", value: "pending_approval" },
    { label: "Ditolak", value: "rejected" },
  ];

  const priorityItems = [
    { label: "Semua Prioritas", value: null },
    { label: "Tinggi", value: "high" },
    { label: "Sedang", value: "medium" },
    { label: "Rendah", value: "low" },
  ];

  const executionerItems = React.useMemo(
    () => [
      { label: "Pilih Executioner...", value: null },
      ...loaderData.executioners.map((e) => ({
        label: e.subTeamName ? `${e.name} (${e.subTeamName})` : e.name,
        value: e.orgTeamMemberId,
      })),
    ],
    [loaderData.executioners]
  );

  const bulkStatusItems = [
    { label: "Ubah Status...", value: null },
    { label: "Sedang Dikerjakan", value: "in_progress" },
    { label: "Selesai (Resolved)", value: "resolved" },
    { label: "Tutup (Closed)", value: "closed" },
  ];

  const [serviceVal, setServiceVal] = React.useState<string | null>(
    loaderData.filters.serviceId || null
  );
  const [subTeamVal, setSubTeamVal] = React.useState<string | null>(
    loaderData.filters.subTeamId || null
  );
  const [statusVal, setStatusVal] = React.useState<string | null>(
    loaderData.filters.status || null
  );
  const [priorityVal, setPriorityVal] = React.useState<string | null>(
    loaderData.filters.priority || null
  );

  const allVisibleIds = loaderData.tickets.map((t) => t.ticketId);
  const allSelected =
    allVisibleIds.length > 0 &&
    allVisibleIds.every((id) => selectedIds.includes(id));

  function toggleAll(checked: boolean) {
    setSelectedIds(checked ? allVisibleIds : []);
  }

  function toggleRow(ticketId: string, checked: boolean) {
    setSelectedIds((prev) =>
      checked ? [...prev, ticketId] : prev.filter((id) => id !== ticketId)
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Antrean Tiket</h1>
        <p className="text-sm text-muted-foreground">
          Kelola tiket masuk, ambil antrean sub-tim, atau tugaskan ke anggota executioner.
        </p>
      </div>

      <Tabs value={loaderData.tab} onValueChange={navigateTab}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="team">
            Antrean Aktif ({loaderData.counts.team})
          </TabsTrigger>
          <TabsTrigger value="unassigned">
            Belum Diambil ({loaderData.counts.unassigned})
          </TabsTrigger>
          <TabsTrigger value="mine">
            Tugas Saya ({loaderData.counts.mine})
          </TabsTrigger>
          <TabsTrigger value="resolved">
            Menunggu Konfirmasi ({loaderData.counts.resolved})
          </TabsTrigger>
          <TabsTrigger value="all">
            Semua ({loaderData.counts.all})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <Card>
        <CardContent className="p-4">
          <Form
            method="get"
            className="flex flex-wrap items-center gap-3"
          >
            <input type="hidden" name="tab" value={loaderData.tab} />
            <input
              type="hidden"
              name="serviceId"
              value={serviceVal ?? ""}
            />
            <input
              type="hidden"
              name="subTeamId"
              value={subTeamVal ?? ""}
            />
            <input type="hidden" name="status" value={statusVal ?? ""} />
            <input
              type="hidden"
              name="priority"
              value={priorityVal ?? ""}
            />

            <Input
              name="q"
              defaultValue={loaderData.filters.q}
              placeholder="Cari nomor, judul, pemohon..."
              className="w-full sm:w-56"
            />

            <Select
              items={serviceItems}
              value={serviceVal}
              onValueChange={setServiceVal}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {serviceItems.map((i) => (
                    <SelectItem key={i.value ?? "all"} value={i.value}>
                      {i.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select
              items={subTeamItems}
              value={subTeamVal}
              onValueChange={setSubTeamVal}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {subTeamItems.map((i) => (
                    <SelectItem key={i.value ?? "all"} value={i.value}>
                      {i.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select
              items={statusItems}
              value={statusVal}
              onValueChange={setStatusVal}
            >
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {statusItems.map((i) => (
                    <SelectItem key={i.value ?? "all"} value={i.value}>
                      {i.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select
              items={priorityItems}
              value={priorityVal}
              onValueChange={setPriorityVal}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {priorityItems.map((i) => (
                    <SelectItem key={i.value ?? "all"} value={i.value}>
                      {i.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Button type="submit" variant="secondary">
              <Search data-icon="inline-start" />
              Terapkan
            </Button>

            <Button
              type="button"
              variant="ghost"
              render={<Link to={`/desk/tickets?tab=${loaderData.tab}`} />}
              nativeButton={false}
            >
              Reset
            </Button>
          </Form>
        </CardContent>
      </Card>

      {selectedIds.length > 0 ? (
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-3">
            <span className="text-sm font-medium">
              {selectedIds.length} tiket dipilih
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {loaderData.canBulkAssign ? (
                <fetcher.Form
                  method="post"
                  className="flex items-center gap-2"
                >
                  <input type="hidden" name="intent" value="bulk_assign" />
                  {selectedIds.map((id) => (
                    <input
                      key={id}
                      type="hidden"
                      name="ticketIds"
                      value={id}
                    />
                  ))}
                  <input
                    type="hidden"
                    name="assigneeMemberId"
                    value={bulkAssignee ?? ""}
                  />
                  <Select
                    items={executionerItems}
                    value={bulkAssignee}
                    onValueChange={setBulkAssignee}
                  >
                    <SelectTrigger size="sm" className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {executionerItems.map((i) => (
                          <SelectItem key={i.value ?? "none"} value={i.value}>
                            {i.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!bulkAssignee || fetcher.state !== "idle"}
                  >
                    <UserPlus data-icon="inline-start" />
                    Tugaskan
                  </Button>
                </fetcher.Form>
              ) : null}

              <fetcher.Form method="post" className="flex items-center gap-2">
                <input type="hidden" name="intent" value="bulk_status" />
                {selectedIds.map((id) => (
                  <input key={id} type="hidden" name="ticketIds" value={id} />
                ))}
                <input type="hidden" name="status" value={bulkStatus ?? ""} />
                <Select
                  items={bulkStatusItems}
                  value={bulkStatus}
                  onValueChange={setBulkStatus}
                >
                  <SelectTrigger size="sm" className="w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                      {bulkStatusItems.map((i) => (
                        <SelectItem key={i.value ?? "none"} value={i.value}>
                          {i.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  disabled={!bulkStatus || fetcher.state !== "idle"}
                >
                  Ubah Status
                </Button>
              </fetcher.Form>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card className="min-w-0 overflow-hidden">
        <CardContent className="overflow-x-auto p-0">
          {loaderData.tickets.length === 0 ? (
            <div className="p-10">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Inbox />
                  </EmptyMedia>
                  <EmptyTitle>Tidak ada tiket ditemukan</EmptyTitle>
                  <EmptyDescription>
                    Ubah filter atau pilih tab lain untuk melihat daftar tiket.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={(c) => toggleAll(Boolean(c))}
                      aria-label="Pilih semua tiket"
                    />
                  </TableHead>
                  <TableHead>Tiket</TableHead>
                  <TableHead>Layanan / Sub-Tim</TableHead>
                  <TableHead>Pemohon</TableHead>
                  <TableHead>PIC</TableHead>
                  <TableHead>Prioritas</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loaderData.tickets.map((t) => {
                  const checked = selectedIds.includes(t.ticketId);
                  return (
                    <TableRow key={t.ticketId}>
                      <TableCell>
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(c) =>
                            toggleRow(t.ticketId, Boolean(c))
                          }
                          aria-label={`Pilih ${t.ticketNumber}`}
                        />
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <Link
                          to={`/desk/tickets/${t.ticketId}`}
                          className="flex flex-col gap-0.5 hover:underline"
                        >
                          <div className="flex items-center gap-1.5">
                            <Badge
                              variant="outline"
                              className="font-mono text-xs"
                            >
                              {t.ticketNumber}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatRelativeTime(t.createdAt)}
                            </span>
                          </div>
                          <span className="truncate font-medium">
                            {t.title}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-0.5 text-xs">
                          <span className="font-medium">
                            {t.serviceName} — {t.topicTitle}
                          </span>
                          <span className="text-muted-foreground">
                            {t.subTeamName || t.teamName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs">
                        {t.requesterName}
                      </TableCell>
                      <TableCell>
                        {t.assignees.length === 0 ? (
                          <span className="text-xs text-muted-foreground">
                            Belum diambil
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {t.assignees.map((a) => (
                              <Badge key={a.userId} variant="secondary">
                                {a.name}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <TicketPriorityBadge priority={t.priority} />
                      </TableCell>
                      <TableCell>
                        <TicketStatusBadge status={t.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {t.canSelfAssign ? (
                            <fetcher.Form method="post">
                              <input
                                type="hidden"
                                name="intent"
                                value="self_assign"
                              />
                              <input
                                type="hidden"
                                name="ticketId"
                                value={t.ticketId}
                              />
                              <Button
                                type="submit"
                                size="xs"
                                variant="secondary"
                                disabled={fetcher.state !== "idle"}
                              >
                                <Hand data-icon="inline-start" />
                                Ambil
                              </Button>
                            </fetcher.Form>
                          ) : null}

                          <Button
                            size="xs"
                            variant="outline"
                            render={<Link to={`/desk/tickets/${t.ticketId}`} />}
                            nativeButton={false}
                          >
                            Detail
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
