import {
  CheckCheck,
  CheckCircle2,
  CircleDot,
  Clock,
  RefreshCw,
  XCircle,
} from "lucide-react";
import type { ComponentType } from "react";
import { Badge } from "~/components/ui/badge";
import type { TicketPriority, TicketStatus } from "~/lib/tickets.server";

const STATUS_META: Record<
  TicketStatus,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
    className: string;
    icon: ComponentType<{ className?: string }>;
  }
> = {
  pending_approval: {
    label: "Menunggu Persetujuan",
    variant: "outline",
    className:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    icon: Clock,
  },
  open: {
    label: "Open",
    variant: "outline",
    className:
      "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-400",
    icon: CircleDot,
  },
  in_progress: {
    label: "Sedang Dikerjakan",
    variant: "outline",
    className:
      "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-400",
    icon: RefreshCw,
  },
  resolved: {
    label: "Selesai (Konfirmasi)",
    variant: "outline",
    className:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    icon: CheckCircle2,
  },
  closed: {
    label: "Ditutup",
    variant: "outline",
    className: "border-border bg-muted text-muted-foreground",
    icon: CheckCheck,
  },
  rejected: {
    label: "Ditolak",
    variant: "outline",
    className:
      "border-destructive/30 bg-destructive/10 text-destructive",
    icon: XCircle,
  },
};

const PRIORITY_META: Record<
  TicketPriority,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
  }
> = {
  low: {
    label: "Rendah",
    variant: "outline",
  },
  medium: {
    label: "Sedang",
    variant: "secondary",
  },
  high: {
    label: "Tinggi",
    variant: "destructive",
  },
};

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const meta = STATUS_META[status];
  if (!meta) {
    return <Badge variant="outline">{status}</Badge>;
  }
  const Icon = meta.icon;
  return (
    <Badge variant={meta.variant} className={`gap-1 ${meta.className}`}>
      <Icon className="size-3 shrink-0" />
      {meta.label}
    </Badge>
  );
}

export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  const meta = PRIORITY_META[priority] ?? {
    label: priority,
    variant: "outline",
  };
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

export function getStatusLabel(status: TicketStatus): string {
  return STATUS_META[status]?.label ?? status;
}

export function getPriorityLabel(priority: TicketPriority): string {
  return PRIORITY_META[priority]?.label ?? priority;
}
