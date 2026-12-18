import {
  CheckCircle2,
  FilePlus2,
  RefreshCw,
  ShieldAlert,
  Tag,
  UserCheck,
  XCircle,
} from "lucide-react";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "~/components/ui/empty";
import {
  getPriorityLabel,
  getStatusLabel,
} from "~/features/tickets/components/ticket-badges";
import { formatDateTime } from "~/lib/format";
import type { TicketPriority, TicketStatus } from "~/lib/tickets.server";

export interface ActivityItem {
  ticketActivityId: string;
  actorName: string;
  action: string;
  detail: unknown;
  createdAt: string | Date;
}

function describeActivity(action: string, detail: unknown): string {
  const d =
    detail && typeof detail === "object"
      ? (detail as Record<string, unknown>)
      : {};

  switch (action) {
    case "created":
      return `membuat tiket (${String(d.ticketNumber ?? "")})`;
    case "approved":
      return "menyetujui tiket dan meneruskan ke tim operasional";
    case "rejected":
      return `menolak tiket: ${String(d.reason ?? "-")}`;
    case "assigned": {
      const list = Array.isArray(d.assignees) ? d.assignees.join(", ") : "";
      return list ? `menugaskan tiket ke ${list}` : "mengosongkan penugasan tiket";
    }
    case "self_assigned":
      return "mengambil tiket ini untuk dikerjakan";
    case "status_changed": {
      const fromLabel = d.from ? getStatusLabel(String(d.from) as TicketStatus) : "-";
      const toLabel = d.to ? getStatusLabel(String(d.to) as TicketStatus) : "-";
      return `mengubah status dari ${fromLabel} ke ${toLabel}`;
    }
    case "priority_changed": {
      const fromLabel = d.from ? getPriorityLabel(String(d.from) as TicketPriority) : "-";
      const toLabel = d.to ? getPriorityLabel(String(d.to) as TicketPriority) : "-";
      return `mengubah prioritas dari ${fromLabel} ke ${toLabel}`;
    }
    case "confirmed_closed":
      return "mengonfirmasi penyelesaian dan menutup tiket";
    case "reopened":
      return d.note
        ? `membuka kembali tiket: ${String(d.note)}`
        : "membuka kembali tiket";
    default:
      return action;
  }
}

function ActivityIcon({ action }: { action: string }) {
  switch (action) {
    case "created":
      return <FilePlus2 className="size-3.5 text-primary" />;
    case "approved":
    case "confirmed_closed":
      return <CheckCircle2 className="size-3.5 text-primary" />;
    case "rejected":
      return <XCircle className="size-3.5 text-destructive" />;
    case "assigned":
    case "self_assigned":
      return <UserCheck className="size-3.5 text-primary" />;
    case "priority_changed":
      return <Tag className="size-3.5 text-muted-foreground" />;
    case "reopened":
      return <ShieldAlert className="size-3.5 text-destructive" />;
    default:
      return <RefreshCw className="size-3.5 text-muted-foreground" />;
  }
}

export function TicketActivityTimeline({
  activities,
}: {
  activities: ActivityItem[];
}) {
  if (activities.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Belum ada aktivitas</EmptyTitle>
          <EmptyDescription>
            Riwayat perubahan tiket akan tercatat di sini.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {activities.map((item) => (
        <div
          key={item.ticketActivityId}
          className="flex items-start gap-2.5 text-xs"
        >
          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-muted/50">
            <ActivityIcon action={item.action} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="leading-snug text-foreground">
              <span className="font-medium">{item.actorName}</span>{" "}
              <span className="text-muted-foreground">
                {describeActivity(item.action, item.detail)}
              </span>
            </p>
            <span className="text-muted-foreground">
              {formatDateTime(item.createdAt)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
