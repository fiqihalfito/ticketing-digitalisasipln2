import * as React from "react";
import { ArrowLeft, Hand, Plus, Trash2 } from "lucide-react";
import { data, Link, useFetcher } from "react-router";
import type { Route } from "./+types/ticket-detail";
import { TiptapRenderer } from "~/components/rich-text/tiptap-renderer";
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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Separator } from "~/components/ui/separator";
import { useLiveEvents } from "~/features/realtime/components/use-live-events";
import { TicketActivityTimeline } from "~/features/tickets/components/ticket-activity-timeline";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "~/features/tickets/components/ticket-badges";
import {
  AttachmentList,
  TicketChatPanel,
} from "~/features/tickets/components/ticket-chat-panel";
import { TicketProgressStepper } from "~/features/tickets/components/ticket-progress-stepper";
import { requireDeskAccess } from "~/lib/auth.server";
import { formatDateTime } from "~/lib/format";
import {
  addSingleAssignee,
  addTicketChatMessage,
  approveTicket,
  getTicketDetailForUser,
  rejectTicket,
  removeSingleAssignee,
  selfAssignTicket,
  type TicketPriority,
  updateTicketPriority,
  updateTicketStatus,
} from "~/lib/tickets.server";
import { emptyTiptapDoc, parseTiptapJson } from "~/lib/tiptap";

