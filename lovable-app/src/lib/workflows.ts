// The catalogue of Aicyclopedia-owned workflows and the search that ranks them.
// Search only matches a visitor's words against this catalogue. It never generates answers.

export type WorkflowStatus = "try-now" | "in-development" | "explore";
export type CategoryId = "travel" | "money" | "home" | "business";

export interface Category {
  id: CategoryId;
  name: string;
  blurb: string;
}

export interface Workflow {
  slug: string;
  name: string;
  category: CategoryId;
  status: WorkflowStatus;
  /** The job in the visitor's words. */
  job: string;
  summary: string;
  /** What the visitor brings. */
  inputs: string[];
  /** What the workflow produces (or would produce). */
  produces: string[];
  /** What it deliberately does not do. */
  boundaries: string[];
  /** Search vocabulary, including everyday synonyms. */
  keywords: string[];
}

export const CATEGORIES: readonly Category[] = [
  { id: "travel", name: "Travel & points", blurb: "Trips, loyalty balances and getting there for less." },
  { id: "money", name: "Money & taxes", blurb: "Paperwork, bills and the numbers behind them." },
  { id: "home", name: "Home & property", blurb: "Projects, permits and the people you hire." },
  { id: "business", name: "Business", blurb: "Spend, operations and the jobs nobody has time for." },
];

export const STATUS_META: Record<
  WorkflowStatus,
  { label: string; meaning: string; action: string }
> = {
  "try-now": {
    label: "Try now",
    meaning: "Built and working on this site today.",
    action: "Open workflow",
  },
  "in-development": {
    label: "In development",
    meaning: "Being built. Nothing to run yet — read what it will produce.",
    action: "See what's planned",
  },
  explore: {
    label: "Explore",
    meaning: "A concept we're shaping. Read the idea; there's nothing to run.",
    action: "Read the concept",
  },
};

