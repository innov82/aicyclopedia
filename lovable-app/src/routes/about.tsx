import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { PageIntro } from "@/components/page-intro";
import { StatusLegend } from "@/components/status-badge";
import { WORKFLOWS } from "@/lib/workflows";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Aicyclopedia — the vision and what exists today" },
      {
        name: "description",
        content:
          "Aicyclopedia builds, owns and operates a portfolio of focused AI products. Here is the vision, what actually works today, and how new capabilities get added.",
      },
      { property: "og:title", content: "About Aicyclopedia" },
      {
        property: "og:description",
        content: "The vision, what works today, and how Aicyclopedia grows: by real tasks completed.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/about" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: About,
});

function About() {
  const live = WORKFLOWS.filter((w) => w.status === "try-now");
  const upcoming = WORKFLOWS.filter((w) => w.status !== "try-now");

  return (
    <>
      <PageIntro eyebrow="About" title="Come with a job. Leave with progress.">
        Aicyclopedia is one place to bring a real-world job and find a workflow built to move it
        forward.
      </PageIntro>

      <div className="shell space-y-20 pt-14 sm:pt-20">
        <section aria-labelledby="vision" className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12">
          <h2 id="vision" className="text-2xl font-semibold">
            The vision
          </h2>
          <div className="max-w-2xl space-y-5 text-lg leading-relaxed">
            <p>
              Most jobs people bring to AI aren't questions. They're tasks with paperwork, numbers
              and a next step: planning a trip around points, getting ready for tax season, working
              out a permit, finding where an ad budget is leaking.
            </p>
            <p>
              Aicyclopedia is one front door to a portfolio of focused products that we build, own
              and operate ourselves, each shaped around a single job and the thing you should walk
              away with. Names like Ad Leak Finder, PointsGPT and TaxGPT are individual products
              with their own pages. Aicyclopedia is where you start.
            </p>
            <p className="text-muted-foreground">
              It is not a directory of other companies' tools: nothing here is a listing, referral
              or resale of someone else's product. And it is not a chatbot that improvises an
              answer to anything you type.
            </p>
          </div>
        </section>

        <section aria-labelledby="today" className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12">
          <h2 id="today" className="text-2xl font-semibold">
            What exists today
          </h2>
          <div className="max-w-2xl space-y-5 text-lg leading-relaxed">
            <p>
              {live.length === 1 ? "One workflow works" : `${live.length} workflows work`} on this
              site right now:{" "}
              {live.map((w) => (
                <Link
                  key={w.slug}
                  to="/workflows/ad-leak-finder"
                  className="font-semibold text-cobalt underline underline-offset-4"
                >
                  {w.name}
                </Link>
              ))}
              . It is rules-based, runs entirely in your browser, and does not connect to Google
              Ads.
            </p>
            <p>
              The other {upcoming.length} — {upcoming.map((w) => w.name).join(", ")} — are not
              built. Their pages describe what they would produce and what they won't do, and
              nothing on them pretends to run.
            </p>
            <p>
              The Workspace stores your saved tasks in your own browser. There are no accounts, no
              sync between devices, no payments, and nothing here learns from other visitors.
            </p>
          </div>
        </section>

        <section aria-labelledby="growth" className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12">
          <h2 id="growth" className="text-2xl font-semibold">
            How it grows
          </h2>
          <div className="max-w-2xl space-y-5 text-lg leading-relaxed">
            <p>
              Capabilities will be expanded based on real task completion and feedback. A workflow
              moves to “Try now” when someone can bring the job and leave with something usable,
              and not before.
            </p>
            <p className="text-muted-foreground">
              This site doesn't have a feedback or sign-up form yet, so we can't follow up with
              you from here. Tasks you save stay on your device.
            </p>
          </div>
        </section>

        <section aria-labelledby="who" className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12">
          <h2 id="who" className="text-2xl font-semibold">
            Who runs it
          </h2>
          <div className="max-w-2xl space-y-5 text-lg leading-relaxed">
            <p>
              Aicyclopedia is operated from Texas, USA. The same team builds and runs the site and
              every product on it.
            </p>
            <p className="text-muted-foreground">
              There isn't a public contact channel yet. When one is active it will be listed here
              and on the{" "}
              <Link to="/privacy" className="font-semibold text-cobalt underline underline-offset-4">
                Privacy
              </Link>{" "}
              page.
            </p>
          </div>
        </section>

        <section aria-labelledby="labels">
          <h2 id="labels" className="text-2xl font-semibold">
            The three labels
          </h2>
          <StatusLegend className="mt-6" />
        </section>

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-lg font-semibold text-cobalt underline-offset-4 hover:underline"
        >
          Start with a job <ArrowRight aria-hidden="true" className="size-5" />
        </Link>
      </div>
    </>
  );
}
