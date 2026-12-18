import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookmarkPlus, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { z } from "zod";

import { saveTaskWithToast } from "@/components/save-task";
import { StatusLegend } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { WorkflowRow } from "@/components/workflow-row";
import { CATEGORIES, EXAMPLE_TASKS, WORKFLOWS, hasSearchableWords, searchWorkflows } from "@/lib/workflows";

const MAX_QUERY = 200;

export const Route = createFileRoute("/")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Aicyclopedia — What do you need to get done?" },
      {
        name: "description",
        content:
          "Describe a real-world job and find the product Aicyclopedia has built for it. Travel, money, home and business — our own products, with honest labels for what works today.",
      },
      { property: "og:title", content: "Aicyclopedia — What do you need to get done?" },
      {
        property: "og:description",
        content: "Come with a job. Leave with progress. Focused products built and run by Aicyclopedia, labelled honestly.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Home,
});

function Home() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [text, setText] = useState(q ?? "");
  const resultsRef = useRef<HTMLElement>(null);

  // Follow the address bar when it changes from outside (back button, a Workspace link).
  useEffect(() => {
    setText((current) => (current === (q ?? "") ? current : (q ?? "")));
  }, [q]);

  const update = (value: string) => {
    const next = value.slice(0, MAX_QUERY);
    setText(next);
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, q: next === "" ? undefined : next }),
      replace: true,
      resetScroll: false,
    });
  };

  const trimmed = text.trim();
  const searching = hasSearchableWords(trimmed);
  const results = useMemo(() => (searching ? searchWorkflows(trimmed) : []), [searching, trimmed]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    resultsRef.current?.focus();
    resultsRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <>
      <section className="ink-panel">
        <div className="shell pb-16 pt-12 sm:pb-24 sm:pt-20">
          <p className="eyebrow text-coral">Come with a job. Leave with progress.</p>
          <h1 className="mt-6 max-w-5xl text-5xl font-semibold leading-[0.98] sm:text-7xl lg:text-8xl">
            <label htmlFor="task">What do you need to get done?</label>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-ink-muted sm:text-xl">
            Bring a real-world job. Aicyclopedia points you to the focused product we've built for
            it, and tells you plainly what works today.
          </p>

          <form onSubmit={onSubmit} role="search" className="mt-8 max-w-3xl">
            <div className="flex items-center gap-2 rounded-2xl bg-card p-2 shadow-(--shadow-lift) focus-within:ring-3 focus-within:ring-cobalt-bright sm:p-3">
              <Search aria-hidden="true" className="ml-2 size-5 shrink-0 text-muted-foreground sm:ml-3 sm:size-6" />
              <input
                id="task"
                type="search"
                value={text}
                onChange={(event) => update(event.target.value)}
                placeholder="Describe the job in a few words"
                autoComplete="off"
                maxLength={MAX_QUERY}
                aria-describedby="task-hint"
                className="min-w-0 flex-1 bg-transparent px-1 py-3 text-lg text-foreground outline-hidden placeholder:text-muted-foreground sm:text-2xl"
              />
              <Button type="submit" size="lg" className="h-12 rounded-xl px-4 text-base font-semibold sm:h-14 sm:px-6">
                <span className="hidden sm:inline">Find a workflow</span>
                <ArrowRight aria-hidden="true" />
                <span className="sr-only sm:hidden">Find a workflow</span>
              </Button>
            </div>
            <p id="task-hint" className="mt-4 text-sm text-ink-muted">
              This matches your words against the workflows we own. It doesn't write answers or
              send what you type anywhere.
            </p>
          </form>

          <div className="mt-8">
            <p className="eyebrow text-ink-muted" id="examples-label">
              Try one
            </p>
            <ul aria-labelledby="examples-label" className="mt-3 flex flex-wrap gap-2">
              {EXAMPLE_TASKS.map((example) => (
                <li key={example}>
                  <button
                    type="button"
                    onClick={() => update(example)}
                    className="cursor-pointer rounded-full border border-ink-border bg-ink-raised px-4 py-2 text-sm font-medium text-ink-foreground transition-colors hover:border-coral hover:text-coral"
                  >
                    {example}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section
        ref={resultsRef}
        id="results"
        tabIndex={-1}
        aria-labelledby="results-heading"
        className="shell scroll-mt-6 pt-14 outline-hidden sm:pt-20"
      >
        {searching ? (
          <>
            <div className="grid grid-cols-[minmax(0,1fr)] items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <p className="eyebrow text-coral-deep">Your job</p>
                <h2 id="results-heading" className="mt-3 text-3xl font-semibold wrap-break-word sm:text-5xl">
                  “{trimmed}”
                </h2>
                <p role="status" className="mt-3 text-muted-foreground">
                  {results.length === 0
                    ? "No Aicyclopedia workflow matches this yet."
                    : `${results.length} ${results.length === 1 ? "workflow matches" : "workflows match"}, best fit first.`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => saveTaskWithToast(trimmed)}>
                  <BookmarkPlus aria-hidden="true" />
                  Save to Workspace
                </Button>
                <Button variant="ghost" onClick={() => update("")}>
                  Clear
                </Button>
              </div>
            </div>

            {results.length > 0 ? (
              <ul className="mt-8">
                {results.map((result) => (
                  <WorkflowRow
                    key={result.workflow.slug}
                    workflow={result.workflow}
                    headingLevel={3}
                    showCategory
                    matchedTerms={result.matchedTerms}
                  />
                ))}
              </ul>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-input p-6 sm:p-10">
                <h3 className="text-2xl font-semibold">We haven't built for this job.</h3>
                <p className="mt-3 max-w-2xl text-muted-foreground">
                  Aicyclopedia only shows workflows it owns, and none of the {WORKFLOWS.length} in
                  the catalogue fit these words. We won't invent an answer. You can keep the task
                  in your Workspace (it stays in this browser), try different wording, or look
                  through everything that exists.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button onClick={() => saveTaskWithToast(trimmed)}>
                    <BookmarkPlus aria-hidden="true" />
                    Save this task
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/workflows">Browse all workflows</Link>
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="max-w-3xl">
              <p className="eyebrow text-coral-deep">The catalogue</p>
              <h2 id="results-heading" className="mt-3 text-3xl font-semibold sm:text-5xl">
                Jobs we're building for
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                {trimmed !== ""
                  ? "Keep typing — a couple more words about the job will narrow this down."
                  : "Every product here is built, owned and operated by Aicyclopedia. This is not a directory of other companies' tools. One runs today. The others say plainly that they don't."}
              </p>
            </div>
            <div className="mt-12 space-y-14">
              {CATEGORIES.map((category, index) => {
                const items = WORKFLOWS.filter((w) => w.category === category.id);
                return (
                  <section
                    key={category.id}
                    aria-labelledby={`cat-${category.id}`}
                    className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12"
                  >
                    <div>
                      <p className="eyebrow text-muted-foreground">0{index + 1}</p>
                      <h3 id={`cat-${category.id}`} className="mt-2 text-2xl font-semibold">
                        {category.name}
                      </h3>
                      <p className="mt-2 text-muted-foreground">{category.blurb}</p>
                    </div>
                    <ul>
                      {items.map((workflow) => (
                        <WorkflowRow key={workflow.slug} workflow={workflow} headingLevel={4} />
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </>
        )}
      </section>

      <section aria-labelledby="status-heading" className="shell pt-20 sm:pt-28">
        <div className="grid gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12">
          <div>
            <p className="eyebrow text-coral-deep">Honest labels</p>
            <h2 id="status-heading" className="mt-3 text-3xl font-semibold">
              What each status means
            </h2>
          </div>
          <StatusLegend />
        </div>
      </section>

      <section aria-labelledby="today-heading" className="shell pt-20 sm:pt-28">
        <div className="ink-panel overflow-hidden rounded-3xl p-7 sm:p-12 lg:p-16">
          <p className="eyebrow text-coral">Working today</p>
          <h2 id="today-heading" className="mt-4 max-w-3xl text-4xl font-semibold sm:text-6xl">
            Ad Leak Finder
          </h2>
          <p className="mt-5 max-w-2xl text-lg text-ink-muted">
            Load a Google Ads Search terms CSV and get a list of terms worth a second look, with the
            reason for each. Rules-based, runs in your browser, changes nothing in your account.
          </p>
          <ul className="mt-8 grid gap-x-10 gap-y-3 text-ink-foreground sm:grid-cols-2">
            <li className="border-t border-ink-border pt-3">Your file is read in this browser and never uploaded</li>
            <li className="border-t border-ink-border pt-3">Flagged spend is shown as “for review”, not confirmed waste</li>
            <li className="border-t border-ink-border pt-3">Sample data included if you don't have an export handy</li>
            <li className="border-t border-ink-border pt-3">Download the review list as a CSV</li>
          </ul>
          <Button asChild size="lg" className="mt-10 h-12 rounded-xl px-6 text-base font-semibold">
            <Link to="/workflows/ad-leak-finder">
              Open Ad Leak Finder
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      <section className="shell grid gap-12 pt-20 sm:pt-28 md:grid-cols-2">
        <div className="border-t pt-6">
          <h2 className="text-2xl font-semibold">Keep your jobs in one place</h2>
          <p className="mt-3 text-muted-foreground">
            The Workspace saves the tasks you type in this browser so you can come back to them. No
            account, no sync, and you can delete everything in one click.
          </p>
          <Link to="/workspace" className="mt-4 inline-flex items-center gap-2 font-semibold text-cobalt underline-offset-4 hover:underline">
            Open your Workspace <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div className="border-t pt-6">
          <h2 className="text-2xl font-semibold">One front door, our own products</h2>
          <p className="mt-3 text-muted-foreground">
            Aicyclopedia is the front door to focused products we build, own and operate ourselves,
            each with its own page. We add capabilities when a real task has been completed with
            them, not before.
          </p>
          <Link to="/about" className="mt-4 inline-flex items-center gap-2 font-semibold text-cobalt underline-offset-4 hover:underline">
            Read about Aicyclopedia <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
