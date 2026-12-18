import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { PageIntro } from "@/components/page-intro";
import { LEGAL_PAGES, LEGAL_UPDATED } from "@/lib/legal";

export interface LegalSection {
  id: string;
  heading: string;
  body: ReactNode;
}

/** Shared layout for the policy pages: plain headings on the left, readable text on the right. */
export function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <>
      <PageIntro eyebrow="Policies" title={title}>
        {intro}
      </PageIntro>
      <div className="shell pt-10 sm:pt-14">
        <p className="text-sm text-muted-foreground">Last updated {LEGAL_UPDATED}</p>
        <div className="mt-10 space-y-14">
          {sections.map((section) => (
            <section
              key={section.id}
              aria-labelledby={section.id}
              className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12"
            >
              <h2 id={section.id} className="text-2xl font-semibold">
                {section.heading}
              </h2>
              <div className="max-w-2xl space-y-4 text-lg leading-relaxed [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-2">
                {section.body}
              </div>
            </section>
          ))}
        </div>
        <nav aria-label="Policies" className="mt-16 border-t pt-6">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
            {LEGAL_PAGES.map((page) => (
              <li key={page.to}>
                <Link
                  to={page.to}
                  className="underline-offset-4 hover:underline data-[status=active]:text-muted-foreground"
                >
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}

/** There is no working public contact channel yet; say so instead of publishing a dead address. */
export function ContactNote({ about }: { about: string }) {
  return (
    <p>
      Aicyclopedia doesn't have a public contact channel yet, so there is currently no address to
      write to about {about}. One will be listed on this page as soon as it is active.
    </p>
  );
}
