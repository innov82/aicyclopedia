import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, FileUp, FlaskConical, RotateCcw, ShieldCheck, TriangleAlert } from "lucide-react";
import { useId, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";

import { PageIntro } from "@/components/page-intro";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  MAX_FILE_BYTES,
  REASON_LABELS,
  SAMPLE_CSV,
  buildReviewCsv,
  decodeCsvBytes,
  formatAmount,
  parseNumber,
  parseSearchTermsReport,
  reviewRows,
  summarize,
  type ParsedReport,
  type ReasonKind,
} from "@/lib/ad-leak";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/workflows/ad-leak-finder")({
  head: () => ({
    meta: [
      { title: "Ad Leak Finder — review a Google Ads Search terms CSV | Aicyclopedia" },
      {
        name: "description",
        content:
          "Load a Google Ads Search terms CSV and get a rules-based list of terms to review: job-seeking, free/template and DIY intent, and spend with no recorded conversions. Runs in your browser; nothing is uploaded.",
      },
      { property: "og:title", content: "Ad Leak Finder — Aicyclopedia" },
      {
        property: "og:description",
        content:
          "A working, rules-based reviewer for Google Ads search terms. Your file stays in your browser.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/workflows/ad-leak-finder" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/workflows/ad-leak-finder" }],
  }),
  component: AdLeakFinder,
});

const REASON_KINDS: readonly ReasonKind[] = ["job", "free", "diy", "no-conversions"];
const PAGE_SIZE = 100;
const DEFAULT_THRESHOLD = "50";

type View = "flagged" | "all" | ReasonKind;

interface Loaded {
  name: string;
  report: ParsedReport;
}

