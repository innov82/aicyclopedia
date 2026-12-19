import { Link } from "@tanstack/react-router";
import { ArrowUpRight, FlaskConical } from "lucide-react";
import type { ReactNode } from "react";

import { StatusBadge } from "@/components/status-badge";
import { getCategory, workflowAction, type Workflow } from "@/lib/workflows";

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

/** Marks a product whose page has a hands-on preview. */
export function PreviewTag() {
  return (
    <span className="eyebrow inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary px-2.5 py-1 leading-none text-primary">
      <FlaskConical aria-hidden="true" className="size-3" strokeWidth={2.5} />
      Hands-on preview
    </span>
  );
}

export function WorkflowRow({
  workflow,
  headingLevel,
  showCategory = false,
  matchedTerms,
}: WorkflowRowProps) {
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";
  return (
    <li>
      <Link
        to="/workflows/$slug"
        params={{ slug: workflow.slug }}
        className="group block px-5 py-5 transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring sm:px-7 sm:py-6"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Heading className="font-display text-2xl font-semibold tracking-tight transition-colors group-hover:text-primary sm:text-3xl">
            {workflow.name}
          </Heading>
          <StatusBadge status={workflow.status} />
          {workflow.preview && <PreviewTag />}
        </div>
        <p className="mt-2 text-base font-medium sm:text-lg">{workflow.job}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">{workflow.promise}</p>
        {(showCategory || (matchedTerms && matchedTerms.length > 0)) && (
          <p className="eyebrow mt-3 leading-relaxed text-muted-foreground">
            {showCategory && getCategory(workflow.category).name}
            {showCategory && matchedTerms && matchedTerms.length > 0 && " · "}
            {matchedTerms && matchedTerms.length > 0 && `Matched on: ${matchedTerms.join(", ")}`}
          </p>
        )}
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-primary underline-offset-4 group-hover:underline">
            {workflowAction(workflow)}
          </span>
          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-input bg-background transition-colors group-hover:border-primary group-hover:bg-accent">
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </div>
      </Link>
    </li>
  );
}