export const WORKFLOWS: readonly Workflow[] = [
  {
    slug: "ad-leak-finder",
    name: "Ad Leak Finder",
    category: "business",
    status: "try-now",
    job: "Find search terms that may be wasting ad spend",
    summary:
      "Load a Google Ads Search terms CSV and get a review list of terms that look like job-seeking, free/template or DIY intent, or that spent past your threshold with no recorded conversions.",
    inputs: ["A Search terms report exported from Google Ads as CSV", "Your cost-per-conversion review threshold"],
    produces: [
      "A list of search terms flagged for human review, each with the reason it was flagged",
      "Flagged spend, shown clearly as not confirmed waste",
      "A review CSV you can download and work through",
    ],
    boundaries: [
      "Rules-based checks only — no AI model reads your data",
      "Does not connect to Google Ads or change anything in your account",
      "Does not add negative keywords for you",
    ],
    keywords: [
      "ad", "ads", "advert", "advertising", "google ads", "search terms", "search term", "keyword", "negative keyword",
      "campaign", "spend", "wasted", "waste", "leak", "budget", "conversion", "cost per conversion", "cpa", "click",
      "marketing", "paid search", "csv",
    ],
  },
  {
    slug: "pointsgpt",
    name: "PointsGPT",
    category: "travel",
    status: "in-development",
    job: "Plan a trip around the points you already have",
    summary:
      "An award-travel planner that starts from your balances and your trip, and lays out which programs and routes are worth checking — without pretending to see live award seats.",
    inputs: ["Your points and miles balances", "Where and roughly when you want to go", "How flexible you are"],
    produces: [
      "A shortlist of programs and transfer paths worth checking for your trip",
      "A step-by-step search plan you run yourself on airline and hotel sites",
      "Notes on trade-offs: cash versus points, dates, cabins and stopovers",
    ],
    boundaries: [
      "No live award inventory — it can't tell you a seat is available",
      "No booking and no access to your loyalty accounts",
      "Program rules change; the plan is a starting point to verify",
    ],
    keywords: [
      "points", "miles", "award", "rewards", "loyalty", "flight", "airline", "airfare", "fly", "plane", "trip",
      "travel", "vacation", "holiday", "hotel", "redeem", "redemption", "transfer", "frequent flyer", "credit card points",
    ],
  },
  {
    slug: "taxgpt",
    name: "TaxGPT",
    category: "money",
    status: "in-development",
    job: "Get your paperwork organized before tax season",
    summary:
      "A tax preparation organizer: a checklist of the documents your situation usually calls for, what's still missing, and a tidy packet to hand to whoever prepares your return.",
    inputs: ["A few questions about your year — work, home, family, investments", "The documents you've already collected"],
    produces: [
      "A personal document checklist with what's in hand and what's missing",
      "A dated to-do list for the weeks before you file",
      "An organized summary to give your preparer or use with your own software",
    ],
    boundaries: [
      "Does not file a return",
      "Does not give tax advice or tell you what to claim",
      "Not a substitute for a qualified tax professional",
    ],
    keywords: [
      "tax", "taxes", "tax season", "tax return", "return", "filing", "file", "irs", "deduction", "receipt", "w2", "w-2",
      "1099", "paperwork", "document", "organize", "organizer", "accountant", "preparer", "refund",
    ],
  },
  {
    slug: "permit-help",
    name: "Permit Help",
    category: "home",
    status: "explore",
    job: "Work out whether your project needs a permit",
    summary:
      "A city-specific permit preflight: describe the project and where it is, and get the questions to answer and the documents to gather before you contact the permit office.",
    inputs: ["Your city or county", "A plain description of the project"],
    produces: [
      "A preflight checklist: likely permit types to ask about and the documents usually requested",
      "Questions to put to your local permit office, in order",
      "A one-page project summary you can send or bring with you",
    ],
    boundaries: [
      "Not a ruling — only your local authority decides what's required",
      "Does not submit applications or pay fees",
      "Coverage would start with a small number of cities and say so plainly",
    ],
    keywords: [
      "permit", "permits", "building permit", "city", "county", "zoning", "code", "inspection", "renovation", "remodel",
      "deck", "fence", "addition", "construction", "adu", "shed", "electrical", "plumbing", "application", "home project",
    ],
  },
  {
    slug: "bill-dispute-helper",
    name: "Bill Dispute Helper",
    category: "money",
    status: "explore",
    job: "Push back on a bill that looks wrong",
    summary:
      "Turn a confusing bill into a clear dispute: what looks off, what to ask for, and a letter and call script you send yourself.",
    inputs: ["The bill or statement", "What you think is wrong and what you've tried so far"],
    produces: [
      "A plain-language breakdown of the charges to question",
      "A dispute letter and a call script, ready for you to edit and send",
      "A log to track who you spoke to, when, and what they promised",
    ],
    boundaries: [
      "Does not contact the company or negotiate for you",
      "Not legal advice",
      "Can't promise an outcome",
    ],
    keywords: [
      "bill", "bills", "dispute", "charge", "overcharge", "overcharged", "invoice", "statement", "medical bill",
      "hospital", "utility", "fee", "fees", "error", "refund", "complaint", "letter", "negotiate", "billing",
    ],
  },
  {
    slug: "quote-check",
    name: "Quote Check",
    category: "home",
    status: "explore",
    job: "Compare contractor quotes line by line",
    summary:
      "Put two or three contractor quotes side by side on the same terms, so you can see what each one includes, leaves out, or words vaguely.",
    inputs: ["Two or more written quotes for the same job", "What matters most to you: price, timing or scope"],
    produces: [
      "A side-by-side comparison on matching line items",
      "A list of gaps and vague wording to ask each contractor about",
      "Follow-up questions to send before you sign",
    ],
    boundaries: [
      "Does not judge whether a price is fair for your area",
      "Does not vet or recommend contractors",
      "Not a substitute for reading the contract",
    ],
    keywords: [
      "quote", "quotes", "contractor", "estimate", "bid", "bids", "compare", "comparison", "roof", "roofing", "kitchen",
      "bathroom", "repair", "scope", "home improvement", "builder", "tradesperson",
    ],
  },
];

export function getWorkflow(slug: string): Workflow | undefined {
  return WORKFLOWS.find((w) => w.slug === slug);
}

export function getCategory(id: CategoryId): Category {
  const found = CATEGORIES.find((c) => c.id === id);
  if (!found) throw new Error(`Unknown category: ${id}`);
  return found;
}

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === "string" && CATEGORIES.some((c) => c.id === value);
}

export const EXAMPLE_TASKS: readonly string[] = [
  "Find flights with my points",
  "Get ready for tax season",
  "Figure out a permit",
  "Find wasted ad spend",
];

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

const STOP_WORDS = new Set([
  "a", "an", "and", "the", "to", "for", "of", "in", "on", "at", "with", "my", "our", "your", "me", "i", "we", "it",
  "is", "are", "be", "do", "does", "need", "want", "get", "out", "how", "can", "what", "some", "this", "that", "find",
  "help", "gpt", "ready", "figure", "sort", "deal", "make", "thing", "stuff", "please", "from", "or", "up", "about", "have", "has", "am", "should", "would", "could", "any", "by",
]);

