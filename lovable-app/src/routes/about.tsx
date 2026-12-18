import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { PageIntro } from "@/components/page-intro";
import { WORKFLOWS } from "@/lib/workflows";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Aicyclopedia — what we're building and where it stands" },
      {
        name: "description",
        content:
          "Aicyclopedia builds, owns and runs a family of focused AI products, each made for one real-world job. The vision, where things stand and how products are released.",
      },
      { property: "og:title", content: "About Aicyclopedia" },
      {
        property: "og:description",
        content: "The vision, where things stand, and how Aicyclopedia will release its products.",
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

  return (
    <>
      <PageIntro eyebrow="About" title="One front door to products we build ourselves.">
        Aicyclopedia is one home for focused AI products, each made for a single real-world job.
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
              away with. Names like PointsGPT, Ad Leak Finder and TaxGPT are individual products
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
            Where things stand
          </h2>
          <div className="max-w-2xl space-y-5 text-lg leading-relaxed">
            <p>
              All {WORKFLOWS.length} products, {WORKFLOWS.map((w) => w.name).join(", ")}, are in
              development. Each page shows the job, an example, what you bring, what you get and
              how it works.
            </p>
            <p>
              {WORKFLOWS.filter((w) => w.preview !== null).length} of them have a hands-on preview
              on their page: an early piece of the product built from fixed rules and templates
              rather than an AI model. It runs in your browser, and what you type isn't sent
              anywhere or saved.
            </p>
            <p>
              The search on the home page matches your words to our product descriptions. It
              isn't a live AI answer.
            </p>
            <p>
              The Workspace is a simple list that stores your saved tasks in your own browser.
              There are no accounts, no sync between devices, no payments, and nothing here learns
              from other visitors.
            </p>
          </div>
        </section>

        <section aria-labelledby="growth" className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12">
          <h2 id="growth" className="text-2xl font-semibold">
            How products will be released
          </h2>
          <div className="max-w-2xl space-y-5 text-lg leading-relaxed">
            <p>
              A product is released when someone can bring the job and leave with something they
              can use. Capabilities will then be expanded based on real task
              completion and feedback. We don't have release dates to share.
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
              <Link to="/privacy" className="font-semibold text-primary underline underline-offset-4">
                Privacy
              </Link>{" "}
              page.
            </p>
          </div>
        </section>

        <Link
          to="/workflows"
          className="inline-flex items-center gap-2 text-lg font-semibold text-primary underline-offset-4 hover:underline"
        >
          See what we're building <ArrowRight aria-hidden="true" className="size-5" />
        </Link>
      </div>
    </>
  );
}
