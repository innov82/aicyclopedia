import { Hammer } from "lucide-react";

import { STATUS_META, type WorkflowStatus } from "@/lib/workflows";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: WorkflowStatus; className?: string }) {
  return (
    <span
      className={cn(
        "eyebrow inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 leading-none text-primary",
        className,
      )}
    >
      <Hammer aria-hidden="true" className="size-3" strokeWidth={2.5} />
      {STATUS_META[status].label}
    </span>
  );
}
