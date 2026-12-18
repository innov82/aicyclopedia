import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

import { StatusBadge } from "@/components/status-badge";
import { STATUS_META, getCategory, type Workflow } from "@/lib/workflows";
import { cn } from "@/lib/utils";

interface WorkflowRowProps {
  workflow: Workflow;
  headingLevel: 2 | 3 | 4;
  showCategory?: boolean;
  matchedTerms?: readonly string[];
}

const rowClass =
  "group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 py-6 transition-colors hover:bg-secondary sm:px-4 sm:py-7";

/** The working workflow has its own page; the rest share the detail page. */
function RowLink({ workflow, children }: { workflow: Workflow; children: ReactNode }) {
  if (workflow.slug === "ad-leak-finder") {
    return (
      <Link to="/workflows/ad-leak-finder" className={rowClass}>
        {children}
      </Link>
    );
  }
  return (
    <Link to="/workflows/$slug" params={{ slug: workflow.slug }} className={rowClass}>
      {children}
    </Link>
  );
}

export function WorkflowRow({ workflow, headingLevel, showCategory = false, matchedTerms }: WorkflowRowProps) {
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";
  const live = workflow.status === "try-now";
  return (
    <li className="border-t last:border-b">
      <RowLink workflow={workflow}>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <Heading className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {workflow.name}
            </Heading>
            <StatusBadge status={workflow.status} />
          </div>
          <p className="mt-2 text-base text-muted-foreground sm:text-lg">{workflow.job}</p>
          {(showCategory || (matchedTerms && matchedTerms.length > 0)) && (
            <p className="eyebrow mt-3 text-muted-foreground">
              {showCategory && getCategory(workflow.category).name}
              {showCategory && matchedTerms && matchedTerms.length > 0 && " · "}
              {matchedTerms && matchedTerms.length > 0 && `Matched on: ${matchedTerms.join(", ")}`}
            </p>
          )}
        </div>
        <span
          className={cn(
            "flex shrink-0 items-center gap-2 text-sm font-semibold",
            live ? "text-coral-deep" : "text-foreground",
          )}
        >
          <span className="hidden sm:inline">{STATUS_META[workflow.status].action}</span>
          <span
            className={cn(
              "grid size-10 place-items-center rounded-full border transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
              live ? "border-coral bg-coral text-ink" : "border-input bg-card",
            )}
          >
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </span>
        </span>
      </RowLink>
    </li>
  );
}