/** Everyday words mapped to the vocabulary the catalogue uses. */
const SYNONYMS: Record<string, readonly string[]> = {
  adwords: ["ads", "google ads"],
  ppc: ["ads", "paid search"],
  sem: ["ads", "paid search"],
  advertisement: ["ads"],
  roas: ["ads", "spend"],
  wasting: ["waste"],
  airfare: ["flight"],
  airplane: ["flight"],
  ticket: ["flight"],
  getaway: ["trip"],
  honeymoon: ["trip"],
  avios: ["points", "miles"],
  amex: ["points"],
  mileage: ["miles"],
  taxe: ["tax"],
  deductible: ["deduction"],
  writeoff: ["deduction"],
  cpa: ["cost per conversion"],
  hmrc: ["tax"],
  accounting: ["tax", "paperwork"],
  bookkeeping: ["paperwork"],
  license: ["permit"],
  licence: ["permit"],
  approval: ["permit"],
  renovate: ["renovation"],
  extension: ["addition"],
  garage: ["construction"],
  overbilled: ["overcharge"],
  overcharg: ["overcharge"],
  surprise: ["bill"],
  appeal: ["dispute"],
  contest: ["dispute"],
  challenge: ["dispute"],
  insurance: ["bill", "dispute"],
  handyman: ["contractor"],
  plumber: ["contractor", "plumbing"],
  electrician: ["contractor", "electrical"],
  roofer: ["contractor", "roof"],
  quotation: ["quote"],
  proposal: ["quote"],
};

function stem(word: string): string {
  let w = word;
  if (w.length > 4 && w.endsWith("ies")) return `${w.slice(0, -3)}y`;
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  if (w.length > 4 && /(xes|ses|ches|shes)$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter((w) => w.length > 0);
}

export function tokenize(text: string): string[] {
  return words(text)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w))
    .map(stem);
}

interface IndexedWorkflow {
  workflow: Workflow;
  nameTokens: Set<string>;
  keywordTokens: Set<string>;
  textTokens: Set<string>;
}

const INDEX: IndexedWorkflow[] = WORKFLOWS.map((workflow) => ({
  workflow,
  nameTokens: new Set(tokenize(workflow.name)),
  keywordTokens: new Set(workflow.keywords.flatMap((k) => tokenize(k))),
  textTokens: new Set(tokenize(`${workflow.job} ${workflow.summary} ${getCategory(workflow.category).name}`)),
}));

function scoreToken(token: string, entry: IndexedWorkflow): number {
  if (entry.nameTokens.has(token)) return 6;
  if (entry.keywordTokens.has(token)) return 4;
  if (token.length >= 4) {
    for (const k of entry.keywordTokens) {
      if (k.startsWith(token) || (k.length >= 4 && token.startsWith(k))) return 2.5;
    }
    for (const n of entry.nameTokens) {
      if (n.startsWith(token)) return 2.5;
    }
  }
  if (entry.textTokens.has(token)) return 1;
  return 0;
}

export interface SearchResult {
  workflow: Workflow;
  score: number;
  /** The visitor's own words that produced the match. */
  matchedTerms: string[];
}

const STATUS_ORDER: Record<WorkflowStatus, number> = { "try-now": 0, "in-development": 1, explore: 2 };

/** True when the text contains at least one word the search can use. */
export function hasSearchableWords(query: string): boolean {
  return words(query).some((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

/**
 * Rank the catalogue against a task description. Returns only workflows with a real
 * match, best first; an empty array means nothing in the catalogue fits.
 */
export function searchWorkflows(query: string): SearchResult[] {
  const rawWords = words(query).filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  if (rawWords.length === 0) return [];

  const results: SearchResult[] = [];
  for (const entry of INDEX) {
    let score = 0;
    const matched: string[] = [];
    for (const raw of rawWords) {
      const token = stem(raw);
      let best = scoreToken(token, entry);
      const expansions = SYNONYMS[token] ?? SYNONYMS[raw] ?? [];
      for (const phrase of expansions) {
        for (const t of tokenize(phrase)) {
          best = Math.max(best, scoreToken(t, entry) * 0.8);
        }
      }
      if (best > 0) {
        score += best;
        if (!matched.includes(raw)) matched.push(raw);
      }
    }
    // A single passing mention in a description is not a match.
    if (score >= 2) results.push({ workflow: entry.workflow, score, matchedTerms: matched });
  }

  return results.sort(
    (a, b) =>
      b.score - a.score ||
      STATUS_ORDER[a.workflow.status] - STATUS_ORDER[b.workflow.status] ||
      a.workflow.name.localeCompare(b.workflow.name),
  );
}
