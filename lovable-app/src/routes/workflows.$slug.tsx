import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { BookmarkPlus, Clock } from "lucide-react";

import { PageIntro } from "@/components/page-intro";
import { saveTaskWithToast } from "@/components/save-task";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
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
      return { meta: [{ title: "Workflow not found — Aicyclopedia" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${workflow.name} (in development) — Aicyclopedia`;
    const description = `${workflow.job}. ${STATUS_META[workflow.status].label}: not available yet. See what it would produce.`;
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
      <h1 className="text-4xl font-semibold">This workflow page didn't load.</h1>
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

  return (
    <>
      <PageIntro
        eyebrow={
          <>
            <Link to="/workflows" search={{ category: category.id }} className="underline-offset-4 hover:underline">
              {category.name}
            </Link>
            <StatusBadge status={workflow.status} />
          </>
        }
        title={workflow.name}
      >
        {workflow.job}.
      </PageIntro>

      <div className="shell grid gap-14 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div className="min-w-0 space-y-14">
          <p className="text-xl leading-relaxed sm:text-2xl">{workflow.summary}</p>

          <section aria-labelledby="produces">
            <p className="eyebrow text-primary">The output</p>
            <h2 id="produces" className="mt-3 text-3xl font-semibold">
              What it is planned to produce
            </h2>
            <ol className="mt-6">
              {workflow.produces.map((item, index) => (
                <li key={item} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-2 border-t py-5 text-lg last:border-b">
                  <span className="eyebrow pt-1.5 text-muted-foreground">0{index + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="grid gap-12 sm:grid-cols-2">
            <section aria-labelledby="inputs">
              <h2 id="inputs" className="text-xl font-semibold">
                What you'd bring
              </h2>
              <ul className="mt-4 space-y-3 text-muted-foreground">
                {workflow.inputs.map((item) => (
                  <li key={item} className="border-l-2 border-primary pl-4">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="boundaries">
              <h2 id="boundaries" className="text-xl font-semibold">
                What it won't do
              </h2>
              <ul className="mt-4 space-y-3 text-muted-foreground">
                {workflow.boundaries.map((item) => (
                  <li key={item} className="border-l-2 border-input pl-4">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <aside aria-labelledby="coming-soon" className="h-fit rounded-2xl border bg-card p-6 sm:p-8 lg:sticky lg:top-8">
          <p className="eyebrow flex items-center gap-2 text-primary">
            <Clock aria-hidden="true" className="size-3.5" /> In development
          </p>
          <h2 id="coming-soon" className="mt-3 text-2xl font-semibold">
            This product isn't released and can't be used yet.
          </h2>
          <p className="mt-3 text-muted-foreground">
            There's nothing to run on this page, no waitlist, and no date we can promise. We can't
            notify you from this site.
          </p>
          <p className="mt-3 text-muted-foreground">
            If this is a job you have, you can keep it in your Workspace. It's saved in this
            browser only.
          </p>
          <Button
            variant="outline"
            className="mt-6 w-full"
            onClick={() => saveTaskWithToast(workflow.job, `From the ${workflow.name} page (not available yet).`)}
          >
            <BookmarkPlus aria-hidden="true" />
            Save this job to Workspace
          </Button>
        </aside>
      </div>
    </>
  );
}
