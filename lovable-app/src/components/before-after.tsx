import { ArrowDown, ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

/** A concrete example of a job: what a person arrives with and what they leave with. */
export function BeforeAfter({
  bring,
  leave,
  className,
}: {
  bring: string;
  leave: string;
  className?: string;
}) {
  return (
    <dl
      className={cn(
        "grid items-stretch gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-3",
        className,
      )}
    >
      <div className="rounded-xl bg-secondary p-4">
        <dt className="eyebrow text-muted-foreground">You bring</dt>
        <dd className="mt-2 leading-relaxed">{bring}</dd>
      </div>
      <div aria-hidden="true" className="grid place-items-center text-primary">
        <ArrowDown className="size-5 sm:hidden" />
        <ArrowRight className="hidden size-5 sm:block" />
      </div>
      <div className="rounded-xl bg-accent p-4">
        <dt className="eyebrow text-primary">You leave with</dt>
        <dd className="mt-2 leading-relaxed">{leave}</dd>
      </div>
    </dl>
  );
}
