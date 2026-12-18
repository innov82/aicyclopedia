import { createFileRoute, Link } from "@tanstack/react-router";

import { ContactNote, LegalPage, type LegalSection } from "@/components/legal-page";
import { pageHead } from "@/lib/legal";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead(
      "/privacy",
      "Privacy — Aicyclopedia",
      "What Aicyclopedia does and doesn't collect: saved tasks and CSV files stay in your browser, there are no accounts, and visit statistics use no cookies.",
    ),
  component: Privacy,
});

const sections: LegalSection[] = [
  {
    id: "who",
    heading: "Who runs this site",
    body: (
      <p>
        Aicyclopedia builds, owns and operates this site and every product on it. It is operated
        from Texas, USA.
      </p>
    ),
  },
  {
    id: "short",
    heading: "The short version",
    body: (
      <ul>
        <li>There are no accounts. We don't ask for your name, email or payment details.</li>
        <li>Tasks you save are stored in your own browser, not on our servers.</li>
        <li>Files you load into Ad Leak Finder are read in your browser and are never uploaded.</li>
        <li>We count visits without cookies and without identifying you.</li>
      </ul>
    ),
  },
  {
    id: "browser",
    heading: "What stays in your browser",
    body: (
      <>
        <p>
          <strong>Saved tasks.</strong> When you save a task or a note to your{" "}
          <Link to="/workspace">Workspace</Link>, it is written to this browser's local storage on
          your device. It is not sent to us, it doesn't sync to other devices, and you can delete
          single tasks or everything from the Workspace page. Clearing your browser's site data
          removes it too.
        </p>
        <p>
          <strong>Search terms CSV files.</strong> <Link to="/workflows/ad-leak-finder">Ad Leak Finder</Link>{" "}
          reads the file you choose inside your browser's memory. The file and its contents are not
          uploaded, and they are gone when you reset the tool, reload or close the page. The review
          list you download is created on your device.
        </p>
        <p>
          <strong>What you type in the task search.</strong> It is matched against our catalogue in
          your browser. The words also appear in the page address so you can go back to or share a
          search.
        </p>
      </>
    ),
  },
  {
    id: "analytics",
    heading: "Visit statistics",
    body: (
      <>
        <p>
          This site uses Lovable's visitor analytics. It uses no cookies, stores nothing on your
          device, doesn't keep IP addresses and doesn't identify visitors. Lovable collects this
          data for us.{" "}
          <a href="https://lovable.dev/privacy" rel="noopener noreferrer">
            Lovable's privacy policy
          </a>{" "}
          explains how it handles it.
        </p>
        <p>It records:</p>
        <ul>
          <li>the pages visited and where visitors came from;</li>
          <li>country, browser, operating system and device type;</li>
          <li>how long visitors stay and how fast pages load;</li>
          <li>errors that happen on a page;</li>
          <li>which buttons and links are clicked.</li>
        </ul>
        <p>
          We record clicks and other actions for every visitor, unless your browser sends a Global
          Privacy Control signal. We count basic visit statistics for every visitor: pages visited,
          time on page, page speed and errors. This uses no cookies and doesn't identify you.
        </p>
        <p>Detailed data is kept for 90 days and daily summaries for a year.</p>
      </>
    ),
  },
  {
    id: "others",
    heading: "Other services involved",
    body: (
      <>
        <p>
          <strong>Hosting.</strong> Our hosting provider sets one strictly necessary cookie. It
          makes sure every page you load comes from the same version of the site. It holds no
          information about you and expires within 7 days. See <Link to="/cookies">Cookies</Link>.
        </p>
        <p>
          <strong>Fonts.</strong> The typefaces are loaded from Google Fonts, so your browser
          requests them from Google's servers. Like any web request, that request includes your IP
          address and browser details.{" "}
          <a href="https://policies.google.com/privacy" rel="noopener noreferrer">
            Google's privacy policy
          </a>{" "}
          covers how Google handles it.
        </p>
        <p>
          There are no advertising pixels, social media embeds or other tracking tools on this
          site.
        </p>
      </>
    ),
  },
  {
    id: "not",
    heading: "What we don't do",
    body: (
      <ul>
        <li>We don't sell personal information.</li>
        <li>We don't build profiles of visitors or follow you across other sites.</li>
        <li>We don't connect to your Google Ads account or any other account of yours.</li>
        <li>Nothing here learns from what other visitors type or load.</li>
      </ul>
    ),
  },
  {
    id: "choices",
    heading: "Your choices",
    body: (
      <>
        <p>
          Because your saved tasks and files live on your device, you control them directly: delete
          them in the Workspace or clear this site's data in your browser. We hold no account, name
          or email address for you to look up, correct or delete.
        </p>
        <ContactNote about="privacy questions" />
      </>
    ),
  },
  {
    id: "children",
    heading: "Children",
    body: <p>This site is meant for adults and is not directed to children under 13.</p>,
  },
  {
    id: "changes",
    heading: "Changes",
    body: (
      <p>
        If the site starts collecting anything new — for example accounts or a contact form — this
        page will be updated first, and the date at the top will change.
      </p>
    ),
  },
];

function Privacy() {
  return (
    <LegalPage
      title="Privacy"
      intro="What this site collects, what it leaves on your device, and who else is involved."
      sections={sections}
    />
  );
}
