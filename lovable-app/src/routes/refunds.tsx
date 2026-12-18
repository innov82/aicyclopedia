import { createFileRoute, Link } from "@tanstack/react-router";

import { ContactNote, LegalPage, type LegalSection } from "@/components/legal-page";
import { pageHead } from "@/lib/legal";

export const Route = createFileRoute("/refunds")({
  head: () =>
    pageHead(
      "/refunds",
      "Refunds — Aicyclopedia",
      "Aicyclopedia doesn't sell anything or take payments today, so there is nothing to refund. This page says what will happen before that changes.",
    ),
  component: Refunds,
});

const sections: LegalSection[] = [
  {
    id: "today",
    heading: "Nothing is sold here today",
    body: (
      <>
        <p>
          Aicyclopedia is free to use. There are no paid plans, no subscriptions, no checkout and
          no way to enter payment details anywhere on this site. We have never charged a visitor,
          so there are no purchases to refund.
        </p>
        <p>
          If someone asks you to pay for Aicyclopedia or for{" "}
          <Link to="/workflows/ad-leak-finder">Ad Leak Finder</Link>, that request did not come
          from this site.
        </p>
      </>
    ),
  },
  {
    id: "later",
    heading: "If that changes",
    body: (
      <p>
        If a paid product is ever introduced, the price and a full refund policy will be published
        on this page before anyone can be charged.
      </p>
    ),
  },
  {
    id: "questions",
    heading: "Questions",
    body: <ContactNote about="billing" />,
  },
];

function Refunds() {
  return (
    <LegalPage
      title="Refunds"
      intro="There are no payments on Aicyclopedia, so there is nothing to refund."
      sections={sections}
    />
  );
}
