// Quote Check preview: compares two contractor quotes the visitor types in.
// Fixed rules only. It lines up similar wording and points out gaps; it does not judge prices.
import { formatAmount, parseAmount, tidy } from "./text";

export interface QuoteLineInput {
  description: string;
  amount: string;
}

export interface QuoteInput {
  contractor: string;
  statedTotal: string;
  lines: QuoteLineInput[];
  timeline: string;
  warranty: string;
  paymentTerms: string;
  exclusions: string;
}

export interface ParsedLine {
  description: string;
  amount: number | null;
}

export interface ComparisonRow {
  kind: "both" | "a-only" | "b-only";
  a: ParsedLine | null;
  b: ParsedLine | null;
  /** Quote B minus quote A, when both lines have a price. */
  difference: number | null;
}

export interface QuoteSummary {
  name: string;
  lineSum: number;
  pricedLines: number;
  statedTotal: number | null;
  /** Stated total minus the sum of the line items, when both exist and differ. */
  gap: number | null;
  /** The figure used for the headline comparison: the stated total, else the line sum. */
  comparisonTotal: number | null;
}

export interface QuoteCheckResult {
  /** False until both quotes have at least one described line item. */
  ready: boolean;
  rows: ComparisonRow[];
  summaries: [QuoteSummary, QuoteSummary];
  /** Quote B minus quote A on the comparison totals. */
  totalDifference: number | null;
  questions: [string[], string[]];
}

export function emptyQuote(): QuoteInput {
  return {
    contractor: "",
    statedTotal: "",
    lines: [
      { description: "", amount: "" },
      { description: "", amount: "" },
      { description: "", amount: "" },
    ],
    timeline: "",
    warranty: "",
    paymentTerms: "",
    exclusions: "",
  };
}

const FILLER = new Set(["and", "the", "of", "for", "to", "with", "a", "an", "in", "on", "per", "all", "new", "incl", "including"]);

/** The meaningful words in a line item, lightly normalized so "shingles" meets "shingle". */
export function lineTokens(description: string): string[] {
  const seen = new Set<string>();
  for (const raw of description.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ")) {
    if (raw.length < 2 || FILLER.has(raw)) continue;
    seen.add(raw.length > 3 && raw.endsWith("s") && !raw.endsWith("ss") ? raw.slice(0, -1) : raw);
  }
  return [...seen];
}

function overlap(a: string[], b: string[]): { score: number; tie: number } {
  if (a.length === 0 || b.length === 0) return { score: 0, tie: 0 };
  const shared = a.filter((t) => b.includes(t)).length;
  return { score: shared / Math.min(a.length, b.length), tie: (2 * shared) / (a.length + b.length) };
}

const VAGUE = /\b(allowance|tbd|to be determined|as needed|if needed|misc|miscellaneous|approx|approximately|various|etc|estimate|estimated)\b/i;
const PERMIT = /\bpermits?\b/i;

function parseLines(quote: QuoteInput): ParsedLine[] {
  return quote.lines
    .map((line) => ({ description: tidy(line.description), amount: parseAmount(line.amount) }))
    .filter((line) => line.description !== "");
}

function summarize(quote: QuoteInput, lines: ParsedLine[], fallbackName: string): QuoteSummary {
  const priced = lines.filter((l) => l.amount !== null);
  const lineSum = priced.reduce((sum, l) => sum + (l.amount ?? 0), 0);
  const statedTotal = parseAmount(quote.statedTotal);
  const gap =
    statedTotal !== null && priced.length > 0 && Math.abs(statedTotal - lineSum) >= 0.005
      ? statedTotal - lineSum
      : null;
  return {
    name: tidy(quote.contractor) || fallbackName,
    lineSum,
    pricedLines: priced.length,
    statedTotal,
    gap,
    comparisonTotal: statedTotal ?? (priced.length > 0 ? lineSum : null),
  };
}

