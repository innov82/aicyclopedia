import { createFileRoute } from "@tanstack/react-router";

import { ContactNote, LegalPage, type LegalSection } from "@/components/legal-page";
import { pageHead } from "@/lib/legal";

export const Route = createFileRoute("/accessibility")({
  head: () =>
    pageHead(
      "/accessibility",
      "Accessibility — Aicyclopedia",
      "How Aicyclopedia is built to be usable with a keyboard, a screen reader and on small screens, what has been checked, and what hasn't.",
    ),
  component: Accessibility,
});

const sections: LegalSection[] = [
  {
    id: "aim",
    heading: "What we aim for",
    body: (
      <p>
        We want everyone to be able to bring a job here and use what works. We build towards the
        Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. The site has not been
        independently audited, so we don't claim that it fully meets them.
      </p>
    ),
  },
  {
    id: "built",
    heading: "How the site is built",
    body: (
      <ul>
        <li>Every page has one main heading and headings in order.</li>
        <li>A “Skip to content” link is the first thing a keyboard reaches.</li>
        <li>Search, saving tasks, filters, file loading and downloads work from the keyboard, with a visible focus outline.</li>
        <li>Form fields have labels, and results and errors are announced to screen readers.</li>
        <li>Statuses such as “Try now” are written as text, not shown by colour alone.</li>
        <li>Pages reflow for phones without sideways scrolling of the page.</li>
      </ul>
    ),
  },
  {
    id: "checked",
    heading: "What has and hasn't been checked",
    body: (
      <>
        <p>
          We have checked the site ourselves with a keyboard and automated checks in a Chromium
          browser at phone and desktop sizes.
        </p>
        <p>
          It has not yet been tested with every screen reader, browser or assistive device, so you
          may find problems we haven't.
        </p>
      </>
    ),
  },
  {
    id: "limits",
    heading: "Known limits",
    body: (
      <ul>
        <li>The Ad Leak Finder results table can be wide; on small screens the table scrolls sideways inside its own area.</li>
        <li>Ad Leak Finder reads CSV files only, and its word lists are in English.</li>
      </ul>
    ),
  },
  {
    id: "report",
    heading: "Reporting a problem",
    body: <ContactNote about="accessibility problems" />,
  },
];

function Accessibility() {
  return (
    <LegalPage
      title="Accessibility"
      intro="How the site is built to be usable by everyone, and where we haven't checked yet."
      sections={sections}
    />
  );
}
