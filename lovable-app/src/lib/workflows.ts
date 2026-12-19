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
  /** The end-to-end service we are building, distinct from the current preview. */
  promise: string;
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
    job: "Find and fix the clicks wasting your ad budget",
    summary:
      "We review your search terms, show you the spend that needs attention, prepare the changes, and keep checking the account after you approve them.",
    promise: "We flag costly searches, put the proposed exclusions in front of you, apply approved changes when account access is connected, and monitor what happens next.",
    example: {
      bring: "A Search terms export with 2,400 rows and a hunch that some of those clicks will never buy.",
      leave: "A clear action list, approved exclusions applied to the account, and a follow-up showing whether irrelevant spend fell.",
    },
    inputs: ["A Search terms report exported from Google Ads as a CSV", "The spend level at which a term with no conversions deserves a look"],
    produces: [
      "The search terms worth reviewing, each with the reason it was picked out",
      "The spend behind those terms, as a prompt to review rather than confirmed waste",
      "An approved change list and ongoing checks on search quality",
    ],
    steps: [
      "Connect your account and set a review threshold.",
      "Approve the changes we recommend, with the reason and spend shown for each.",
      "We apply authorized changes and keep checking the search terms afterward.",
    ],
    notes: [
      "The current CSV reviewer is an unreleased, fixed-rule prototype. Account connections and ongoing changes are part of the planned product.",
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
    job: "Turn your points into a trip you can actually book",
    summary:
      "We look for award options that fit your dates and balances, compare the real cash cost, and guide you through the transfer and booking before availability disappears.",
    promise: "We find bookable options, compare points and cash, help you choose, then guide the transfer and booking with a final itinerary check.",
    example: {
      bring: "180,000 card points, 62,000 airline miles and a plan to take two people to Lisbon in May.",
      leave: "A short list of available flights with the total points and fees, plus help getting the chosen itinerary booked.",
    },
    inputs: ["Your points and miles balances", "Where and roughly when you want to go", "How flexible you are"],
    produces: [
      "A shortlist of programs and transfer paths worth checking for your trip",
      "A shortlist of current, bookable options with points, fees and cash comparisons",
      "Notes on the trade-offs: cash or points, dates, cabins and stops",
    ],
    steps: [
      "Tell us your balances, dates, destinations and flexibility.",
      "Review available options and choose the itinerary that fits.",
      "Complete the transfer and booking with guided checks before and after.",
    ],
    notes: [
      "Today's preview makes a planning brief from your inputs. Live award searches, transfer guidance and booking support are planned, not available yet.",
      "Award availability and program terms can change before booking.",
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
    job: "Get tax season handled without chasing paperwork",
    summary:
      "We gather the documents your situation calls for, follow up on what's missing, organize the packet, and track the handoff to your tax professional through filing.",
    promise: "We build your document list, chase missing items with you, assemble a clean packet for your preparer, and track open requests until the return is ready to file.",
    example: {
      bring: "A salaried job, some freelance income, a mortgage and a drawer of half-sorted paperwork.",
      leave: "An organized packet for your preparer, fewer last-minute requests, and a clear view of what still needs your attention.",
    },
    inputs: ["A few facts about your year: work, home, family, investments", "The documents you've already collected"],
    produces: [
      "A personal document checklist with what's in hand and what's missing",
      "A dated to-do list for the weeks before you file",
      "An organized packet and a tracked handoff to your tax preparer",
    ],
    steps: [
      "Tell us what happened during your tax year.",
      "Collect documents and work through requests for anything missing.",
      "Review the packet with your preparer and track requests until filing is ready.",
    ],
    notes: [
      "Today's preview only builds a document checklist. Document collection and preparer handoff are planned; a licensed tax professional remains responsible for tax advice and filing.",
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
    job: "Get the right permit for your home project",
    summary:
      "We identify the local requirements, help assemble the application, track the submission and requests for changes, and keep the project moving toward an answer.",
    promise: "We check the local process, prepare the application with you, submit it where authorized, and track corrections and status until the authority gives a decision.",
    example: {
      bring: "A 12 × 16 ft deck you want to build behind your house, and no idea who to call.",
      leave: "A prepared application and one place to see what the permit office still needs and when it responds.",
    },
    inputs: ["Your city or county", "A plain description of the project"],
    produces: [
      "A preflight checklist: the permit types to ask about and the documents usually requested",
      "A prepared application and requested supporting documents",
      "A status record of submissions, corrections and responses",
    ],
    steps: [
      "Describe the project and confirm your jurisdiction.",
      "Review the application and authorize submission where available.",
      "Track requests for changes and the final decision in one place.",
    ],
    notes: [
      "Today's preview only prepares questions and a project summary. Submission and tracking are planned. Your local authority decides the requirements and outcome.",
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
    job: "Dispute a wrong bill and stay on it until there's an answer",
    summary:
      "We find the charges to challenge, send the dispute on your behalf once you approve it, follow up with the company, and track the response through resolution.",
    promise: "We check the charges, prepare the evidence and letter, send it with your approval, then follow up and keep a record until the company responds and the case is resolved or your next step is clear.",
    example: {
      bring: "A hospital statement for 680.00 with the same blood test listed twice.",
      leave: "A dispute sent on your behalf, a record of every response, and a clear resolution or next step.",
    },
    inputs: ["The bill or statement", "What you think is wrong and what you've tried so far"],
    produces: [
      "A plain list of the charges you're questioning and the amount in dispute",
      "A dispute letter sent after your approval, with supporting evidence",
      "A case timeline of follow-ups, responses and resolution",
    ],
    steps: [
      "Show us the bill and the charges you question.",
      "Review and approve the dispute and supporting evidence.",
      "We send it, follow up, and track responses until there is a resolution or clear next step.",
    ],
    notes: [
      "Today's preview only drafts a letter and call notes in your browser. Sending and follow-up are planned, require your approval, and cannot guarantee an adjustment.",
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
    job: "Choose a contractor with the scope and price clear",
    summary:
      "We put the bids on equal footing, get missing scope clarified with your approval, and help you confirm the final terms before you sign.",
    promise: "We compare the bids, prepare questions for each contractor, help send and track the answers, then present a final side-by-side decision and scope to confirm.",
    example: {
      bring: "Two roofing quotes that are 3,100.00 apart and laid out completely differently.",
      leave: "Clarified bids on equal terms, written answers to the important questions, and a confident choice before signing.",
    },
    inputs: ["Two or more written quotes for the same job", "What matters most to you: price, timing or scope"],
    produces: [
      "A side-by-side comparison on matching line items",
      "The gaps and loose wording in each quote",
      "Tracked questions and a final comparison after contractors reply",
    ],
    steps: [
      "Share each quote and tell us what matters most.",
      "Review the gaps and approve questions for the contractors.",
      "Compare the written replies and confirm the final scope before signing.",
    ],
    notes: [
      "Today's preview only compares what you enter. Contractor outreach and response tracking are planned; the final hiring decision stays with you.",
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
