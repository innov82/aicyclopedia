import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowDown, BookmarkPlus } from "lucide-react";

import { BeforeAfter } from "@/components/before-after";
import { PageIntro } from "@/components/page-intro";
import { PREVIEWS } from "@/components/previews";
import { saveTaskWithToast } from "@/components/save-task";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { PreviewTag } from "@/components/workflow-row";
import { STATUS_META, getCategory, getWorkflow } from "@/lib/workflows";

export const Route = createFileRoute("/workflows/$slug")({
  loader: ({ params }) => {
    const workflow = getWorkflow(params.slug);
    if (!workflow) throw notFound();
    return { workflow };
  },
  head: ({ loaderData }) => {
    const workflow = loaderData?.workflow;
    if (!workflow) {
      return { meta: [{ title: "Product not found — Aicyclopedia" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${workflow.name} (in development) — Aicyclopedia`;
    const description = `${workflow.job}. ${workflow.preview ?? "See what you bring, what you get and how it works."} ${STATUS_META[workflow.status].label}.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: `/workflows/${workflow.slug}` },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `/workflows/${workflow.slug}` }],
    };
  },
  component: WorkflowDetail,
  notFoundComponent: WorkflowNotFound,
  errorComponent: WorkflowError,
});

function WorkflowNotFound() {
  const { slug } = Route.useParams();
  return (
    <div className="shell py-24">
      <p className="eyebrow text-primary">Not in the catalogue</p>
      <h1 className="mt-3 text-4xl font-semibold">There's no product called “{slug}”.</h1>
      <p className="mt-4 text-muted-foreground">It may have been renamed, or it never existed.</p>
      <Button asChild className="mt-8">
        <Link to="/workflows">See all products</Link>
      </Button>
    </div>
  );
}

function WorkflowError({ error }: ErrorComponentProps) {
  return (
    <div className="shell py-24">
      <h1 className="text-4xl font-semibold">This product page didn't load.</h1>
      <p className="mt-4 text-muted-foreground">
        {error instanceof Error ? error.message : "Something went wrong."}
      </p>
      <Button asChild className="mt-8">
        <Link to="/workflows">See all products</Link>
      </Button>
    </div>
  );
}

function WorkflowDetail() {
  const { workflow } = Route.useLoaderData();
  const category = getCategory(workflow.category);
  const Preview = PREVIEWS[workflow.slug];

  return (
    <>
      <PageIntro
        eyebrow={
          <>
            <Link to="/workflows" search={{ category: category.id }} className="underline-offset-4 hover:underline">
              {category.name}
            </Link>
            <StatusBadge status={workflow.status} />
            {Preview && <PreviewTag />}
          </>
        }
        title={workflow.name}
      >
        <p>{workflow.promise}</p>
        {Preview && (
          <Button asChild size="lg" className="mt-6 min-h-12 px-6 text-base font-semibold">
            <a href="#preview">
              Try the preview
              <ArrowDown aria-hidden="true" />
            </a>
          </Button>
        )}
      </PageIntro>

      <div className="shell space-y-14 pt-10 sm:space-y-20 sm:pt-16">
        <section aria-labelledby="the-job" className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <div>
            <p className="eyebrow text-primary">The full product we're building</p>
            <h2 id="the-job" className="mt-3 text-3xl font-semibold">
              {workflow.job}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{workflow.summary}</p>
          </div>
          <div>
            <p className="eyebrow text-primary">For example</p>
            <BeforeAfter bring={workflow.example.bring} leave={workflow.example.leave} className="mt-3" />
          </div>
        </section>

        <div className="grid gap-10 border-y py-10 md:grid-cols-3 md:gap-8 sm:py-14">
          <section aria-labelledby="inputs">
            <h2 id="inputs" className="text-xl font-semibold">
              What you bring
            </h2>
            <ul className="mt-4 space-y-3">
              {workflow.inputs.map((item) => (
                <li key={item} className="border-l-2 border-input pl-4">
                  {item}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="produces">
            <h2 id="produces" className="text-xl font-semibold">
              The intended outcome
            </h2>
            <ul className="mt-4 space-y-3">
              {workflow.produces.map((item) => (
                <li key={item} className="border-l-2 border-primary pl-4">
                  {item}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="steps">
            <h2 id="steps" className="text-xl font-semibold">
              The planned journey
            </h2>
            <ol className="mt-4 space-y-3">
              {workflow.steps.map((item, index) => (
                <li key={item} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-1">
                  <span className="eyebrow pt-1 text-primary">{index + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {Preview && (
          <div id="preview" className="scroll-mt-6">
            <Preview />
          </div>
        )}

        <section
          aria-labelledby="status"
          className="grid gap-8 rounded-2xl border bg-card p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center"
        >
          <div className="max-w-3xl">
            <h2 id="status" className="text-xl font-semibold">
              Good to know
            </h2>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li>
                {workflow.name} is in development and hasn't been released.{" "}
                {Preview
                  ? "The preview on this page is an early piece of it."
                  : "This page describes the plan."}
              </li>
              {workflow.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
          <Button
            variant="outline"
            className="min-h-11"
            onClick={() => saveTaskWithToast(workflow.job, `From the ${workflow.name} page.`)}
          >
            <BookmarkPlus aria-hidden="true" />
            Save this job to Workspace
          </Button>
        </section>
      </div>
    </>
  );
}