function AdLeakFinder() {
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLElement>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [thresholdText, setThresholdText] = useState(DEFAULT_THRESHOLD);
  const [view, setView] = useState<View>("flagged");
  const [filterText, setFilterText] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);

  const parsedThreshold = thresholdText.trim() === "" ? null : parseNumber(thresholdText);
  const thresholdValid = parsedThreshold !== null && parsedThreshold > 0;
  const threshold = thresholdValid ? parsedThreshold : null;

  const reviewed = useMemo(
    () => (loaded ? reviewRows(loaded.report.rows, threshold).sort((a, b) => b.cost - a.cost) : []),
    [loaded, threshold],
  );
  const summary = useMemo(() => summarize(reviewed), [reviewed]);
  const flagged = useMemo(() => reviewed.filter((r) => r.reasons.length > 0), [reviewed]);

  const visible = useMemo(() => {
    const needle = filterText.trim().toLowerCase();
    return reviewed.filter((row) => {
      if (view === "flagged" && row.reasons.length === 0) return false;
      if (view !== "flagged" && view !== "all" && !row.reasons.some((r) => r.kind === view)) return false;
      if (needle === "") return true;
      return row.term.toLowerCase().includes(needle) || (row.campaign ?? "").toLowerCase().includes(needle);
    });
  }, [reviewed, view, filterText]);

  const load = (name: string, text: string) => {
    const result = parseSearchTermsReport(text);
    if (result.ok) {
      setLoaded({ name, report: result });
      setError(null);
      setView("flagged");
      setFilterText("");
      setShown(PAGE_SIZE);
      requestAnimationFrame(() => resultsRef.current?.focus());
    } else {
      setLoaded(null);
      setError(result.error);
    }
  };

  const readFile = async (file: File) => {
    if (file.size > MAX_FILE_BYTES) {
      setLoaded(null);
      setError(
        `That file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is ${MAX_FILE_BYTES / 1024 / 1024} MB — try a shorter date range.`,
      );
      return;
    }
    if (/\.(xlsx?|numbers|pdf)$/i.test(file.name)) {
      setLoaded(null);
      setError("That looks like a spreadsheet or PDF file. In Google Ads, choose Download → .csv and load that file.");
      return;
    }
    setReading(true);
    try {
      load(file.name, decodeCsvBytes(await file.arrayBuffer()));
    } catch {
      setLoaded(null);
      setError("Your browser couldn't read that file. Try exporting it again.");
    } finally {
      setReading(false);
    }
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void readFile(file);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) void readFile(file);
  };

  const reset = () => {
    setLoaded(null);
    setError(null);
    fileInputRef.current?.focus();
  };

  const download = () => {
    const blob = new Blob([`\uFEFF${buildReviewCsv(flagged)}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ad-leak-finder-review.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const viewOptions: { id: View; label: string; count: number }[] = [
    { id: "flagged", label: "Flagged", count: summary.flaggedTerms },
    ...REASON_KINDS.map((kind) => ({ id: kind as View, label: REASON_LABELS[kind], count: summary.byKind[kind] })),
    { id: "all", label: "All terms", count: summary.totalTerms },
  ];

  return (
    <>
      <PageIntro
        eyebrow={
          <>
            <Link to="/workflows" search={{ category: "business" }} className="underline-offset-4 hover:underline">
              Business
            </Link>
            <StatusBadge status="try-now" />
          </>
        }
        title="Ad Leak Finder"
      >
        Load a Google Ads Search terms CSV. Get a list of terms worth a second look, with the
        reason for each. You decide what to do about them.
      </PageIntro>

      <div className="shell pt-10 sm:pt-14">
        <section aria-labelledby="how-it-works" className="grid gap-x-10 gap-y-4 border-b pb-10 md:grid-cols-3">
          <h2 id="how-it-works" className="sr-only">
            What this version does and doesn't do
          </h2>
          <p className="flex gap-3">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-cobalt" />
            <span>
              <strong>Your file stays in this browser.</strong> It is read on your device and is not
              uploaded or kept. Reload the page and it's gone.
            </span>
          </p>
          <p className="flex gap-3">
            <FlaskConical aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-cobalt" />
            <span>
              <strong>Version 1 is rules-based.</strong> It applies fixed word lists and one spend
              rule. No AI model reads your data.
            </span>
          </p>
          <p className="flex gap-3">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-coral-deep" />
            <span>
              <strong>It doesn't connect to Google Ads.</strong> It never adds negative keywords or
              changes your account. Every flag is a prompt for you to review.
            </span>
          </p>
        </section>

        <section aria-labelledby="load" className="grid gap-10 pt-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow text-coral-deep">Step 1</p>
            <h2 id="load" className="mt-2 text-3xl font-semibold">
              Load your Search terms report
            </h2>
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={cn(
                "mt-6 rounded-2xl border-2 border-dashed p-6 transition-colors sm:p-10",
                dragging ? "border-cobalt bg-cobalt-soft" : "border-input bg-card",
              )}
            >
              <FileUp aria-hidden="true" className="size-8 text-cobalt" />
              <p className="mt-4 text-lg font-semibold">Drop a .csv file here, or choose one</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Up to {MAX_FILE_BYTES / 1024 / 1024} MB. The title and date lines at the top of a Google Ads export are
                fine.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <input
                  ref={fileInputRef}
                  id={fileInputId}
                  type="file"
                  accept=".csv,.tsv,.txt,text/csv,text/plain"
                  onChange={onFileChange}
                  className="peer sr-only"
                />
                <label
                  htmlFor={fileInputId}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring"
                >
                  <FileUp aria-hidden="true" className="size-4" />
                  Choose CSV file
                </label>
                <Button
                  variant="outline"
                  className="h-11 rounded-xl px-5"
                  onClick={() => load("Sample data (fictional plumbing business)", SAMPLE_CSV)}
                >
                  Use sample data
                </Button>
              </div>
            </div>

            <div aria-live="polite">
              {reading && <p className="mt-4 text-muted-foreground">Reading file…</p>}
            </div>
            {error && (
              <div role="alert" className="mt-4 rounded-xl border border-destructive bg-card p-5">
                <p className="flex items-center gap-2 font-semibold text-destructive">
                  <TriangleAlert aria-hidden="true" className="size-4" />
                  We couldn't use that file
                </p>
                <p className="mt-2">{error}</p>
              </div>
            )}
          </div>

          <aside aria-labelledby="needs" className="text-sm">
            <h3 id="needs" className="font-sans text-base font-semibold tracking-normal">
              What the file needs
            </h3>
            <p className="mt-2 text-muted-foreground">
              In Google Ads: Insights and reports → Search terms → Download → .csv.
            </p>
            <dl className="mt-4">
              {[
                ["Search term", "Required"],
                ["Cost", "Required"],
                ["Clicks", "Required"],
                ["Conversions", "Required"],
                ["Campaign", "Optional"],
              ].map(([column, need]) => (
                <div key={column} className="flex items-center justify-between border-t py-2.5 last:border-b">
                  <dt className="font-mono">{column}</dt>
                  <dd className="text-muted-foreground">{need}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-muted-foreground">Other columns are ignored. “Total” rows are left out.</p>
          </aside>
        </section>

        {loaded && (
          <section
            ref={resultsRef}
            tabIndex={-1}
            aria-labelledby="review"
            className="mt-14 scroll-mt-6 border-t pt-10 outline-hidden"
          >
            <div className="grid grid-cols-[minmax(0,1fr)] items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <p className="eyebrow text-coral-deep">Step 2</p>
                <h2 id="review" className="mt-2 text-3xl font-semibold">
                  Review what was flagged
                </h2>
                <p className="mt-2 text-muted-foreground wrap-break-word">
                  {loaded.name} · {summary.totalTerms.toLocaleString("en-US")} search terms read
                  {loaded.report.preambleLines > 0 &&
                    ` · ${loaded.report.preambleLines} title ${loaded.report.preambleLines === 1 ? "line" : "lines"} skipped`}
                  {loaded.report.totalRowsIgnored > 0 &&
                    ` · ${loaded.report.totalRowsIgnored} total ${loaded.report.totalRowsIgnored === 1 ? "row" : "rows"} left out`}
                  {loaded.report.mergedRows > 0 && ` · ${loaded.report.mergedRows} duplicate rows combined`}
                </p>
              </div>
              <Button variant="ghost" onClick={reset}>
                <RotateCcw aria-hidden="true" />
                Remove file
              </Button>
            </div>

            {loaded.report.skippedRows > 0 && (
              <p role="status" className="mt-4 rounded-xl bg-coral-soft p-4 text-sm">
                {loaded.report.skippedRows} {loaded.report.skippedRows === 1 ? "row was" : "rows were"} skipped because
                the search term was blank or a number couldn't be read. They are not included below.
              </p>
            )}

            <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
              <div className="ink-panel rounded-2xl p-6 sm:p-8">
                <p className="eyebrow text-coral">Flagged for review — not confirmed waste</p>
                <p className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl" data-testid="flagged-spend">
                  {formatAmount(summary.flaggedSpend)}
                </p>
                <p className="mt-3 text-ink-muted">
                  spent on {summary.flaggedTerms.toLocaleString("en-US")} flagged{" "}
                  {summary.flaggedTerms === 1 ? "term" : "terms"}, out of {formatAmount(summary.totalSpend)} total, in
                  your account's currency. Each term is counted once.
                </p>
                <p className="mt-4 border-t border-ink-border pt-4 text-sm text-ink-muted">
                  Some of these terms may be perfectly good. Conversions can be tracked late, offline or not at all,
                  and a word like “free” can be part of a real buyer's search. Treat this number as the size of the
                  pile to look through.
                </p>
              </div>

              <div>
                <Label htmlFor="threshold" className="text-base font-semibold">
                  Cost-per-conversion review threshold
                </Label>
                <p id="threshold-help" className="mt-1 text-sm text-muted-foreground">
                  Roughly the most you'd pay for one conversion. A term that has spent this much or more with no
                  recorded conversions gets flagged.
                </p>
                <Input
                  id="threshold"
                  inputMode="decimal"
                  value={thresholdText}
                  onChange={(event) => setThresholdText(event.target.value)}
                  aria-describedby="threshold-help threshold-error"
                  aria-invalid={!thresholdValid}
                  className="mt-3 h-12 max-w-40 bg-card font-mono text-lg"
                />
                <p id="threshold-error" role="status" className="mt-2 min-h-5 text-sm text-destructive">
                  {!thresholdValid &&
                    "Enter a number above 0. Until then, the spend rule is off and only the wording rules apply."}
                </p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
              <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
                {viewOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={view === option.id}
                    onClick={() => {
                      setView(option.id);
                      setShown(PAGE_SIZE);
                    }}
                    className="cursor-pointer rounded-full border border-input px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
                  >
                    {option.label} <span className="font-mono opacity-70">{option.count}</span>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <Label htmlFor="term-filter" className="sr-only">
                    Filter by search term or campaign
                  </Label>
                  <Input
                    id="term-filter"
                    type="search"
                    value={filterText}
                    onChange={(event) => {
                      setFilterText(event.target.value);
                      setShown(PAGE_SIZE);
                    }}
                    placeholder="Filter by term or campaign"
                    className="h-10 w-64 max-w-full bg-card"
                  />
                </div>
                {flagged.length > 0 && (
                  <Button onClick={download} className="h-10 font-semibold">
                    <Download aria-hidden="true" />
                    Download review CSV
                  </Button>
                )}
              </div>
            </div>
            <p role="status" className="mt-4 text-sm text-muted-foreground">
              Showing {Math.min(shown, visible.length).toLocaleString("en-US")} of{" "}
              {visible.length.toLocaleString("en-US")} {visible.length === 1 ? "term" : "terms"}, highest cost first.
              {flagged.length > 0 && " The download contains every flagged term, whatever filter is on."}
            </p>

            {visible.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-input p-6 sm:p-10">
                <p className="text-xl font-semibold">
                  {summary.flaggedTerms === 0 && view !== "all"
                    ? "Nothing was flagged by these rules."
                    : "No terms match this filter."}
                </p>
                <p className="mt-2 text-muted-foreground">
                  {summary.flaggedTerms === 0 && view !== "all"
                    ? "That doesn't prove there's no waste — only that none of the wording rules or the spend rule fired. Try a lower threshold, or look through all terms."
                    : "Try another filter or clear the text box."}
                </p>
                <Button
                  variant="outline"
                  className="mt-5"
                  onClick={() => {
                    setView("all");
                    setFilterText("");
                  }}
                >
                  Show all terms
                </Button>
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto rounded-2xl border bg-card">
                <table className="w-full min-w-[44rem] text-left text-sm">
                  <caption className="sr-only">Search terms and the reasons they were flagged for review</caption>
                  <thead className="eyebrow border-b text-muted-foreground">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-medium">Search term</th>
                      <th scope="col" className="px-4 py-3 text-right font-medium">Cost</th>
                      <th scope="col" className="px-4 py-3 text-right font-medium">Clicks</th>
                      <th scope="col" className="px-4 py-3 text-right font-medium">Conv.</th>
                      <th scope="col" className="px-4 py-3 font-medium">Why review</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.slice(0, shown).map((row) => (
                      <tr key={row.id} className="border-b align-top last:border-b-0">
                        <th scope="row" className="max-w-xs px-4 py-3 font-medium wrap-break-word">
                          {row.term}
                          {row.campaign && (
                            <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                              {row.campaign}
                            </span>
                          )}
                        </th>
                        <td className="px-4 py-3 text-right font-mono">{formatAmount(row.cost)}</td>
                        <td className="px-4 py-3 text-right font-mono">{row.clicks.toLocaleString("en-US")}</td>
                        <td className="px-4 py-3 text-right font-mono">
                          {row.conversions.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                        </td>
                        <td className="px-4 py-3">
                          {row.reasons.length === 0 ? (
                            <span className="text-muted-foreground">Not flagged</span>
                          ) : (
                            <ul className="space-y-1">
                              {row.reasons.map((reason) => (
                                <li key={reason.kind} className="flex gap-2">
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      "mt-1.5 size-2 shrink-0 rounded-full",
                                      reason.kind === "no-conversions" ? "bg-cobalt" : "bg-coral",
                                    )}
                                  />
                                  {reason.detail}
                                </li>
                              ))}
                            </ul>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {visible.length > shown && (
              <Button variant="outline" className="mt-4" onClick={() => setShown((n) => n + PAGE_SIZE)}>
                Show {Math.min(PAGE_SIZE, visible.length - shown)} more
              </Button>
            )}
          </section>
        )}

        <section aria-labelledby="rules" className="mt-16 grid gap-6 border-t pt-10 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12">
          <h2 id="rules" className="text-2xl font-semibold">
            The rules, in full
          </h2>
          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
            <div>
              <dt className="font-semibold">Job-seeking</dt>
              <dd className="mt-1 text-muted-foreground">
                The term contains words like jobs, careers, hiring, salary, resume, internship or apprenticeship.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Free / template</dt>
              <dd className="mt-1 text-muted-foreground">
                The term contains words like free, template, sample, example, pdf, download or printable.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">DIY</dt>
              <dd className="mt-1 text-muted-foreground">
                The term contains words like diy, how to, yourself, tutorial, homemade or step by step.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Spend, no conversions</dt>
              <dd className="mt-1 text-muted-foreground">
                Cost is at or above your threshold and the Conversions column is zero.
              </dd>
            </div>
            <p className="text-sm text-muted-foreground sm:col-span-2">
              Matching is on whole English words. It will miss things and it will flag things that are fine — if you
              sell templates or run a recruitment business, ignore the matching rule. Rows with the same search term
              and campaign are combined before checking.
            </p>
          </dl>
        </section>
      </div>
    </>
  );
}
