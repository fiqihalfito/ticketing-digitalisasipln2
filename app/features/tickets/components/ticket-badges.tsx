import { Badge } from "~/components/ui/badge";
import type { TicketPriority, TicketStatus } from "~/lib/tickets.server";

const STATUS_META: Record<
  TicketStatus,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
  }
> = {
  pending_approval: {
    label: "Menunggu Persetujuan",
    variant: "outline",
  },
  open: {
    label: "Open",
    variant: "default",
  },
  in_progress: {
    label: "Sedang Dikerjakan",
    variant: "secondary",
  },
  resolved: {
    label: "Selesai (Konfirmasi)",
    variant: "secondary",
  },
  closed: {
    label: "Ditutup",
    variant: "outline",
  },
  rejected: {
    label: "Ditolak",
    variant: "destructive",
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
  const meta = STATUS_META[status] ?? { label: status, variant: "outline" };
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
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
