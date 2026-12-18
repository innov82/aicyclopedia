import { CircleDashed, Hammer, Play } from "lucide-react";

import { STATUS_META, type WorkflowStatus } from "@/lib/workflows";
import { cn } from "@/lib/utils";

const STYLES: Record<WorkflowStatus, string> = {
  "try-now": "bg-coral text-ink border-coral",
  "in-development": "bg-cobalt-soft text-cobalt border-cobalt",
  explore: "bg-transparent text-muted-foreground border-dashed border-muted-foreground",
};

const ICONS = { "try-now": Play, "in-development": Hammer, explore: CircleDashed } as const;

export function StatusBadge({ status, className }: { status: WorkflowStatus; className?: string }) {
  const Icon = ICONS[status];
  return (
    <span
      className={cn(
        "eyebrow inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 leading-none",
        STYLES[status],
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3" strokeWidth={2.5} />
      {STATUS_META[status].label}
    </span>
  );
}

export function StatusLegend({ className }: { className?: string }) {
  const order: WorkflowStatus[] = ["try-now", "in-development", "explore"];
  return (
    <dl className={cn("grid gap-6 sm:grid-cols-3", className)}>
      {order.map((status) => (
        <div key={status} className="border-t pt-4">
          <dt>
            <StatusBadge status={status} />
          </dt>
          <dd className="mt-3 text-sm text-muted-foreground">{STATUS_META[status].meaning}</dd>
        </div>
      ))}
    </dl>
  );
}
