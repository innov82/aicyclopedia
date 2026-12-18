import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { PageIntro } from "@/components/page-intro";
import { StatusLegend } from "@/components/status-badge";
import { WorkflowRow } from "@/components/workflow-row";
import { CATEGORIES, WORKFLOWS, isCategoryId } from "@/lib/workflows";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/workflows/")({
  validateSearch: z.object({ category: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Browse workflows — Aicyclopedia" },
      {
        name: "description",
        content:
          "Every Aicyclopedia workflow by category — Travel & points, Money & taxes, Home & property, Business — with its real status: Try now, In development or Explore.",
      },
      { property: "og:title", content: "Browse workflows — Aicyclopedia" },
      {
        property: "og:description",
        content: "Aicyclopedia's own workflows, by category, with honest availability.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/workflows" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/workflows" }],
  }),
  component: Workflows,
});

const chip =
  "rounded-full border px-4 py-2 text-sm font-medium transition-colors aria-[current=true]:border-foreground aria-[current=true]:bg-foreground aria-[current=true]:text-background";

function Workflows() {
  const { category } = Route.useSearch();
  const active = isCategoryId(category) ? category : null;
  const categories = active ? CATEGORIES.filter((c) => c.id === active) : CATEGORIES;
  const liveCount = WORKFLOWS.filter((w) => w.status === "try-now").length;

  return (
    <>
      <PageIntro eyebrow="The catalogue" title="Browse workflows">
        {WORKFLOWS.length} products, all built, owned and operated by Aicyclopedia. {liveCount} works today; the rest
        tell you exactly where they stand.
      </PageIntro>

      <div className="shell pt-10 sm:pt-14">
        <nav aria-label="Filter by category" className="flex flex-wrap gap-2">
          <Link
            to="/workflows"
            aria-current={active === null ? "true" : undefined}
            className={cn(chip, "border-input hover:border-foreground")}
          >
            All
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to="/workflows"
              search={{ category: c.id }}
              aria-current={active === c.id ? "true" : undefined}
              className={cn(chip, "border-input hover:border-foreground")}
            >
              {c.name}
            </Link>
          ))}
        </nav>

        <div className="mt-12 space-y-14">
          {categories.map((c, index) => {
            const items = WORKFLOWS.filter((w) => w.category === c.id);
            return (
              <section
                key={c.id}
                aria-labelledby={`cat-${c.id}`}
                className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12"
              >
                <div>
                  <p className="eyebrow text-muted-foreground">
                    0{CATEGORIES.findIndex((x) => x.id === c.id) + 1}
                  </p>
                  <h2 id={`cat-${c.id}`} className="mt-2 text-2xl font-semibold">
                    {c.name}
                  </h2>
                  <p className="mt-2 text-muted-foreground">{c.blurb}</p>
                </div>
                <ul>
                  {items.map((workflow) => (
                    <WorkflowRow key={workflow.slug} workflow={workflow} headingLevel={3} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <section aria-labelledby="legend-heading" className="mt-20">
          <h2 id="legend-heading" className="text-2xl font-semibold">
            What each status means
          </h2>
          <StatusLegend className="mt-6" />
        </section>
      </div>
    </>
  );
}