export function meta({ loaderData }: Route.MetaArgs) {
  const num = loaderData?.ticket?.ticketNumber ?? "Detail Tiket";
  return [{ title: `${num} — PLN 2 Desk` }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const ctx = await requireDeskAccess(request);
  const detail = await getTicketDetailForUser(ctx, params.ticketId);
  return {
    currentUserId: ctx.user.id,
    ...detail,
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  const ctx = await requireDeskAccess(request);
  const ticketId = params.ticketId;
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  if (intent === "send_chat") {
    const isInternal = String(formData.get("isInternal") ?? "false") === "true";
    const bodyDoc =
      parseTiptapJson(formData.get("bodyChat")) ?? emptyTiptapDoc();
    const files = formData
      .getAll("attachments")
      .filter((f): f is File => f instanceof File && f.size > 0);
    try {
      await addTicketChatMessage(ctx, ticketId, {
        bodyChat: bodyDoc,
        isInternal,
        files,
      });
      return data({ ok: true });
    } catch (err) {
      if (
        err instanceof Response ||
        (typeof err === "object" &&
          err !== null &&
          "type" in err &&
          (err as { type?: unknown }).type === "DataWithResponseInit")
      ) {
        throw err;
      }
      return data(
        {
          ok: false,
          error: err instanceof Error ? err.message : "Gagal mengirim pesan.",
        },
        { status: 400 }
      );
    }
  }

  if (intent === "self_assign") {
    await selfAssignTicket(ctx, ticketId);
    return data({ ok: true });
  }

  if (intent === "add_assignee") {
    const memberId = String(formData.get("assigneeMemberId") ?? "");
    if (!memberId) {
      return data({ ok: false, error: "Pilih petugas." }, { status: 400 });
    }
    await addSingleAssignee(ctx, ticketId, memberId);
    return data({ ok: true });
  }

  if (intent === "remove_assignee") {
    const memberId = String(formData.get("assigneeMemberId") ?? "");
    if (!memberId) {
      return data({ ok: false, error: "ID petugas kosong." }, { status: 400 });
    }
    await removeSingleAssignee(ctx, ticketId, memberId);
    return data({ ok: true });
  }

  if (intent === "update_status") {
    const status = String(formData.get("status") ?? "");
    if (!["open", "in_progress", "resolved", "closed"].includes(status)) {
      return data({ ok: false, error: "Status tidak valid." }, { status: 400 });
    }
    await updateTicketStatus(
      ctx,
      ticketId,
      status as "open" | "in_progress" | "resolved" | "closed"
    );
    return data({ ok: true });
  }

  if (intent === "update_priority") {
    const priority = String(formData.get("priority") ?? "");
    if (!["low", "medium", "high"].includes(priority)) {
      return data({ ok: false, error: "Prioritas tidak valid." }, { status: 400 });
    }
    await updateTicketPriority(ctx, ticketId, priority as TicketPriority);
    return data({ ok: true });
  }

  if (intent === "approve") {
    await approveTicket(ctx, ticketId);
    return data({ ok: true });
  }

  if (intent === "reject") {
    const reason = String(formData.get("reason") ?? "");
    await rejectTicket(ctx, ticketId, reason);
    return data({ ok: true });
  }

  return data({ ok: false, error: "Aksi tidak dikenali." }, { status: 400 });
}

export default function DeskTicketDetailPage({
  loaderData,
}: Route.ComponentProps) {
  useLiveEvents(loaderData.ticket.ticketId);

  const fetcher = useFetcher<{ ok?: boolean; error?: string }>();
  const { ticket, permissions } = loaderData;

  const [statusVal, setStatusVal] = React.useState<string>(ticket.status);
  const [priorityVal, setPriorityVal] = React.useState<string>(ticket.priority);
  const [selectedAssignee, setSelectedAssignee] = React.useState<string | null>(
    null
  );

  React.useEffect(() => {
    setStatusVal(ticket.status);
    setPriorityVal(ticket.priority);
  }, [ticket.status, ticket.priority]);

  React.useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data?.ok) {
      setSelectedAssignee(null);
    }
  }, [fetcher.state, fetcher.data]);

  const statusItems = [
    { label: "Open", value: "open" },
    { label: "Sedang Dikerjakan", value: "in_progress" },
    { label: "Selesai (Resolved)", value: "resolved" },
    { label: "Ditutup (Closed)", value: "closed" },
  ];

  const priorityItems = [
    { label: "Rendah", value: "low" },
    { label: "Sedang", value: "medium" },
    { label: "Tinggi", value: "high" },
  ];

  const assignedMemberIds = new Set(
    loaderData.assignees.map((a) => a.assigneeMemberId)
  );
  const availableExecutioners = loaderData.eligibleExecutioners.filter(
    (e) => !assignedMemberIds.has(e.orgTeamMemberId)
  );

  const executionerItems = [
    { label: "Tambah executioner...", value: null },
    ...availableExecutioners.map((e) => ({
      label: e.subTeamName ? `${e.name} (${e.subTeamName})` : e.name,
      value: e.orgTeamMemberId,
    })),
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          render={<Link to="/desk/tickets" />}
          nativeButton={false}
        >
          <ArrowLeft data-icon="inline-start" />
          Kembali ke Antrean
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {permissions.canSelfAssign ? (
            <fetcher.Form method="post">
              <input type="hidden" name="intent" value="self_assign" />
              <Button
                type="submit"
                size="sm"
                disabled={fetcher.state !== "idle"}
              >
                <Hand data-icon="inline-start" />
                Ambil Tiket Ini
              </Button>
            </fetcher.Form>
          ) : null}

          <Badge variant="outline" className="font-mono">
            {ticket.ticketNumber}
          </Badge>
          <TicketStatusBadge status={ticket.status} />
          <TicketPriorityBadge priority={ticket.priority} />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">{ticket.title}</h1>
        <p className="text-sm text-muted-foreground">
          {ticket.serviceName} → {ticket.topicTitle} • {ticket.teamName}
          {ticket.subTeamName ? ` (${ticket.subTeamName})` : ""}
        </p>
      </div>

      <TicketProgressStepper
        status={ticket.status}
        requiresApproval={ticket.requiresApproval}
        rejectionReason={ticket.rejectionReason}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Deskripsi Permintaan</CardTitle>
              <CardDescription>
                Diajukan oleh {loaderData.requester.name} pada{" "}
                {formatDateTime(ticket.createdAt)}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <TiptapRenderer content={ticket.description} />
              {loaderData.initialAttachments.length > 0 ? (
                <>
                  <Separator />
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      Lampiran Awal
                    </span>
                    <AttachmentList
                      attachments={loaderData.initialAttachments}
                    />
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>

          <TicketChatPanel
            currentUserId={loaderData.currentUserId}
            chats={loaderData.chats}
            canPostPublicChat={permissions.canPostPublicChat}
            canWriteInternalNote={permissions.canWriteInternalNote}
          />
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status & Prioritas</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Status Tiket
                </span>
                {permissions.canChangeOperationalStatus ? (
                  <fetcher.Form
                    method="post"
                    className="flex items-center gap-2"
                  >
                    <input type="hidden" name="intent" value="update_status" />
                    <input type="hidden" name="status" value={statusVal} />
                    <Select
                      items={statusItems}
                      value={statusVal}
                      onValueChange={(v) => {
                        if (v) {
                          setStatusVal(v);
                          fetcher.submit(
                            { intent: "update_status", status: v },
                            { method: "post" }
                          );
                        }
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {statusItems.map((i) => (
                            <SelectItem key={i.value} value={i.value}>
                              {i.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </fetcher.Form>
                ) : (
                  <div>
                    <TicketStatusBadge status={ticket.status} />
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Prioritas
                </span>
                {permissions.canChangePriority ? (
                  <Select
                    items={priorityItems}
                    value={priorityVal}
                    onValueChange={(v) => {
                      if (v) {
                        setPriorityVal(v);
                        fetcher.submit(
                          { intent: "update_priority", priority: v },
                          { method: "post" }
                        );
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {priorityItems.map((i) => (
                          <SelectItem key={i.value} value={i.value}>
                            {i.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                ) : (
                  <div>
                    <TicketPriorityBadge priority={ticket.priority} />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Penugasan Executioner</CardTitle>
              <CardDescription>
                Anggota tim yang ditugaskan menangani tiket ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {loaderData.assignees.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Belum ada executioner yang ditugaskan.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {loaderData.assignees.map((a) => (
                    <div
                      key={a.ticketAssignmentId}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-xs"
                    >
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium">{a.name}</span>
                        <span className="text-muted-foreground">
                          {a.subTeamName || "Umum"}
                        </span>
                      </div>
                      {permissions.canAssign ? (
                        <fetcher.Form method="post">
                          <input
                            type="hidden"
                            name="intent"
                            value="remove_assignee"
                          />
                          <input
                            type="hidden"
                            name="assigneeMemberId"
                            value={a.assigneeMemberId}
                          />
                          <Button
                            type="submit"
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`Hapus ${a.name}`}
                          >
                            <Trash2 />
                          </Button>
                        </fetcher.Form>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}

              {permissions.canAssign && availableExecutioners.length > 0 ? (
                <fetcher.Form method="post" className="flex items-center gap-2">
                  <input type="hidden" name="intent" value="add_assignee" />
                  <input
                    type="hidden"
                    name="assigneeMemberId"
                    value={selectedAssignee ?? ""}
                  />
                  <Select
                    items={executionerItems}
                    value={selectedAssignee}
                    onValueChange={setSelectedAssignee}
                  >
                    <SelectTrigger className="w-full" size="sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {executionerItems.map((i) => (
                          <SelectItem key={i.value ?? "empty"} value={i.value}>
                            {i.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!selectedAssignee || fetcher.state !== "idle"}
                  >
                    <Plus data-icon="inline-start" />
                    Tambah
                  </Button>
                </fetcher.Form>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Metadata & Organisasi</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Pemohon</span>
                <span className="text-right font-medium">
                  {loaderData.requester.name}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Organisasi</span>
                <span className="text-right font-medium">
                  {ticket.organizationName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Departemen</span>
                <span className="text-right font-medium">
                  {ticket.departmentName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Sub-Departemen</span>
                <span className="text-right font-medium">
                  {ticket.subDepartmentName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Tim Tujuan</span>
                <span className="text-right font-medium">
                  {ticket.subTeamName
                    ? `${ticket.teamName} (${ticket.subTeamName})`
                    : ticket.teamName}
                </span>
              </div>
              {loaderData.approver ? (
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Disetujui Oleh</span>
                  <span className="text-right font-medium">
                    {loaderData.approver.name}
                  </span>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Riwayat Aktivitas</CardTitle>
            </CardHeader>
            <CardContent>
              <TicketActivityTimeline activities={loaderData.activities} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
