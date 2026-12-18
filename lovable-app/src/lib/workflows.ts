// The catalogue of Aicyclopedia-owned products (all in development; some have a hands-on preview)
// and the search that ranks them.
// Search only matches a visitor's words against this catalogue. It never generates answers.

/** No product is released yet, so there is one status. A hands-on preview does not change it. */
export type WorkflowStatus = "in-development";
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
  /** A concrete before and after: what a person arrives with and the thing they leave with. */
  example: { bring: string; leave: string };
  /** What the visitor brings. */
  inputs: string[];
  /** What the product gives back. */
  produces: string[];
  /** How the experience would go, in order. */
  steps: string[];
  /** Material limits a visitor should know, kept short. */
  notes: string[];
  /** One line on the hands-on preview on the product page, or null when there isn't one. */
  preview: string | null;
  /** Search vocabulary, including everyday synonyms. */
  keywords: string[];
}

export const CATEGORIES: readonly Category[] = [
  { id: "travel", name: "Travel & points", blurb: "Trips, loyalty balances and getting there for less." },
  { id: "money", name: "Money & taxes", blurb: "Paperwork, bills and the numbers behind them." },
  { id: "home", name: "Home & property", blurb: "Projects, permits and the people you hire." },
  { id: "business", name: "Business", blurb: "Spend, operations and the jobs nobody has time for." },
];

export const STATUS_META: Record<WorkflowStatus, { label: string; meaning: string }> = {
  "in-development": {
    label: "In development",
    meaning:
      "The product is still being built and hasn't been released. Where a page has a hands-on preview, that preview is an early piece of the product, built from fixed rules and templates rather than an AI model.",
  },
};

/** The link text on a product card. */
export function workflowAction(workflow: Workflow): string {
  return workflow.preview ? "Try the preview" : "See the plan";
}

