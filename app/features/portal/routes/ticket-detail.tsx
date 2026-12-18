import * as React from "react";
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { data, Link, useFetcher } from "react-router";
import type { Route } from "./+types/ticket-detail";
import { TiptapRenderer } from "~/components/rich-text/tiptap-renderer";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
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
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field";
import { Separator } from "~/components/ui/separator";
import { Textarea } from "~/components/ui/textarea";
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
import { requireUser } from "~/lib/auth.server";
import { formatDateTime } from "~/lib/format";
import {
  addTicketChatMessage,
  approveTicket,
  confirmCloseTicket,
  getTicketDetailForUser,
  rejectTicket,
  reopenTicket,
} from "~/lib/tickets.server";
import { emptyTiptapDoc, parseTiptapJson } from "~/lib/tiptap";

export function meta({ loaderData }: Route.MetaArgs) {
  const num = loaderData?.ticket?.ticketNumber ?? "Detail";
  return [{ title: `${num} — Portal Layanan PLN 2` }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const ctx = await requireUser(request);
  const detail = await getTicketDetailForUser(ctx, params.ticketId);
  return {
    currentUserId: ctx.user.id,
    ...detail,
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  const ctx = await requireUser(request);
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

  if (intent === "confirm_close") {
    await confirmCloseTicket(ctx, ticketId);
    return data({ ok: true });
  }

  if (intent === "reopen") {
    const note = String(formData.get("note") ?? "");
    await reopenTicket(ctx, ticketId, note);
    return data({ ok: true });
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

  return data({ ok: false, error: "Aksi tidak valid." }, { status: 400 });
}

export default function PortalTicketDetailPage({
  loaderData,
}: Route.ComponentProps) {
  useLiveEvents(loaderData.ticket.ticketId);

  const fetcher = useFetcher<{ ok?: boolean; error?: string }>();
  const [reopenOpen, setReopenOpen] = React.useState(false);
  const [rejectOpen, setRejectOpen] = React.useState(false);

  React.useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data?.ok) {
      setReopenOpen(false);
      setRejectOpen(false);
    }
  }, [fetcher.state, fetcher.data]);

  const { ticket, permissions } = loaderData;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          render={<Link to="/portal" />}
          nativeButton={false}
        >
          <ArrowLeft data-icon="inline-start" />
          Kembali ke Tiket Saya
        </Button>

        <div className="flex items-center gap-2">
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
          {ticket.serviceName} → {ticket.topicTitle} • Tujuan:{" "}
          {ticket.subTeamName
            ? `${ticket.teamName} (${ticket.subTeamName})`
            : ticket.teamName}
        </p>
      </div>

      <TicketProgressStepper
        status={ticket.status}
        requiresApproval={ticket.requiresApproval}
        rejectionReason={ticket.rejectionReason}
      />

      {permissions.canConfirmOrReopen ? (
        <Alert>
          <CheckCircle2 />
          <AlertTitle>Tiket Telah Ditandai Selesai oleh Tim Operasional</AlertTitle>
          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Silakan verifikasi hasilnya. Jika sudah sesuai, konfirmasi untuk menutup tiket.
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setReopenOpen(true)}
              >
                <RotateCcw data-icon="inline-start" />
                Buka Kembali
              </Button>
              <fetcher.Form method="post">
                <input type="hidden" name="intent" value="confirm_close" />
                <Button
                  type="submit"
                  size="sm"
                  disabled={fetcher.state !== "idle"}
                >
                  <CheckCircle2 data-icon="inline-start" />
                  Konfirmasi Selesai
                </Button>
              </fetcher.Form>
            </div>
          </AlertDescription>
        </Alert>
      ) : null}

      {permissions.canApprove ? (
        <Alert>
          <ShieldCheck />
          <AlertTitle>Tiket Menunggu Persetujuan Anda</AlertTitle>
          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Setujui untuk meneruskan ke {ticket.teamName}, atau tolak dengan alasan.
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRejectOpen(true)}
              >
                <XCircle data-icon="inline-start" />
                Tolak
              </Button>
              <fetcher.Form method="post">
                <input type="hidden" name="intent" value="approve" />
                <Button
                  type="submit"
                  size="sm"
                  disabled={fetcher.state !== "idle"}
                >
                  <CheckCircle2 data-icon="inline-start" />
                  Setujui Tiket
                </Button>
              </fetcher.Form>
            </div>
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card className="overflow-hidden">
            <CardHeader className="border-b bg-muted/30 pb-3">
              <CardTitle className="text-sm font-semibold tracking-tight text-foreground">
                Deskripsi Permintaan
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 pt-4">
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
            canWriteInternalNote={false}
          />
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informasi Tiket</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Pemohon</span>
                <span className="text-right font-medium">
                  {loaderData.requester.name}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Layanan</span>
                <span className="text-right font-medium">
                  {ticket.serviceName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Help Topic</span>
                <span className="text-right font-medium">
                  {ticket.topicTitle}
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
                  <span className="text-muted-foreground">Approver</span>
                  <span className="text-right font-medium">
                    {loaderData.approver.name}
                  </span>
                </div>
              ) : null}
              <Separator />
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Petugas Eksekutor (PIC)
                </span>
                {loaderData.assignees.length === 0 ? (
                  <span className="text-xs text-muted-foreground">
                    Belum ditugaskan
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {loaderData.assignees.map((a) => (
                      <Badge key={a.ticketAssignmentId} variant="secondary">
                        {a.name}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <Separator />
              <div className="flex justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Dibuat</span>
                <span>{formatDateTime(ticket.createdAt)}</span>
              </div>
              <div className="flex justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Diperbarui</span>
                <span>{formatDateTime(ticket.updatedAt)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Riwayat Progres</CardTitle>
            </CardHeader>
            <CardContent>
              <TicketActivityTimeline activities={loaderData.activities} />
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={reopenOpen} onOpenChange={setReopenOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Buka Kembali Tiket</DialogTitle>
            <DialogDescription>
              Sampaikan kendala yang masih ditemukan agar tim dapat melanjutkan penanganan.
            </DialogDescription>
          </DialogHeader>
          <fetcher.Form method="post" className="flex flex-col gap-4">
            <input type="hidden" name="intent" value="reopen" />
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="reopen-note">Catatan (Opsional)</FieldLabel>
                <Textarea
                  id="reopen-note"
                  name="note"
                  placeholder="Contoh: Data sudah berubah sebagian, namun kolom unit masih salah..."
                  rows={3}
                />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setReopenOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={fetcher.state !== "idle"}>
                Buka Kembali Tiket
              </Button>
            </DialogFooter>
          </fetcher.Form>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tolak Tiket {ticket.ticketNumber}</DialogTitle>
            <DialogDescription>{ticket.title}</DialogDescription>
          </DialogHeader>
          <fetcher.Form method="post" className="flex flex-col gap-4">
            <input type="hidden" name="intent" value="reject" />
            <FieldGroup>
              <Field data-invalid={Boolean(fetcher.data?.error) || undefined}>
                <FieldLabel htmlFor="detail-reject-reason">
                  Alasan Penolakan
                </FieldLabel>
                <Textarea
                  id="detail-reject-reason"
                  name="reason"
                  placeholder="Tuliskan alasan penolakan..."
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
                onClick={() => setRejectOpen(false)}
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
