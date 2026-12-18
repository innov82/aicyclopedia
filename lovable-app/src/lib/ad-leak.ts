// Ad Leak Finder: a rules-based reviewer for Google Ads "Search terms" CSV exports.
// Everything here is pure and runs in the browser. Nothing is uploaded.

export type ReasonKind = "job" | "free" | "diy" | "no-conversions";

export interface Reason {
  kind: ReasonKind;
  detail: string;
}

export interface TermRow {
  id: string;
  term: string;
  campaign: string | null;
  cost: number;
  clicks: number;
  conversions: number;
}

export interface ReviewedRow extends TermRow {
  reasons: Reason[];
}

export interface ParsedReport {
  ok: true;
  rows: TermRow[];
  hasCampaign: boolean;
  /** Data rows that could not be read (bad numbers or no search term). */
  skippedRows: number;
  /** Summary rows such as "Total: ..." that were left out on purpose. */
  totalRowsIgnored: number;
  /** Lines above the column headings (export title, date range). */
  preambleLines: number;
  /** Source rows merged because they shared a search term and campaign. */
  mergedRows: number;
}

export interface ParseFailure {
  ok: false;
  error: string;
}

export const REASON_LABELS: Record<ReasonKind, string> = {
  job: "Job-seeking",
  free: "Free / template",
  diy: "DIY",
  "no-conversions": "Spend, no conversions",
};

export const MAX_FILE_BYTES = 15 * 1024 * 1024;

/** Decode an uploaded file. Google's "Excel .csv" export is UTF-16; the plain one is UTF-8. */
export function decodeCsvBytes(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const b0 = bytes[0];
  const b1 = bytes[1];
  if (b0 === 0xff && b1 === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  if (b0 === 0xfe && b1 === 0xff) return new TextDecoder("utf-16be").decode(bytes);
  return new TextDecoder("utf-8").decode(bytes);
}

/** RFC 4180-style parser: quoted fields, escaped quotes, newlines inside quotes, CRLF. */
export function parseCsv(input: string, delimiter = ","): string[][] {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let fieldStarted = false;

  const endField = () => {
    row.push(field);
    field = "";
    fieldStarted = false;
  };
  const endRow = () => {
    endField();
    rows.push(row);
    row = [];
  };

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"' && !fieldStarted) {
      inQuotes = true;
      fieldStarted = true;
    } else if (ch === delimiter) {
      endField();
    } else if (ch === "\n") {
      endRow();
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") i++;
      endRow();
    } else {
      field += ch;
      fieldStarted = true;
    }
  }
  if (field !== "" || row.length > 0) endRow();
  return rows;
}

/** Read "1,234.56", "$12.30", "1.234,56", "--" and similar. Returns null when unreadable. */
export function parseNumber(raw: string): number | null {
  let s = raw.trim();
  if (s === "" || s === "--" || s === "—" || s === "-") return 0;
  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  if (/[a-z]/i.test(s.replace(/[A-Z]{2,3}/g, ""))) return null;
  s = s.replace(/[^\d.,-]/g, "");
  if (s.includes("-")) {
    negative = !negative;
    s = s.replace(/-/g, "");
  }
  if (!/\d/.test(s)) return null;
  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");
  if (lastDot >= 0 && lastComma >= 0) {
    s = lastComma > lastDot ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  } else if (lastComma >= 0) {
    const parts = s.split(",");
    const tail = parts[1] ?? "";
    s = parts.length === 2 && tail.length !== 3 ? `${parts[0] ?? ""}.${tail}` : s.replace(/,/g, "");
  } else if (s.split(".").length > 2) {
    s = s.replace(/\./g, "");
  }
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return negative ? -n : n;
}

type ColumnKey = "term" | "cost" | "clicks" | "conversions" | "campaign";

const REQUIRED: { key: Exclude<ColumnKey, "campaign">; label: string }[] = [
  { key: "term", label: "Search term" },
  { key: "cost", label: "Cost" },
  { key: "clicks", label: "Clicks" },
  { key: "conversions", label: "Conversions" },
];

function matchColumn(header: string): ColumnKey | null {
  const h = header.trim().toLowerCase().replace(/\s+/g, " ");
  if (h === "search term" || h === "search terms") return "term";
  if (h === "cost" || /^cost \([a-z$€£]{1,4}\)$/.test(h)) return "cost";
  if (h === "clicks") return "clicks";
  if (h === "conversions" || h === "conv.") return "conversions";
  if (h === "campaign" || h === "campaign name") return "campaign";
  return null;
}

function mapHeader(cells: string[]): Partial<Record<ColumnKey, number>> {
  const map: Partial<Record<ColumnKey, number>> = {};
  cells.forEach((cell, index) => {
    const key = matchColumn(cell);
    if (key && map[key] === undefined) map[key] = index;
  });
  return map;
}

