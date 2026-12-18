import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

import { StatusBadge } from "@/components/status-badge";
import { STATUS_META, getCategory, type Workflow } from "@/lib/workflows";

interface WorkflowRowProps {
  workflow: Workflow;
  headingLevel: 2 | 3 | 4;
  showCategory?: boolean;
  matchedTerms?: readonly string[];
}

/** A bordered card that holds product rows. */
export function WorkflowList({ children }: { children: ReactNode }) {
  return <ul className="divide-y overflow-hidden rounded-2xl border bg-card">{children}</ul>;
}

export function WorkflowRow({ workflow, headingLevel, showCategory = false, matchedTerms }: WorkflowRowProps) {
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";
  return (
    <li>
      <Link
        to="/workflows/$slug"
        params={{ slug: workflow.slug }}
        className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 px-5 py-6 transition-colors hover:bg-secondary sm:px-7 sm:py-7"
      >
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
        <span className="flex shrink-0 items-center gap-3 text-sm font-semibold text-foreground group-hover:text-primary">
          <span className="hidden sm:inline">{STATUS_META[workflow.status].action}</span>
          <span className="grid size-10 place-items-center rounded-full border border-input bg-background transition-colors group-hover:border-primary">
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </span>
        </span>
      </Link>
    </li>
  );
}
