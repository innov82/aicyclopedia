import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookmarkPlus, Check, CircleCheck, FileText, Hammer, Search, Send } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { z } from "zod";

import { BeforeAfter } from "@/components/before-after";
import { saveTaskWithToast } from "@/components/save-task";
import { Button } from "@/components/ui/button";
import { PreviewTag, WorkflowList, WorkflowRow } from "@/components/workflow-row";
import {
  CATEGORIES,
  EXAMPLE_TASKS,
  WORKFLOWS,
  hasSearchableWords,
  searchWorkflows,
} from "@/lib/workflows";

const MAX_QUERY = 200;

const TITLE = "Aicyclopedia — one place to get life's jobs done";
const DESCRIPTION =
  "One place for focused products that handle real jobs from first step to follow-up. Explore what Aicyclopedia is building for money, travel, home and business.";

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

  const previewCount = WORKFLOWS.filter((w) => w.preview !== null).length;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    resultsRef.current?.focus();
    resultsRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <>
      <section className="overflow-hidden border-b bg-hero-stage">
        <div className="shell pb-12 pt-8 sm:pb-20 sm:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] lg:gap-12">
            <div>
              <p className="eyebrow text-primary">One place. The whole job.</p>
              <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-[1.04] sm:text-6xl lg:text-[4.5rem]">
                Life has enough loose ends. <span className="text-primary">We handle the follow-through.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:mt-6 sm:text-xl">
                Aicyclopedia is building one home for the jobs that eat up your time. Dispute a
                wrong bill, get a permit moving, make your points into a real trip, or stop wasting
                ad spend. Each focused product takes a job from first step to a clear outcome.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg" className="min-h-12 px-6 text-base font-semibold">
                  <a href="#results">Explore the products <ArrowRight aria-hidden="true" /></a>
                </Button>
                <Button asChild variant="outline" size="lg" className="min-h-12 px-6 text-base">
                  <Link to="/workflows/$slug" params={{ slug: "bill-dispute-helper" }}>See an example</Link>
                </Button>
              </div>
            </div>
            <div className="hero-visual relative rounded-[2rem] border border-primary/15 p-5 shadow-(--shadow-lift) sm:p-8" aria-label="Illustration of a bill dispute progressing from review to follow-up">
              <div className="absolute -right-6 -top-6 size-44 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
              <div className="relative rounded-2xl border border-primary/10 bg-card p-5 shadow-(--shadow-lift) sm:p-7">
                <div className="flex items-center justify-between gap-3 border-b pb-5">
                  <div><p className="eyebrow text-primary">Example case</p><p className="mt-2 font-display text-xl font-semibold sm:text-2xl">A bill that looks wrong</p></div>
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent text-primary"><FileText aria-hidden="true" /></span>
                </div>
                <ol className="mt-6 space-y-5">
                  <li className="flex gap-3"><CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" /><div><p className="font-semibold">Review the charges</p><p className="text-sm text-muted-foreground">Find the error and gather the facts.</p></div></li>
                  <li className="flex gap-3"><Send aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" /><div><p className="font-semibold">Send your approved dispute</p><p className="text-sm text-muted-foreground">We take care of the letter and delivery.</p></div></li>
                  <li className="flex gap-3"><Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" /><div><p className="font-semibold">Follow through to an answer</p><p className="text-sm text-muted-foreground">Track replies, next steps and resolution.</p></div></li>
                </ol>
              </div>
              <p className="relative mt-4 px-1 text-xs font-medium text-muted-foreground">Illustration of the full service being built · Products are in development</p>
            </div>
          </div>

          <form onSubmit={onSubmit} role="search" className="mt-12 max-w-3xl sm:mt-16">
            <label
              htmlFor="task"
              className="font-display text-xl font-semibold tracking-tight sm:text-2xl"
            >
              What do you need to get done?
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
              Search our products by the job you need done.
            </p>
          </form>

          <div className="mt-5">
            <p className="sr-only" id="examples-label">
              Example jobs
            </p>
            <ul
              aria-labelledby="examples-label"
              className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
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

          <p className="mt-8 flex max-w-3xl items-start gap-3 rounded-2xl bg-accent p-4 leading-relaxed sm:mt-10 sm:items-center sm:px-5">
            <Hammer aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary sm:mt-0" strokeWidth={2.5} />
            <span>
              <strong className="font-semibold">In development.</strong> All {WORKFLOWS.length}{" "}
              products are still being built. {previewCount} already have a hands-on preview you
              can use in your browser.
            </span>
          </p>
        </div>
      </section>

      <section
        ref={resultsRef}
        id="results"
        tabIndex={-1}
        aria-labelledby="results-heading"
        className="shell scroll-mt-6 pt-12 outline-hidden sm:pt-20"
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
                    ? "None of our product descriptions match these words."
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
                  Use broader wording, browse all {WORKFLOWS.length} products, or save this job in
                  your Workspace. Saved jobs stay in this browser.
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
              <p className="eyebrow text-primary">Start with the job</p>
              <h2 id="results-heading" className="mt-3 text-3xl font-semibold sm:text-5xl">
                From what you have to what you need.
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                {trimmed !== ""
                  ? "Keep typing. A couple more words about the job will narrow this down."
                  : "Every product is designed to carry a task beyond the first draft. Here is what we are building across travel, money, home and business."}
              </p>
            </div>
            <div className="mt-10 space-y-12 sm:mt-14 sm:space-y-16">
              {CATEGORIES.map((category, index) => {
                const items = WORKFLOWS.filter((w) => w.category === category.id);
                return (
                  <section
                    key={category.id}
                    aria-labelledby={`cat-${category.id}`}
                    className="grid gap-5 border-t pt-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12 lg:pt-10"
                  >
                    <div>
                      <p className="eyebrow text-muted-foreground">0{index + 1}</p>
                      <h3 id={`cat-${category.id}`} className="mt-2 text-2xl font-semibold">
                        {category.name}
                      </h3>
                      <p className="mt-2 text-muted-foreground">{category.blurb}</p>
                    </div>
                    <ul className="space-y-4">
                      {items.map((workflow) => (
                        <li key={workflow.slug} className="rounded-2xl border bg-card p-5 sm:p-7">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                            <p className="eyebrow text-muted-foreground">{workflow.name}</p>
                            {workflow.preview && <PreviewTag />}
                          </div>
                          <h4 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                            {workflow.job}
                          </h4>
                          <p className="mt-3 leading-relaxed text-muted-foreground">{workflow.promise}</p>
                          <BeforeAfter
                            bring={workflow.example.bring}
                            leave={workflow.example.leave}
                            className="mt-5"
                          />
                          <Link
                            to="/workflows/$slug"
                            params={{ slug: workflow.slug }}
                            className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
                          >
                            {workflow.preview
                              ? `Try the ${workflow.name} preview`
                              : `See the plan for ${workflow.name}`}
                            <ArrowRight aria-hidden="true" className="size-4" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </>
        )}
      </section>

      <section aria-labelledby="family-heading" className="mt-16 border-y bg-secondary sm:mt-24">
        <div className="shell grid gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-primary">How the names fit together</p>
            <h2 id="family-heading" className="mt-3 text-3xl font-semibold sm:text-5xl">
              Aicyclopedia is the home. Each product has its own name.
            </h2>
            <div className="mt-5 space-y-4 text-lg leading-relaxed text-muted-foreground">
              <p>
                Think of Aicyclopedia as the publisher and each product as a title. PointsGPT is
                only about award travel. TaxGPT is only about tax paperwork. Each one has its own
                name, its own page and one job, so it can go deep on that job.
              </p>
              <p>
              Aicyclopedia is where they all live: one place to start, one place to see progress,
              and one team responsible for building the follow-through into every product.
              </p>
            </div>
            <Link
              to="/about"
              className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
            >
              Read about Aicyclopedia <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div>
            <p className="rounded-2xl bg-foreground px-5 py-4 font-display text-2xl font-semibold tracking-tight text-background">
              Aicyclopedia
              <span className="mt-1 block font-sans text-sm font-normal tracking-normal opacity-80">
                The company and the front door
              </span>
            </p>
            <ul aria-label="Products by job type" className="mt-3 grid gap-3 sm:grid-cols-2">
              {CATEGORIES.map((category) => (
                <li key={category.id} className="rounded-2xl border bg-card p-5">
                  <p className="eyebrow text-muted-foreground">{category.name}</p>
                  <ul className="mt-3 space-y-1">
                    {WORKFLOWS.filter((w) => w.category === category.id).map((workflow) => (
                      <li key={workflow.slug}>
                        <Link
                          to="/workflows/$slug"
                          params={{ slug: workflow.slug }}
                          className="inline-flex min-h-9 items-center font-display text-xl font-semibold tracking-tight underline-offset-4 hover:text-primary hover:underline"
                        >
                          {workflow.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="common-heading" className="shell pt-16 sm:pt-24">
        <p className="eyebrow text-primary">What every product shares</p>
        <h2 id="common-heading" className="mt-3 max-w-3xl text-3xl font-semibold sm:text-4xl">
          One stop, all the way through.
        </h2>
        <ul className="mt-7 grid gap-4 md:grid-cols-3">
          <li className="rounded-2xl border bg-card p-6 sm:p-7">
            <h3 className="text-xl font-semibold">It starts with your job</h3>
            <p className="mt-3 text-muted-foreground">
              Each product asks about one situation, in everyday words, and knows where that job
              usually gets stuck.
            </p>
          </li>
          <li className="rounded-2xl border bg-card p-6 sm:p-7">
            <h3 className="text-xl font-semibold">It uses what you already have</h3>
            <p className="mt-3 text-muted-foreground">
              Your balances, your quotes, your bill, your paperwork. Each product page shows
              exactly what to bring.
            </p>
          </li>
          <li className="rounded-2xl border bg-card p-6 sm:p-7">
            <h3 className="text-xl font-semibold">We stay with the job</h3>
            <p className="mt-3 text-muted-foreground">
              Approve the important decisions. The full products are designed to handle the next
              steps, track replies and show you where things stand until there is an answer.
            </p>
          </li>
        </ul>
      </section>

      <section className="shell grid gap-4 pt-16 sm:pt-24 md:grid-cols-2">
        <div className="rounded-2xl bg-secondary p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Keep a note of your jobs</h2>
          <p className="mt-3 text-muted-foreground">
            Your Workspace is a simple list saved in this browser. Add a job, come back to it, or
            clear it whenever you want.
          </p>
          <Link
            to="/workspace"
            className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline sm:min-h-0"
          >
            Open your Workspace <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div className="rounded-2xl bg-secondary p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">See every product</h2>
          <p className="mt-3 text-muted-foreground">
            Browse all {WORKFLOWS.length} by job type, with what each one asks for and what it
            gives back.
          </p>
          <Link
            to="/workflows"
            className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline sm:min-h-0"
          >
            Browse products <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
