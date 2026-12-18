import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { LEGAL_PAGES } from "@/lib/legal";
import { redirectLegacyPath } from "@/lib/legacy-redirect";
import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("has a page for every policy link in the footer", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    for (const page of LEGAL_PAGES) {
      expect(router.matchRoutes(page.to).at(-1)?.routeId).toBe(page.to);
    }
  });

  it("serves Ad Leak Finder through the shared in-development page, not a tool page", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/workflows/ad-leak-finder").at(-1)?.routeId).toBe("/workflows/$slug");
  });

  it("redirects an old tools URL home with a 301 while a current route stays reachable", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/tools/example/").at(-1)?.routeId).toBe("/$");
    expect(router.matchRoutes("/about").at(-1)?.routeId).toBe("/about");

    expect.assertions(4);
    try {
      redirectLegacyPath("/tools/example/");
    } catch (error) {
      expect(error).toMatchObject({ status: 301 });
      expect(error).toMatchObject({ options: { to: "/", replace: true } });
    }
  });
});