export function compareQuotes(a: QuoteInput, b: QuoteInput): QuoteCheckResult {
  const linesA = parseLines(a);
  const linesB = parseLines(b);
  const summaries: [QuoteSummary, QuoteSummary] = [
    summarize(a, linesA, "Quote A"),
    summarize(b, linesB, "Quote B"),
  ];

  // Pair up the most similar line items first; each line is used once.
  const tokensA = linesA.map((l) => lineTokens(l.description));
  const tokensB = linesB.map((l) => lineTokens(l.description));
  const candidates: { i: number; j: number; score: number; tie: number }[] = [];
  tokensA.forEach((ta, i) => {
    tokensB.forEach((tb, j) => {
      const { score, tie } = overlap(ta, tb);
      if (score >= 0.5) candidates.push({ i, j, score, tie });
    });
  });
  candidates.sort((x, y) => y.score - x.score || y.tie - x.tie || x.i - y.i || x.j - y.j);
  const pairForA = new Map<number, number>();
  const usedB = new Set<number>();
  for (const c of candidates) {
    if (pairForA.has(c.i) || usedB.has(c.j)) continue;
    pairForA.set(c.i, c.j);
    usedB.add(c.j);
  }

  const rows: ComparisonRow[] = [];
  const onlyA: ParsedLine[] = [];
  linesA.forEach((line, i) => {
    const j = pairForA.get(i);
    const match = j === undefined ? undefined : linesB[j];
    if (!match) {
      onlyA.push(line);
      return;
    }
    rows.push({
      kind: "both",
      a: line,
      b: match,
      difference: line.amount !== null && match.amount !== null ? match.amount - line.amount : null,
    });
  });
  const onlyB = linesB.filter((_, j) => !usedB.has(j));
  for (const line of onlyA) rows.push({ kind: "a-only", a: line, b: null, difference: null });
  for (const line of onlyB) rows.push({ kind: "b-only", a: null, b: line, difference: null });

  const [sumA, sumB] = summaries;
  const totalDifference =
    sumA.comparisonTotal !== null && sumB.comparisonTotal !== null
      ? sumB.comparisonTotal - sumA.comparisonTotal
      : null;

  const bothRows = rows.filter((r) => r.kind === "both");
  const anyPermitLine = [...linesA, ...linesB].some((l) => PERMIT.test(l.description));

  const questionsFor = (
    quote: QuoteInput,
    own: ParsedLine[],
    missing: ParsedLine[],
    summary: QuoteSummary,
    side: "a" | "b",
  ): string[] => {
    const out: string[] = [];
    for (const line of missing) {
      out.push(
        `The other quote I'm comparing lists “${line.description}”. Is that included in your price, excluded, or not needed for this job?`,
      );
    }
    for (const row of bothRows) {
      const mine = side === "a" ? row.a : row.b;
      const theirs = side === "a" ? row.b : row.a;
      if (!mine || !theirs || mine.amount === null || theirs.amount === null) continue;
      const larger = Math.max(Math.abs(mine.amount), Math.abs(theirs.amount));
      if (larger > 0 && Math.abs(mine.amount - theirs.amount) / larger >= 0.25) {
        out.push(
          `Your price for “${mine.description}” (${formatAmount(mine.amount)}) is quite different from the other quote I have. What materials, quantities and labor does it cover?`,
        );
      }
    }
    for (const line of own) {
      if (VAGUE.test(line.description)) {
        out.push(
          `“${line.description}”: what exactly does this cover, and can the amount change once work starts?`,
        );
      }
      if (line.amount === null) out.push(`What is the price for “${line.description}”?`);
    }
    if (summary.gap !== null && summary.statedTotal !== null) {
      out.push(
        `The line items add up to ${formatAmount(summary.lineSum)} but the total is ${formatAmount(summary.statedTotal)}. What makes up the difference of ${formatAmount(Math.abs(summary.gap))}?`,
      );
    }
    if (tidy(quote.exclusions) === "") out.push("What is specifically excluded from this price?");
    if (tidy(quote.timeline) === "") out.push("What are the expected start and completion dates?");
    if (tidy(quote.warranty) === "") {
      out.push("What warranty covers labor and materials, and will it be in writing?");
    }
    if (tidy(quote.paymentTerms) === "") {
      out.push("What is the payment schedule, and how much is due before work starts?");
    }
    if (!anyPermitLine) {
      out.push("Who arranges any permits or inspections this job needs, and is that cost in the price?");
    }
    return out;
  };

  const ready = linesA.length > 0 && linesB.length > 0;
  return {
    ready,
    rows,
    summaries,
    totalDifference,
    questions: ready
      ? [questionsFor(a, linesA, onlyB, sumA, "a"), questionsFor(b, linesB, onlyA, sumB, "b")]
      : [[], []],
  };
}

/** A plain-text copy of the comparison, for pasting into notes or an email draft. */
export function buildQuoteCheckText(project: string, result: QuoteCheckResult): string {
  const [a, b] = result.summaries;
  const price = (line: ParsedLine | null) =>
    line === null ? "not listed" : `${line.description}: ${line.amount === null ? "no price" : formatAmount(line.amount)}`;
  const out: string[] = [`Quote comparison${tidy(project) ? `: ${tidy(project)}` : ""}`, ""];
  for (const s of [a, b]) {
    out.push(
      `${s.name}: ${s.comparisonTotal === null ? "no total entered" : formatAmount(s.comparisonTotal)}${s.statedTotal === null && s.comparisonTotal !== null ? " (sum of line items)" : ""}`,
    );
  }
  out.push("", "Line items");
  for (const row of result.rows) {
    out.push(`- ${a.name}: ${price(row.a)} | ${b.name}: ${price(row.b)}`);
  }
  result.questions.forEach((list, index) => {
    const name = result.summaries[index === 0 ? 0 : 1].name;
    out.push("", `Questions for ${name}`);
    list.forEach((q, n) => out.push(`${n + 1}. ${q}`));
  });
  return out.join("\n");
}

/** Fictional quotes for trying the preview. */
export const SAMPLE_QUOTES: { project: string; a: QuoteInput; b: QuoteInput } = {
  project: "Replace the roof on a single-story house",
  a: {
    contractor: "Example Roofing Co. (fictional)",
    statedTotal: "14,800",
    lines: [
      { description: "Tear off old shingles", amount: "2,100" },
      { description: "Architectural shingles, 24 squares", amount: "7,900" },
      { description: "Underlayment and flashing", amount: "2,300" },
      { description: "Dumpster and disposal", amount: "650" },
      { description: "Plywood replacement allowance", amount: "1,200" },
    ],
    timeline: "Start in 3 weeks, 3 working days",
    warranty: "",
    paymentTerms: "30% deposit, balance on completion",
    exclusions: "",
  },
  b: {
    contractor: "Sample Home Exteriors (fictional)",
    statedTotal: "11,700",
    lines: [
      { description: "Remove existing roof (tear-off)", amount: "1,800" },
      { description: "Shingles, 24 squares", amount: "5,400" },
      { description: "Flashing and underlayment", amount: "2,200" },
      { description: "Debris disposal", amount: "600" },
      { description: "Ridge vent", amount: "900" },
    ],
    timeline: "",
    warranty: "10-year workmanship warranty",
    paymentTerms: "",
    exclusions: "Rotten decking replaced at extra cost",
  },
};