const HEADER_SCAN_ROWS = 40;
const DELIMITERS = [",", "\t", ";"] as const;

/** Parse a Search terms export, skipping the title/date preamble and any "Total" rows. */
export function parseSearchTermsReport(text: string): ParsedReport | ParseFailure {
  if (text.trim() === "") {
    return { ok: false, error: "This file is empty. Export the Search terms report from Google Ads as CSV and try again." };
  }

  let best: { rows: string[][]; headerIndex: number; map: Partial<Record<ColumnKey, number>> } | null = null;
  for (const delimiter of DELIMITERS) {
    const rows = parseCsv(text, delimiter);
    for (let i = 0; i < Math.min(rows.length, HEADER_SCAN_ROWS); i++) {
      const map = mapHeader(rows[i] ?? []);
      if (map.term !== undefined) {
        const found = REQUIRED.filter((c) => map[c.key] !== undefined).length;
        const bestFound = best ? REQUIRED.filter((c) => best?.map[c.key] !== undefined).length : -1;
        if (found > bestFound) best = { rows, headerIndex: i, map };
        break;
      }
    }
  }

  if (!best) {
    return {
      ok: false,
      error:
        'Couldn\'t find a "Search term" column in the first rows of this file. Make sure it\'s the Search terms report (not Keywords or Campaigns) exported as CSV.',
    };
  }

  const missing = REQUIRED.filter((c) => best.map[c.key] === undefined).map((c) => c.label);
  if (missing.length > 0) {
    return {
      ok: false,
      error: `This file is missing required column${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}. In Google Ads, add ${missing.length > 1 ? "them" : "it"} to the Search terms table, then export again.`,
    };
  }

  const termCol = best.map.term ?? 0;
  const costCol = best.map.cost ?? 0;
  const clicksCol = best.map.clicks ?? 0;
  const convCol = best.map.conversions ?? 0;
  const campaignCol = best.map.campaign;

  const merged = new Map<string, TermRow>();
  let skippedRows = 0;
  let totalRowsIgnored = 0;
  let dataRows = 0;

  for (let i = best.headerIndex + 1; i < best.rows.length; i++) {
    const cells = best.rows[i] ?? [];
    if (cells.every((c) => c.trim() === "")) continue;
    const first = (cells[0] ?? "").trim().toLowerCase();
    const term = (cells[termCol] ?? "").trim();
    if (first.startsWith("total") || term.toLowerCase().startsWith("total:")) {
      totalRowsIgnored++;
      continue;
    }
    const cost = parseNumber(cells[costCol] ?? "");
    const clicks = parseNumber(cells[clicksCol] ?? "");
    const conversions = parseNumber(cells[convCol] ?? "");
    if (term === "" || cost === null || clicks === null || conversions === null) {
      skippedRows++;
      continue;
    }
    dataRows++;
    const campaign = campaignCol === undefined ? null : (cells[campaignCol] ?? "").trim() || null;
    const key = `${term.toLowerCase()}\u0000${campaign ?? ""}`;
    const existing = merged.get(key);
    if (existing) {
      existing.cost += cost;
      existing.clicks += clicks;
      existing.conversions += conversions;
    } else {
      merged.set(key, { id: `r${merged.size}`, term, campaign, cost, clicks, conversions });
    }
  }

  if (merged.size === 0) {
    return {
      ok: false,
      error:
        skippedRows > 0
          ? `Found the column headings, but none of the ${skippedRows} data rows could be read. Check that Cost, Clicks and Conversions contain numbers.`
          : "Found the column headings, but there are no search term rows underneath them.",
    };
  }

  return {
    ok: true,
    rows: [...merged.values()],
    hasCampaign: campaignCol !== undefined,
    skippedRows,
    totalRowsIgnored,
    preambleLines: best.headerIndex,
    mergedRows: dataRows - merged.size,
  };
}

const INTENT_RULES: { kind: Exclude<ReasonKind, "no-conversions">; label: string; pattern: RegExp }[] = [
  {
    kind: "job",
    label: "Job-seeking wording",
    pattern:
      /\b(jobs?|careers?|hiring|salary|salaries|resumes?|internships?|employment|vacanc(?:y|ies)|recruit(?:er|ers|ing|ment)|apprenticeships?|job openings?)\b/i,
  },
  {
    kind: "free",
    label: "Free / template wording",
    pattern: /\b(free|freebies?|templates?|samples?|examples?|pdf|downloads?|printables?|no cost)\b/i,
  },
  {
    kind: "diy",
    label: "DIY wording",
    pattern:
      /\b(diy|how to|do it yourself|yourself|tutorials?|homemade|make your own|build your own|step by step|by myself)\b/i,
  },
];

export function formatAmount(value: number): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Apply the review rules. `threshold` is the cost-per-conversion review threshold:
 * a term that has spent at least that much with zero recorded conversions is flagged.
 * Pass null to switch that rule off (for example while the input is invalid).
 */