export const WORKFLOWS: readonly Workflow[] = [
  {
    slug: "ad-leak-finder",
    name: "Ad Leak Finder",
    category: "business",
    status: "in-development",
    job: "Find search terms that may be wasting ad spend",
    summary:
      "A reviewer for your Google Ads Search terms report. It picks out the terms that look like job seekers, freebie hunters or do-it-yourselfers, and the ones that spent money without a recorded conversion, so you can decide what to cut.",
    example: {
      bring: "A Search terms export with 2,400 rows and a hunch that some of those clicks will never buy.",
      leave: "A short review list: each term with the reason it was picked out and what it cost, ready to work through in a spreadsheet.",
    },
    inputs: ["A Search terms report exported from Google Ads as a CSV", "The spend level at which a term with no conversions deserves a look"],
    produces: [
      "The search terms worth reviewing, each with the reason it was picked out",
      "The spend behind those terms, as a prompt to review rather than confirmed waste",
      "A review CSV to download and work through",
    ],
    steps: [
      "Export your Search terms report from Google Ads.",
      "Set your review threshold.",
      "Go through the picked-out terms and their reasons, then download the list.",
    ],
    notes: [
      "You make every change yourself in Google Ads. Ad Leak Finder never edits your account or adds negative keywords.",
      "The first version uses fixed rules rather than an AI model.",
    ],
    preview: null,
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
      "An award-travel planner that starts from the points you hold and the trip you want, then lays out where to look first and what to compare.",
    example: {
      bring: "180,000 card points, 62,000 airline miles and a plan to take two people to Lisbon in May.",
      leave: "A one-page trip brief and a search checklist: which balance to check first, in what order, and what to compare before you move any points.",
    },
    inputs: ["Your points and miles balances", "Where and roughly when you want to go", "How flexible you are"],
    produces: [
      "A shortlist of programs and transfer paths worth checking for your trip",
      "A step-by-step search plan to run on the airline and hotel sites",
      "Notes on the trade-offs: cash or points, dates, cabins and stops",
    ],
    steps: [
      "List the balances you hold.",
      "Describe the trip: where, roughly when, who's going and how flexible you are.",
      "Follow the search plan on each program's site and note what you find.",
    ],
    notes: [
      "PointsGPT doesn't see live award seats. You confirm availability and current program rules on each program's own site before moving points.",
      "It never books travel or signs in to your loyalty accounts.",
    ],
    preview: "Build a trip planning brief and search checklist from your own balances.",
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
      "A tax preparation organizer: a checklist of the documents your year usually calls for, what's still missing, and a tidy summary to hand to whoever prepares your return.",
    example: {
      bring: "A salaried job, some freelance income, a mortgage and a drawer of half-sorted paperwork.",
      leave: "A document checklist showing what's in hand and what's still to get, plus a summary for your preparer.",
    },
    inputs: ["A few facts about your year: work, home, family, investments", "The documents you've already collected"],
    produces: [
      "A personal document checklist with what's in hand and what's missing",
      "A dated to-do list for the weeks before you file",
      "An organized summary for your preparer or your own tax software",
    ],
    steps: [
      "Tick what applied to your year.",
      "Mark each document as in hand or still to get.",
      "Take the checklist and summary to your preparer or your tax software.",
    ],
    notes: [
      "TaxGPT organizes paperwork. It doesn't file a return or give tax advice; your preparer or the IRS instructions decide what you need.",
    ],
    preview: "Build a document checklist for your year and mark what you already have.",
    keywords: [
      "tax", "taxes", "tax season", "tax return", "return", "filing", "file", "irs", "deduction", "receipt", "w2", "w-2",
      "1099", "paperwork", "document", "organize", "organizer", "accountant", "preparer", "refund",
    ],
  },
  {
    slug: "permit-help",
    name: "Permit Help",
    category: "home",
    status: "in-development",
    job: "Work out whether your project needs a permit",
    summary:
      "A permit preflight for your city: describe the project and where it is, and arrive at the permit office with the right questions and the paperwork they usually ask for.",
    example: {
      bring: "A 12 × 16 ft deck you want to build behind your house, and no idea who to call.",
      leave: "A one-page project summary and an ordered list of questions for your local permit office.",
    },
    inputs: ["Your city or county", "A plain description of the project"],
    produces: [
      "A preflight checklist: the permit types to ask about and the documents usually requested",
      "Questions for your local permit office, in order",
      "A one-page project summary to send or bring with you",
    ],
    steps: [
      "Describe the project and where it is.",
      "Tick the kinds of work involved.",
      "Take the summary and questions to your permit office.",
    ],
    notes: [
      "Your local permit office decides what's required. Permit Help gets you ready for that conversation; it doesn't rule on your project or submit applications.",
    ],
    preview: "Turn your project details into a one-page summary and questions for your permit office.",
    keywords: [
      "permit", "permits", "building permit", "city", "county", "zoning", "code", "inspection", "renovation", "remodel",
      "deck", "fence", "addition", "construction", "adu", "shed", "electrical", "plumbing", "application", "home project",
    ],
  },
  {
    slug: "bill-dispute-helper",
    name: "Bill Dispute Helper",
    category: "money",
    status: "in-development",
    job: "Push back on a bill that looks wrong",
    summary:
      "Turn a confusing bill into a clear dispute: which charges you're questioning, what you're asking for, and a letter and call notes you send and use yourself.",
    example: {
      bring: "A hospital statement for 680.00 with the same blood test listed twice.",
      leave: "A factual dispute letter you can edit and send, and a call sheet to record who you spoke to and what they agreed.",
    },
    inputs: ["The bill or statement", "What you think is wrong and what you've tried so far"],
    produces: [
      "A plain list of the charges you're questioning and the amount in dispute",
      "A dispute letter and call notes, ready for you to edit and send",
      "A log of who you spoke to, when, and what they agreed to do",
    ],
    steps: [
      "Enter the charges and tick the ones you're disputing.",
      "Pick your reason and what you're asking for.",
      "Edit the letter, send it yourself, and keep the call notes as you follow up.",
    ],
    notes: [
      "You send the letter and make the calls. The helper doesn't contact the company, give legal advice or predict the outcome.",
    ],
    preview: "Enter the charges and your reason to draft a dispute letter and call notes.",
    keywords: [
      "bill", "bills", "dispute", "charge", "overcharge", "overcharged", "invoice", "statement", "medical bill",
      "hospital", "utility", "fee", "fees", "error", "refund", "complaint", "letter", "negotiate", "billing",
    ],
  },
  {
    slug: "quote-check",
    name: "Quote Check",
    category: "home",
    status: "in-development",
    job: "Compare contractor quotes line by line",
    summary:
      "Put contractor quotes side by side on the same terms, so you can see what each one includes, leaves out or words loosely before you sign.",
    example: {
      bring: "Two roofing quotes that are 3,100.00 apart and laid out completely differently.",
      leave: "A side-by-side table on matching line items, the gaps in each quote, and the questions to send each contractor.",
    },
    inputs: ["Two or more written quotes for the same job", "What matters most to you: price, timing or scope"],
    produces: [
      "A side-by-side comparison on matching line items",
      "The gaps and loose wording in each quote",
      "Follow-up questions to send before you sign",
    ],
    steps: [
      "Enter each quote's line items, total and terms.",
      "Check the side-by-side table and the items only one quote lists.",
      "Send each contractor their follow-up questions.",
    ],
    notes: [
      "Quote Check compares what's written. It doesn't judge whether a price is fair for your area or vouch for a contractor.",
    ],
    preview: "Enter two quotes to see them side by side with follow-up questions for each contractor.",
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
  "Check if my deck needs a permit",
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
      a.workflow.name.localeCompare(b.workflow.name),
  );
}
