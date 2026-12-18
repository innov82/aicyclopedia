import type { ReactNode } from "react";

/** Light band at the top of inner pages. */
export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="border-b bg-secondary">
      <div className="shell pb-10 pt-8 sm:pb-16 sm:pt-14">
        <div className="eyebrow flex flex-wrap items-center gap-3 text-muted-foreground">
          {eyebrow}
        </div>
        <h1 className="mt-4 max-w-4xl text-4xl font-semibold sm:mt-5 sm:text-6xl">{title}</h1>
        {children && (
          <div className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:mt-5 sm:text-xl">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
