// The policy pages: one list for the footer and cross-links, one head() builder.
// Canonical and og:url stay relative so they follow whichever host serves the page.

export const LEGAL_UPDATED = "December 18, 2026";

export const LEGAL_PAGES = [
  { to: "/privacy", label: "Privacy" },
  { to: "/terms", label: "Terms" },
  { to: "/cookies", label: "Cookies" },
  { to: "/refunds", label: "Refunds" },
  { to: "/accessibility", label: "Accessibility" },
] as const;

export function pageHead(path: string, title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: path },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: path }],
  };
}
