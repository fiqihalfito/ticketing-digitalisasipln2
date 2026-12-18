import { CheckCircle2, Circle, Clock, XCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Progress } from "~/components/ui/progress";
import type { TicketStatus } from "~/lib/tickets.server";
import { cn } from "~/lib/utils";

interface StepItem {
  key: TicketStatus;
  label: string;
}

export function TicketProgressStepper({
  status,
  requiresApproval,
  rejectionReason,
}: {
  status: TicketStatus;
  requiresApproval: boolean;
  rejectionReason?: string | null;
}) {
  if (status === "rejected") {
    return (
      <Alert variant="destructive">
        <XCircle />
        <AlertTitle>Tiket Ditolak pada Tahap Persetujuan</AlertTitle>
        <AlertDescription>
          {rejectionReason || "Tiket ditolak oleh atasan pemohon."}
        </AlertDescription>
      </Alert>
    );
  }

  const steps: StepItem[] = requiresApproval
    ? [
        { key: "pending_approval", label: "Persetujuan Atasan" },
        { key: "open", label: "Antrean Tim" },
        { key: "in_progress", label: "Dikerjakan" },
        { key: "resolved", label: "Selesai" },
        { key: "closed", label: "Ditutup" },
      ]
    : [
        { key: "open", label: "Antrean Tim" },
        { key: "in_progress", label: "Dikerjakan" },
        { key: "resolved", label: "Selesai" },
        { key: "closed", label: "Ditutup" },
      ];

  const activeIdx = Math.max(
    0,
    steps.findIndex((s) => s.key === status)
  );
  const percent = Math.round(((activeIdx + 1) / steps.length) * 100);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
        <span>Progres Tiket</span>
        <span>
          Tahap {activeIdx + 1} dari {steps.length}
        </span>
      </div>

      <Progress value={percent} />

      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-between">
        {steps.map((step, idx) => {
          const isCompleted =
            idx < activeIdx || (status === "closed" && idx === activeIdx);
          const isCurrent = idx === activeIdx && status !== "closed";
          return (
            <div
              key={step.key}
              className={cn(
                "flex items-center gap-1.5 text-xs",
                isCompleted && "font-medium text-foreground",
                isCurrent && "font-semibold text-primary",
                !isCompleted && !isCurrent && "text-muted-foreground"
              )}
            >
              {isCompleted ? (
                <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
              ) : isCurrent ? (
                <Clock className="size-3.5 shrink-0 text-primary" />
              ) : (
                <Circle className="size-3.5 shrink-0 text-muted-foreground" />
              )}
              <span className="truncate">{step.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
