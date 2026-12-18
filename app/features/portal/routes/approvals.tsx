import * as React from "react";
import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { CheckCircle2, CheckSquare, ExternalLink, XCircle } from "lucide-react";
import { data, Link, useFetcher } from "react-router";
import type { Route } from "./+types/approvals";
import { TiptapRenderer } from "~/components/rich-text/tiptap-renderer";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/components/ui/empty";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Textarea } from "~/components/ui/textarea";
import { db } from "~/db";
import {
  authUsersTable,
  catalogApplicationServicesTable,
  catalogHelpTopicsTable,
  orgSubTeamsTable,
  orgTeamMembersTable,
  orgTeamsTable,
  ticketsTable,
} from "~/db/schema";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "~/features/tickets/components/ticket-badges";
import { requireUser } from "~/lib/auth.server";
import { formatDateTime } from "~/lib/format";
import { approveTicket, rejectTicket } from "~/lib/tickets.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Persetujuan Tiket — Portal Layanan PLN 2" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const ctx = await requireUser(request);
  if (!ctx.isRequesterApprover && !ctx.isAdmin) {
    throw data(
      "Halaman ini khusus untuk Team Leader / Atasan Pemohon.",
      { status: 403 }
    );
  }

  let memberUserIds: string[] | null = null;
  if (!ctx.isAdmin) {
    const teamMembers = await db
      .select({ authUserId: orgTeamMembersTable.authUserId })
      .from(orgTeamMembersTable)
      .where(inArray(orgTeamMembersTable.orgTeamId, ctx.leaderTeamIds));
    memberUserIds = Array.from(new Set(teamMembers.map((m) => m.authUserId)));
  }

  const baseSelect = {
    ticketId: ticketsTable.ticketId,
    ticketNumber: ticketsTable.ticketNumber,
    title: ticketsTable.title,
    description: ticketsTable.description,
    status: ticketsTable.status,
    priority: ticketsTable.priority,
    rejectionReason: ticketsTable.rejectionReason,
    approvedAt: ticketsTable.approvedAt,
    createdAt: ticketsTable.createdAt,
    requesterName: authUsersTable.name,
    requesterEmail: authUsersTable.email,
    serviceName: catalogApplicationServicesTable.name,
    topicTitle: catalogHelpTopicsTable.title,
    teamName: orgTeamsTable.name,
    subTeamName: orgSubTeamsTable.name,
  };

  const pending =
    memberUserIds !== null && memberUserIds.length === 0
      ? []
      : await db
          .select(baseSelect)
          .from(ticketsTable)
          .innerJoin(
            authUsersTable,
            eq(ticketsTable.requesterUserId, authUsersTable.id)
          )
          .innerJoin(
            catalogHelpTopicsTable,
            eq(
              ticketsTable.catalogHelpTopicId,
              catalogHelpTopicsTable.catalogHelpTopicId
            )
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
          .where(
            memberUserIds !== null
              ? and(
                  eq(ticketsTable.status, "pending_approval"),
                  inArray(ticketsTable.requesterUserId, memberUserIds)
                )
              : eq(ticketsTable.status, "pending_approval")
          )
          .orderBy(desc(ticketsTable.createdAt));

  const history =
    memberUserIds !== null && memberUserIds.length === 0
      ? []
      : await db
          .select(baseSelect)
          .from(ticketsTable)
          .innerJoin(
            authUsersTable,
            eq(ticketsTable.requesterUserId, authUsersTable.id)
          )
          .innerJoin(
            catalogHelpTopicsTable,
            eq(
              ticketsTable.catalogHelpTopicId,
              catalogHelpTopicsTable.catalogHelpTopicId
            )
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
          .where(
            memberUserIds !== null
              ? and(
                  ne(ticketsTable.status, "pending_approval"),
                  eq(ticketsTable.approvedByUserId, ctx.user.id),
                  inArray(ticketsTable.requesterUserId, memberUserIds)
                )
              : and(
                  ne(ticketsTable.status, "pending_approval"),
                  eq(catalogHelpTopicsTable.requiresApproval, true)
                )
          )
          .orderBy(desc(ticketsTable.approvedAt))
          .limit(20);

  return { pending, history };
}

export async function action({ request }: Route.ActionArgs) {
  const ctx = await requireUser(request);
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");
  const ticketId = String(formData.get("ticketId") ?? "");

  if (!ticketId) {
    return data({ ok: false, error: "ID tiket wajib ada." }, { status: 400 });
  }

  if (intent === "approve") {
    await approveTicket(ctx, ticketId);
    return data({ ok: true });
  }

  if (intent === "reject") {
    const reason = String(formData.get("reason") ?? "");
    if (!reason.trim()) {
      return data(
        { ok: false, error: "Alasan penolakan wajib diisi." },
        { status: 400 }
      );
    }
    await rejectTicket(ctx, ticketId, reason);
    return data({ ok: true });
  }

  return data({ ok: false, error: "Aksi tidak dikenali." }, { status: 400 });
}

export default function PortalApprovalsPage({
  loaderData,
}: Route.ComponentProps) {
  const fetcher = useFetcher<{ ok?: boolean; error?: string }>();
  const [rejectTarget, setRejectTarget] = React.useState<{
    ticketId: string;
    ticketNumber: string;
    title: string;
  } | null>(null);
  const [reason, setReason] = React.useState("");

  React.useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data?.ok) {
      setRejectTarget(null);
      setReason("");
    }
  }, [fetcher.state, fetcher.data]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Persetujuan Atasan
        </h1>
        <p className="text-sm text-muted-foreground">
          Tinjau permohonan layanan dari tim Anda sebelum diteruskan ke tim eksekutor.
        </p>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">
            Menunggu Persetujuan ({loaderData.pending.length})
          </TabsTrigger>
          <TabsTrigger value="history">
            Riwayat Keputusan ({loaderData.history.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4">
          {loaderData.pending.length === 0 ? (
            <Card>
              <CardContent className="py-10">
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <CheckSquare />
                    </EmptyMedia>
                    <EmptyTitle>Tidak ada tiket menunggu persetujuan</EmptyTitle>
                    <EmptyDescription>
                      Semua pengajuan dari tim Anda sudah ditinjau.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col gap-4">
              {loaderData.pending.map((item) => (
                <Card key={item.ticketId}>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="font-mono text-xs">
                          {item.ticketNumber}
                        </Badge>
                        <TicketStatusBadge status={item.status} />
                        <TicketPriorityBadge priority={item.priority} />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        Diajukan {formatDateTime(item.createdAt)}
                      </span>
                    </div>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                    <CardDescription>
                      Pemohon: {item.requesterName} ({item.requesterEmail}) •{" "}
                      {item.serviceName} → {item.topicTitle} (Tujuan:{" "}
                      {item.subTeamName
                        ? `${item.teamName} - ${item.subTeamName}`
                        : item.teamName}
                      )
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="rounded-lg border border-border bg-muted/30 p-3">
                      <TiptapRenderer content={item.description} />
                    </div>
                  </CardContent>

                  <CardFooter className="flex flex-wrap items-center justify-between gap-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      render={<Link to={`/portal/tickets/${item.ticketId}`} />}
                      nativeButton={false}
                    >
                      <ExternalLink data-icon="inline-start" />
                      Lihat Detail Lengkap
                    </Button>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          setRejectTarget({
                            ticketId: item.ticketId,
                            ticketNumber: item.ticketNumber,
                            title: item.title,
                          })
                        }
                      >
                        <XCircle data-icon="inline-start" />
                        Tolak
                      </Button>

                      <fetcher.Form method="post">
                        <input type="hidden" name="intent" value="approve" />
                        <input
                          type="hidden"
                          name="ticketId"
                          value={item.ticketId}
                        />
                        <Button
                          type="submit"
                          disabled={fetcher.state !== "idle"}
                        >
                          <CheckCircle2 data-icon="inline-start" />
                          Setujui & Teruskan
                        </Button>
                      </fetcher.Form>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          {loaderData.history.length === 0 ? (
            <Card>
              <CardContent className="py-10">
                <Empty>
                  <EmptyHeader>
                    <EmptyTitle>Belum ada riwayat keputusan</EmptyTitle>
                    <EmptyDescription>
                      Tiket yang telah Anda setujui atau tolak akan tampil di sini.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
              {loaderData.history.map((item) => (
                <Link
                  key={item.ticketId}
                  to={`/portal/tickets/${item.ticketId}`}
                >
                  <Card className="transition-colors hover:bg-muted/40">
                    <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-mono text-xs">
                            {item.ticketNumber}
                          </Badge>
                          <TicketStatusBadge status={item.status} />
                        </div>
                        <p className="truncate text-sm font-medium">
                          {item.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Pemohon: {item.requesterName} • {item.serviceName} →{" "}
                          {item.topicTitle}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatDateTime(item.approvedAt)}
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRejectTarget(null);
            setReason("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Tolak Tiket {rejectTarget?.ticketNumber}
            </DialogTitle>
            <DialogDescription>{rejectTarget?.title}</DialogDescription>
          </DialogHeader>

          <fetcher.Form method="post" className="flex flex-col gap-4">
            <input type="hidden" name="intent" value="reject" />
            <input
              type="hidden"
              name="ticketId"
              value={rejectTarget?.ticketId ?? ""}
            />

            <FieldGroup>
              <Field data-invalid={Boolean(fetcher.data?.error) || undefined}>
                <FieldLabel htmlFor="reject-reason">Alasan Penolakan</FieldLabel>
                <Textarea
                  id="reject-reason"
                  name="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Jelaskan alasan penolakan agar pemohon dapat memperbaiki pengajuannya..."
                  rows={4}
                  required
                />
                {fetcher.data?.error ? (
                  <FieldError>{fetcher.data.error}</FieldError>
                ) : null}
              </Field>
            </FieldGroup>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectTarget(null)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={fetcher.state !== "idle"}
              >
                Tolak Tiket
              </Button>
            </DialogFooter>
          </fetcher.Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
