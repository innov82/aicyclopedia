import { Link } from "@tanstack/react-router";

import { LEGAL_PAGES } from "@/lib/legal";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t bg-secondary">
      <div className="shell grid gap-10 py-12 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <p className="font-display text-2xl font-semibold tracking-tight">Aicyclopedia</p>
          <p className="mt-2 max-w-md text-muted-foreground">
            Come with a job. Leave with progress. Every product here is built, owned and operated
            by Aicyclopedia. One works today; everything else is labelled for what it is.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium md:justify-end">
          <Link to="/workflows" className="underline-offset-4 hover:underline">
            Browse workflows
          </Link>
          <Link
            to="/workflows/ad-leak-finder"
            className="underline-offset-4 hover:underline"
          >
            Ad Leak Finder
          </Link>
          <Link to="/workspace" className="underline-offset-4 hover:underline">
            Workspace
          </Link>
          <Link to="/about" className="underline-offset-4 hover:underline">
            About
          </Link>
        </nav>
      </div>
      <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t py-6 text-sm text-muted-foreground">
        <p>© 2026 Aicyclopedia. Operated from Texas, USA.</p>
        <nav aria-label="Policies">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL_PAGES.map((page) => (
              <li key={page.to}>
                <Link to={page.to} className="underline-offset-4 hover:text-foreground hover:underline">
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
