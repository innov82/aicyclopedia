import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookmarkPlus, Hammer, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { z } from "zod";

import { saveTaskWithToast } from "@/components/save-task";
import { Button } from "@/components/ui/button";
import { WorkflowList, WorkflowRow } from "@/components/workflow-row";
import {
  CATEGORIES,
  EXAMPLE_TASKS,
  WORKFLOWS,
  hasSearchableWords,
  searchWorkflows,
} from "@/lib/workflows";

const MAX_QUERY = 200;

const TITLE = "Aicyclopedia — find the AI product being built for your job";
const DESCRIPTION =
  "Describe a real-world job and explore six focused AI products Aicyclopedia owns and is building for travel, money, home and business. All are in development.";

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
        <div className="shell pb-12 pt-8 sm:pb-20 sm:pt-16">
          <p className="eyebrow inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1.5 text-primary">
            <Hammer aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.5} />
            {WORKFLOWS.length} owned products · all in development
          </p>
          <h1 className="mt-5 max-w-4xl text-4xl font-semibold leading-[1.04] sm:text-6xl lg:text-7xl">
            What do you need to get done?
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:mt-5 sm:text-xl">
            Explore {WORKFLOWS.length} focused AI products for travel, money, home and business.
            Each is built, owned and operated by Aicyclopedia.
          </p>

          <form onSubmit={onSubmit} role="search" className="mt-7 max-w-3xl sm:mt-9">
            <label
              htmlFor="task"
              className="font-display text-xl font-semibold tracking-tight sm:text-2xl"
            >
              Describe your job
            </label>
            <div className="mt-3 flex items-center gap-2 rounded-2xl border border-input bg-card p-2 shadow-(--shadow-lift) focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/25 sm:p-3">
              <Search
                aria-hidden="true"
                className="ml-2 size-5 shrink-0 text-muted-foreground sm:ml-3 sm:size-6"
              />
              <input
                id="task"
                type="search"
                value={text}
                onChange={(event) => update(event.target.value)}
                placeholder="Type a job in a few words"
                autoComplete="off"
                maxLength={MAX_QUERY}
                aria-describedby="task-hint"
                className="min-w-0 flex-1 bg-transparent px-1 py-3 text-base text-foreground outline-hidden placeholder:text-muted-foreground sm:text-xl"
              />
              <Button
                type="submit"
                size="lg"
                className="h-12 rounded-xl px-4 text-base font-semibold sm:px-6"
              >
                Search
                <ArrowRight aria-hidden="true" className="hidden sm:block" />
              </Button>
            </div>
            <p id="task-hint" className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Matches your words to planned product descriptions only. It doesn't complete tasks.
            </p>
          </form>

          <div className="mt-6">
            <p className="eyebrow text-muted-foreground" id="examples-label">
              Try an example job
            </p>
            <ul
              aria-labelledby="examples-label"
              className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
            >
              {EXAMPLE_TASKS.map((example) => (
                <li key={example}>
                  <button
                    type="button"
                    onClick={() => update(example)}
                    className="h-full min-h-11 w-full cursor-pointer whitespace-normal rounded-xl border border-input bg-card px-3 py-2 text-center text-sm font-medium leading-snug transition-colors hover:border-primary hover:bg-accent hover:text-primary sm:w-auto sm:rounded-full sm:px-4"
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
        className="shell scroll-mt-6 pt-12 outline-hidden sm:pt-16"
      >
        {searching ? (
          <>
            <div className="grid grid-cols-[minmax(0,1fr)] items-end gap-5 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <p className="eyebrow text-primary">Your search</p>
                <h2
                  id="results-heading"
                  className="mt-3 text-3xl font-semibold wrap-break-word sm:text-4xl"
                >
                  “{trimmed}”
                </h2>
                <p role="status" className="mt-3 text-muted-foreground">
                  {results.length === 0
                    ? "No planned product matches this description."
                    : `${results.length} ${results.length === 1 ? "product matches" : "products match"} these words, closest first.`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  className="min-h-11"
                  onClick={() => saveTaskWithToast(trimmed)}
                >
                  <BookmarkPlus aria-hidden="true" />
                  Save to Workspace
                </Button>
                <Button variant="ghost" className="min-h-11" onClick={() => update("")}>
                  Clear
                </Button>
              </div>
            </div>

            {results.length > 0 ? (
              <div className="mt-7">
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
              <div className="mt-7 rounded-2xl border bg-card p-6 sm:p-10">
                <h3 className="text-2xl font-semibold">Try a different description.</h3>
                <p className="mt-3 max-w-2xl text-muted-foreground">
                  Use broader wording, browse all {WORKFLOWS.length} planned products, or save this
                  job in your Workspace. Saved jobs stay in this browser.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button className="min-h-11" onClick={() => saveTaskWithToast(trimmed)}>
                    <BookmarkPlus aria-hidden="true" />
                    Save this job
                  </Button>
                  <Button variant="outline" className="min-h-11" asChild>
                    <Link to="/workflows">See all products</Link>
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="max-w-3xl">
              <p className="eyebrow text-primary">The product roadmap</p>
              <h2 id="results-heading" className="mt-3 text-3xl font-semibold sm:text-4xl">
                Find the one made for your job
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                {trimmed !== ""
                  ? "Keep typing—a couple more words about the job will narrow this down."
                  : "Browse by job type, then open a product to see its planned output, what you would bring and its limits."}
              </p>
            </div>
            <div className="mt-10 space-y-10 sm:mt-12 sm:space-y-12">
              {CATEGORIES.map((category, index) => {
                const items = WORKFLOWS.filter((w) => w.category === category.id);
                return (
                  <section
                    key={category.id}
                    aria-labelledby={`cat-${category.id}`}
                    className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12"
                  >
                    <div>
                      <p className="eyebrow text-muted-foreground">
                        0{index + 1} · {items.length} {items.length === 1 ? "product" : "products"}
                      </p>
                      <h3 id={`cat-${category.id}`} className="mt-2 text-2xl font-semibold">
                        {category.name}
                      </h3>
                      <p className="mt-2 text-muted-foreground">{category.blurb}</p>
                      <Link
                        to="/workflows"
                        search={{ category: category.id }}
                        className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline lg:min-h-0"
                      >
                        Browse {category.name}
                        <ArrowRight aria-hidden="true" className="size-4" />
                      </Link>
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

      <section aria-labelledby="starting-point-heading" className="shell pt-16 sm:pt-24">
        <p className="eyebrow text-primary">A clearer starting point</p>
        <h2 id="starting-point-heading" className="mt-3 text-3xl font-semibold sm:text-4xl">
          See the plan behind each product
        </h2>
        <ul className="mt-7 grid gap-4 md:grid-cols-3">
          <li className="rounded-2xl border bg-card p-6 sm:p-7">
            <p className="eyebrow text-primary">01 · Search</p>
            <h3 className="mt-3 text-xl font-semibold">Use everyday words</h3>
            <p className="mt-3 text-muted-foreground">
              Describe the job in your own words. Search ranks the relevant product plans, including
              common synonyms.
            </p>
          </li>
          <li className="rounded-2xl border bg-card p-6 sm:p-7">
            <p className="eyebrow text-primary">02 · Compare</p>
            <h3 className="mt-3 text-xl font-semibold">Check outputs and limits</h3>
            <p className="mt-3 text-muted-foreground">
              Each page explains what the product is planned to produce, what you would bring and
              what it deliberately won't do.
            </p>
          </li>
          <li className="rounded-2xl border bg-card p-6 sm:p-7">
            <p className="eyebrow text-primary">03 · Save</p>
            <h3 className="mt-3 text-xl font-semibold">Keep your own notes</h3>
            <p className="mt-3 text-muted-foreground">
              Save a job to your Workspace. It stays in this browser, with no account and no sync.
            </p>
          </li>
        </ul>
      </section>

      <section className="shell grid gap-4 pt-16 sm:pt-24 md:grid-cols-2">
        <div className="rounded-2xl bg-secondary p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Keep a note of your jobs</h2>
          <p className="mt-3 text-muted-foreground">
            Your Workspace is a simple browser-local list. Add a task, revisit it here, or clear it
            whenever you want.
          </p>
          <Link
            to="/workspace"
            className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline sm:min-h-0"
          >
            Open your Workspace <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div className="rounded-2xl bg-secondary p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Why we're building this</h2>
          <p className="mt-3 text-muted-foreground">
            Most real jobs involve paperwork, numbers and a next step. We're building one focused,
            owned product per job—not another directory of other companies' tools.
          </p>
          <Link
            to="/about"
            className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline sm:min-h-0"
          >
            Read about Aicyclopedia <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
