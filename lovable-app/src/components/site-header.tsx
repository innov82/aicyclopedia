import { Link } from "@tanstack/react-router";

import { LogoMark } from "@/components/logo";

const navLink =
  "rounded-full px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink-foreground data-[status=active]:bg-ink-raised data-[status=active]:text-ink-foreground";

export function SiteHeader() {
  return (
    <header className="bg-ink text-ink-foreground [--ring:var(--cobalt-bright)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-coral focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
        <Link to="/" className="flex items-center gap-2.5 rounded-md" aria-label="Aicyclopedia home">
          <LogoMark className="size-8 shrink-0" />
          <span className="font-display text-xl font-semibold tracking-tight">Aicyclopedia</span>
        </Link>
        <nav aria-label="Main" className="-mx-3 flex items-center gap-1 sm:mx-0">
          <Link to="/workflows" className={navLink}>
            Workflows
          </Link>
          <Link to="/workspace" className={navLink}>
            Workspace
          </Link>
          <Link to="/about" className={navLink}>
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}
