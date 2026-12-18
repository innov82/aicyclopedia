import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { PageIntro } from "@/components/page-intro";
import { WorkflowList, WorkflowRow } from "@/components/workflow-row";
import { CATEGORIES, STATUS_META, WORKFLOWS, isCategoryId } from "@/lib/workflows";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/workflows/")({
  validateSearch: z.object({ category: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Products in development — Aicyclopedia" },
      {
        name: "description",
        content:
          "Every product Aicyclopedia is building, by job type: Travel & points, Money & taxes, Home & property, Business. All are in development; several have a hands-on preview.",
      },
      { property: "og:title", content: "Products in development — Aicyclopedia" },
      {
        property: "og:description",
        content: "The products Aicyclopedia is building, by job type. In development, with hands-on previews.",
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
  "inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors";
const chipOn = "border-primary bg-primary text-primary-foreground";
const chipOff = "border-input bg-card hover:border-primary hover:text-primary";

function Workflows() {
  const { category } = Route.useSearch();
  const active = isCategoryId(category) ? category : null;
  const categories = active ? CATEGORIES.filter((c) => c.id === active) : CATEGORIES;
  const previewCount = WORKFLOWS.filter((w) => w.preview !== null).length;

  return (
    <>
      <PageIntro eyebrow="The catalogue" title="Products by job">
        {WORKFLOWS.length} products across four job types, all built and run by Aicyclopedia. Open
        one to see what you bring and what you get
        {previewCount > 0 ? `; ${previewCount} have a hands-on preview you can use now.` : "."}
      </PageIntro>

      <div className="shell pt-10 sm:pt-14">
        <nav aria-label="Filter by category" className="flex flex-wrap gap-2">
          <Link
            to="/workflows"
            aria-current={active === null ? "true" : undefined}
            className={cn(chip, active === null ? chipOn : chipOff)}
          >
            All
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to="/workflows"
              search={{ category: c.id }}
              aria-current={active === c.id ? "true" : undefined}
              className={cn(chip, active === c.id ? chipOn : chipOff)}
            >
              {c.name}
            </Link>
          ))}
        </nav>

        <div className="mt-10 space-y-10 sm:mt-12 sm:space-y-12">
          {categories.map((c) => {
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
                <WorkflowList>
                  {items.map((workflow) => (
                    <WorkflowRow key={workflow.slug} workflow={workflow} headingLevel={3} />
                  ))}
                </WorkflowList>
              </section>
            );
          })}
        </div>

        <section aria-labelledby="legend-heading" className="mt-20">
          <h2 id="legend-heading" className="text-2xl font-semibold">
            What “In development” means
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            {STATUS_META["in-development"].meaning}
          </p>
        </section>
      </div>
    </>
  );
}
