import { createFileRoute, Link } from "@tanstack/react-router";

import { ContactNote, LegalPage, type LegalSection } from "@/components/legal-page";
import { pageHead } from "@/lib/legal";

export const Route = createFileRoute("/terms")({
  head: () =>
    pageHead(
      "/terms",
      "Terms of use — Aicyclopedia",
      "The terms for using Aicyclopedia: a free site with one working tool, no accounts or payments, and results that are for your own review, not professional advice.",
    ),
  component: Terms,
});

const sections: LegalSection[] = [
  {
    id: "about",
    heading: "About these terms",
    body: (
      <p>
        Aicyclopedia builds, owns and operates this site and the products on it, from Texas, USA.
        By using the site you agree to these terms. If you don't agree, please don't use it.
      </p>
    ),
  },
  {
    id: "service",
    heading: "What the site offers",
    body: (
      <>
        <p>
          The site is free. It has no accounts and takes no payments. Today it offers a task
          search over our own catalogue, a Workspace that saves tasks in your browser, and one
          working product, <Link to="/workflows/ad-leak-finder">Ad Leak Finder</Link>.
        </p>
        <p>
          Products labelled “In development” or “Explore” are not available. Their pages describe
          plans, which may change or never be released. Nothing on them is a promise of a future
          feature or date.
        </p>
      </>
    ),
  },
  {
    id: "advice",
    heading: "Not professional advice",
    body: (
      <>
        <p>
          Nothing on this site is tax, legal, financial, advertising or other professional advice.
        </p>
        <p>
          Ad Leak Finder applies fixed rules to the file you load. It flags search terms for you
          to review; it does not confirm that any spend was wasted, and it changes nothing in your
          Google Ads account. What you do with the results is your decision and your
          responsibility. Check them against your own records before acting.
        </p>
      </>
    ),
  },
  {
    id: "use",
    heading: "Using the site fairly",
    body: (
      <ul>
        <li>Only load files you have the right to use.</li>
        <li>Don't try to break, overload or gain unauthorised access to the site.</li>
        <li>Don't use the site to break the law.</li>
      </ul>
    ),
  },
  {
    id: "content",
    heading: "Your content and ours",
    body: (
      <>
        <p>
          Files you load and tasks you save stay on your device and remain yours. See{" "}
          <Link to="/privacy">Privacy</Link>.
        </p>
        <p>
          The Aicyclopedia name, the product names, the design and the text on this site belong to
          Aicyclopedia. You may use the site and the files it produces for your own purposes; please
          don't copy the site itself or present it as your own.
        </p>
        <p>
          Google Ads is a trademark of Google LLC. Aicyclopedia is not affiliated with or endorsed
          by Google.
        </p>
      </>
    ),
  },
  {
    id: "warranty",
    heading: "No guarantees",
    body: (
      <>
        <p>
          The site is provided as it is and as available. We work to keep it accurate and running,
          but we don't guarantee that it will be error-free, uninterrupted or right for a
          particular purpose.
        </p>
        <p>
          To the extent the law allows, Aicyclopedia is not liable for losses that result from
          using the site or relying on its results. Nothing in these terms limits rights you have
          that cannot be limited by law.
        </p>
      </>
    ),
  },
  {
    id: "law",
    heading: "Governing law",
    body: <p>These terms are governed by the laws of the State of Texas, USA.</p>,
  },
  {
    id: "changes",
    heading: "Changes and questions",
    body: (
      <>
        <p>
          We may update these terms as the site changes. The date at the top shows the latest
          version, and continuing to use the site means you accept it.
        </p>
        <ContactNote about="these terms" />
      </>
    ),
  },
];

function Terms() {
  return (
    <LegalPage
      title="Terms of use"
      intro="Plain terms for a free site with one working tool, no accounts and no payments."
      sections={sections}
    />
  );
}
