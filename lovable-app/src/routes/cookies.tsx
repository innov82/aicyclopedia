import { createFileRoute, Link } from "@tanstack/react-router";

import { LegalPage, type LegalSection } from "@/components/legal-page";
import { pageHead } from "@/lib/legal";

export const Route = createFileRoute("/cookies")({
  head: () =>
    pageHead(
      "/cookies",
      "Cookies — Aicyclopedia",
      "Aicyclopedia sets no advertising or analytics cookies. One strictly necessary hosting cookie is used, and saved tasks sit in your browser's local storage.",
    ),
  component: Cookies,
});

const sections: LegalSection[] = [
  {
    id: "cookies",
    heading: "Cookies",
    body: (
      <>
        <p>
          Our hosting provider sets one strictly necessary cookie. It makes sure every page you
          load comes from the same version of the site. It holds no information about you and
          expires within 7 days.
        </p>
        <p>
          Aicyclopedia sets no other cookies: none for advertising, none for analytics and none for
          remembering who you are. That is why there is no cookie banner.
        </p>
      </>
    ),
  },
  {
    id: "storage",
    heading: "Local storage",
    body: (
      <>
        <p>
          Local storage is not a cookie, but it is also kept in your browser, so here is what we
          put there:
        </p>
        <ul>
          <li>
            <strong>Your saved tasks and notes</strong>, only after you choose to save one. They
            stay on this device and are never sent to us.
          </li>
        </ul>
        <p>
          You can remove them from the <Link to="/workspace">Workspace</Link> page or by clearing
          this site's data in your browser settings. Files loaded into Ad Leak Finder are not
          stored at all.
        </p>
      </>
    ),
  },
  {
    id: "statistics",
    heading: "Visit statistics",
    body: (
      <p>
        We count visits with a tool that uses no cookies and stores nothing on your device. The{" "}
        <Link to="/privacy">Privacy</Link> page lists what it records.
      </p>
    ),
  },
  {
    id: "changes",
    heading: "Changes",
    body: (
      <p>
        If we ever add cookies that aren't strictly necessary, we will ask for your choice first
        and update this page.
      </p>
    ),
  },
];

function Cookies() {
  return (
    <LegalPage
      title="Cookies"
      intro="One necessary hosting cookie, no tracking cookies, and a plain account of what sits in your browser."
      sections={sections}
    />
  );
}
