import { Link } from "@tanstack/react-router";

import { LogoMark } from "@/components/logo";

const navLink =
  "inline-flex min-h-10 items-center rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground data-[status=active]:bg-secondary data-[status=active]:text-foreground";

export function SiteHeader() {
  return (
    <header className="border-b bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3 sm:gap-y-2 sm:py-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-md"
          aria-label="Aicyclopedia home"
        >
          <LogoMark className="size-8 shrink-0" />
          <span className="font-display text-xl font-semibold tracking-tight">Aicyclopedia</span>
        </Link>
        <nav aria-label="Main" className="-mx-3 flex items-center gap-1 sm:mx-0">
          <Link to="/workflows" className={navLink}>
            Products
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