export function reviewRows(rows: readonly TermRow[], threshold: number | null): ReviewedRow[] {
  return rows.map((row) => {
    const reasons: Reason[] = [];
    for (const rule of INTENT_RULES) {
      const match = rule.pattern.exec(row.term);
      if (match) reasons.push({ kind: rule.kind, detail: `${rule.label}: “${match[0].toLowerCase()}”` });
    }
    if (threshold !== null && row.cost > 0 && row.cost >= threshold && row.conversions === 0) {
      reasons.push({
        kind: "no-conversions",
        detail: `Spent ${formatAmount(row.cost)} with no recorded conversions (threshold ${formatAmount(threshold)})`,
      });
    }
    return { ...row, reasons };
  });
}

export interface ReviewSummary {
  totalTerms: number;
  totalSpend: number;
  flaggedTerms: number;
  /** Spend on flagged terms. Each term counts once. This is for review, not confirmed waste. */
  flaggedSpend: number;
  byKind: Record<ReasonKind, number>;
}

export function summarize(rows: readonly ReviewedRow[]): ReviewSummary {
  const summary: ReviewSummary = {
    totalTerms: rows.length,
    totalSpend: 0,
    flaggedTerms: 0,
    flaggedSpend: 0,
    byKind: { job: 0, free: 0, diy: 0, "no-conversions": 0 },
  };
  for (const row of rows) {
    summary.totalSpend += row.cost;
    if (row.reasons.length === 0) continue;
    summary.flaggedTerms++;
    summary.flaggedSpend += row.cost;
    for (const kind of new Set(row.reasons.map((r) => r.kind))) summary.byKind[kind]++;
  }
  return summary;
}

/**
 * Neutralise spreadsheet formula injection: a cell that a spreadsheet would treat as a
 * formula (=, +, -, @, or a leading tab / carriage return) is prefixed with an apostrophe.
 */
export function sanitizeCell(value: string): string {
  return /^[\t\r]|^\s*[=+\-@]/.test(value) ? `'${value}` : value;
}

function csvText(value: string): string {
  return `"${sanitizeCell(value).replace(/"/g, '""')}"`;
}

/** Build the downloadable review sheet for flagged rows. */
export function buildReviewCsv(rows: readonly ReviewedRow[]): string {
  const header = [
    "Search term",
    "Campaign",
    "Cost",
    "Clicks",
    "Conversions",
    "Why it was flagged (for review, not confirmed waste)",
    "Your decision",
  ];
  const lines = [header.map(csvText).join(",")];
  for (const row of rows) {
    lines.push(
      [
        csvText(row.term),
        csvText(row.campaign ?? ""),
        row.cost.toFixed(2),
        String(row.clicks),
        String(row.conversions),
        csvText(row.reasons.map((r) => r.detail).join("; ")),
        '""',
      ].join(","),
    );
  }
  return `${lines.join("\r\n")}\r\n`;
}

/** Made-up report for a fictional plumbing business, in the shape Google Ads exports. */
export const SAMPLE_CSV = `Search terms report
"November 1, 2026 - November 30, 2026"
Search term,Match type,Campaign,Ad group,Clicks,Impr.,Cost,Conversions
emergency plumber near me,Phrase match,Emergency Repairs,Emergency,48,612,412.80,9.00
"plumber jobs, full time",Broad match,Emergency Repairs,Emergency,21,540,96.60,0.00
plumber salary,Broad match,Emergency Repairs,Emergency,14,388,58.10,0.00
how to fix a leaking tap yourself,Broad match,Leak Repair,Taps,33,910,121.44,0.00
free plumbing invoice template,Broad match,Leak Repair,General,17,402,61.20,0.00
water heater installation cost,Phrase match,Water Heaters,Install,39,720,356.85,4.00
tankless water heater brands,Broad match,Water Heaters,Install,44,1310,298.32,0.00
blocked drain repair,Exact match,Drains,Drain Repair,27,330,201.15,6.00
diy drain unblocker,Broad match,Drains,Drain Repair,12,415,38.40,0.00
plumbing apprenticeship,Broad match,Emergency Repairs,Emergency,9,260,31.05,0.00
boiler service,Exact match,Boilers,Service,31,480,264.12,5.00
boiler pressure too high,Broad match,Boilers,Service,26,890,143.00,0.00
+plumber +reviews,Broad match,Emergency Repairs,Emergency,8,150,44.20,1.00
burst pipe repair,Exact match,Emergency Repairs,Emergency,19,205,188.67,4.00
pipe fitting diagram pdf,Broad match,Leak Repair,General,6,198,17.70,0.00
"Total: Search terms",,,,354,"8,710","2,333.60",29.00
"Total: Account",,,,354,"8,710","2,333.60",29.00
`;
