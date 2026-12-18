import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookmarkPlus, Hammer, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { z } from "zod";

import { saveTaskWithToast } from "@/components/save-task";
import { Button } from "@/components/ui/button";
import { WorkflowList, WorkflowRow } from "@/components/workflow-row";
import { CATEGORIES, EXAMPLE_TASKS, WORKFLOWS, hasSearchableWords, searchWorkflows } from "@/lib/workflows";

const MAX_QUERY = 200;

const TITLE = "Aicyclopedia — focused AI products for real-world jobs, in development";
const DESCRIPTION =
  "Aicyclopedia is building its own collection of focused AI products for travel, money, home and business jobs. Every product is in development; none is released yet. See what's planned.";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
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
      <section className="border-b">
        <div className="shell pb-16 pt-12 sm:pb-24 sm:pt-20">
          <p className="eyebrow inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1.5 text-primary">
            <Hammer aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
            In development · nothing is released yet
          </p>
          <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-[1.02] sm:text-6xl lg:text-7xl">
            Focused AI products for real-world jobs.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
            Aicyclopedia is building a collection of its own AI products, each made for one job in
            travel, money, home or business. We own and operate every one of them. All{" "}
            {WORKFLOWS.length} are still being built, so none can be used yet. This site shows what's
            planned.
          </p>

          <form onSubmit={onSubmit} role="search" className="mt-10 max-w-3xl">
            <label htmlFor="task" className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
              What do you need to get done?
            </label>
            <div className="mt-3 flex items-center gap-2 rounded-2xl border border-input bg-card p-2 shadow-(--shadow-lift) focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/25 sm:p-3">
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
                className="min-w-0 flex-1 bg-transparent px-1 py-3 text-lg text-foreground outline-hidden placeholder:text-muted-foreground sm:text-xl"
              />
              <Button type="submit" size="lg" className="h-12 rounded-xl px-4 text-base font-semibold sm:px-6">
                <span className="hidden sm:inline">Search products</span>
                <ArrowRight aria-hidden="true" />
                <span className="sr-only sm:hidden">Search products</span>
              </Button>
            </div>
            <p id="task-hint" className="mt-3 text-sm text-muted-foreground">
              This only matches your words against the descriptions of products we're building. It
              doesn't complete tasks or write answers.
            </p>
          </form>

          <div className="mt-8">
            <p className="eyebrow text-muted-foreground" id="examples-label">
              Example searches
            </p>
            <ul aria-labelledby="examples-label" className="mt-3 flex flex-wrap gap-2">
              {EXAMPLE_TASKS.map((example) => (
                <li key={example}>
                  <button
                    type="button"
                    onClick={() => update(example)}
                    className="cursor-pointer rounded-full border border-input bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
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
                <p className="eyebrow text-primary">Your search</p>
                <h2 id="results-heading" className="mt-3 text-3xl font-semibold wrap-break-word sm:text-5xl">
                  “{trimmed}”
                </h2>
                <p role="status" className="mt-3 text-muted-foreground">
                  {results.length === 0
                    ? "No product we're building matches this description."
                    : `${results.length} ${results.length === 1 ? "product" : "products"} in development ${results.length === 1 ? "matches" : "match"} these words, closest first. None can be used yet.`}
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
              <div className="mt-8">
                <WorkflowList>
                  {results.map((result) => (
                    <WorkflowRow
                      key={result.workflow.slug}
                      workflow={result.workflow}
                      headingLevel={3}
                      showCategory
                      matchedTerms={result.matchedTerms}
                    />
                  ))}
                </WorkflowList>
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border bg-card p-6 sm:p-10">
                <h3 className="text-2xl font-semibold">We aren't building for this job.</h3>
                <p className="mt-3 max-w-2xl text-muted-foreground">
                  None of the {WORKFLOWS.length} products in development fit these words, and we
                  won't invent an answer. You can keep the task in your Workspace (it stays in this
                  browser), try different wording, or look through everything that's planned.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button onClick={() => saveTaskWithToast(trimmed)}>
                    <BookmarkPlus aria-hidden="true" />
                    Save this task
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/workflows">See all products</Link>
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="max-w-3xl">
              <p className="eyebrow text-primary">The products</p>
              <h2 id="results-heading" className="mt-3 text-3xl font-semibold sm:text-5xl">
                What we're building
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                {trimmed !== ""
                  ? "Keep typing — a couple more words about the job will narrow this down."
                  : "Every product here is owned and being built by Aicyclopedia. This is not a directory of other companies' tools. Each page says what the product is planned to produce and what it won't do."}
              </p>
            </div>
            <div className="mt-12 space-y-12">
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
                    <WorkflowList>
                      {items.map((workflow) => (
                        <WorkflowRow key={workflow.slug} workflow={workflow} headingLevel={4} />
                      ))}
                    </WorkflowList>
                  </section>
                );
              })}
            </div>
          </>
        )}
      </section>

      <section aria-labelledby="stand-heading" className="shell pt-20 sm:pt-28">
        <p className="eyebrow text-primary">Where things stand</p>
        <h2 id="stand-heading" className="mt-3 text-3xl font-semibold sm:text-4xl">
          An honest picture of today
        </h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          <li className="rounded-2xl border bg-card p-6 sm:p-7">
            <h3 className="text-xl font-semibold">Our own products</h3>
            <p className="mt-3 text-muted-foreground">
              Aicyclopedia builds, owns and operates everything listed here. Nothing is a listing,
              referral or resale of someone else's tool.
            </p>
          </li>
          <li className="rounded-2xl border bg-card p-6 sm:p-7">
            <h3 className="text-xl font-semibold">All in development</h3>
            <p className="mt-3 text-muted-foreground">
              No product is released. There is nothing to run, no accounts, no pricing and no
              release date we can promise.
            </p>
          </li>
          <li className="rounded-2xl border bg-card p-6 sm:p-7">
            <h3 className="text-xl font-semibold">One front door</h3>
            <p className="mt-3 text-muted-foreground">
              Aicyclopedia is where you start. Each product has its own page describing the job it
              is being built for.
            </p>
          </li>
        </ul>
      </section>

      <section className="shell grid gap-4 pt-20 sm:pt-28 md:grid-cols-2">
        <div className="rounded-2xl bg-secondary p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Keep a note of your jobs</h2>
          <p className="mt-3 text-muted-foreground">
            The Workspace is a simple list that saves the tasks you type in this browser. No
            account, no sync, and you can delete everything in one click.
          </p>
          <Link to="/workspace" className="mt-4 inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline">
            Open your Workspace <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div className="rounded-2xl bg-secondary p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Why we're building this</h2>
          <p className="mt-3 text-muted-foreground">
            Most jobs people bring to AI are tasks with paperwork, numbers and a next step. We're
            building one focused product per job, and we'll release each only when it does that job.
          </p>
          <Link to="/about" className="mt-4 inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline">
            Read about Aicyclopedia <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
