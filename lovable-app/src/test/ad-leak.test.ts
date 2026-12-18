import { describe, expect, it } from "vitest";

import {
  SAMPLE_CSV,
  buildReviewCsv,
  parseCsv,
  parseNumber,
  parseSearchTermsReport,
  reviewRows,
  sanitizeCell,
  summarize,
  type ParsedReport,
} from "@/lib/ad-leak";

function parseOk(text: string): ParsedReport {
  const result = parseSearchTermsReport(text);
  if (!result.ok) throw new Error(result.error);
  return result;
}

describe("CSV parsing", () => {
  it("handles quoted commas, escaped quotes and newlines inside quotes", () => {
    expect(parseCsv('a,"b, c","say ""hi""","two\nlines"\r\nd,e,f,g')).toEqual([
      ["a", "b, c", 'say "hi"', "two\nlines"],
      ["d", "e", "f", "g"],
    ]);
  });

  it("reads numbers with thousands separators, currency symbols and dashes", () => {
    expect(parseNumber("1,234.56")).toBe(1234.56);
    expect(parseNumber("$12.30")).toBe(12.3);
    expect(parseNumber("1.234,56")).toBe(1234.56);
    expect(parseNumber("--")).toBe(0);
    expect(parseNumber("abc")).toBeNull();
  });

  it("skips the export preamble and Total rows", () => {
    const report = parseOk(SAMPLE_CSV);
    expect(report.preambleLines).toBe(2);
    expect(report.totalRowsIgnored).toBe(2);
    expect(report.rows).toHaveLength(15);
    expect(report.hasCampaign).toBe(true);
    expect(report.rows[1]).toMatchObject({ term: "plumber jobs, full time", cost: 96.6, clicks: 21, conversions: 0 });
  });

  it("names the required columns that are missing", () => {
    const result = parseSearchTermsReport("Search term,Clicks\nfoo,3\n");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("Cost");
      expect(result.error).toContain("Conversions");
      expect(result.error).not.toContain("Clicks,");
    }
  });

  it("rejects a file with no Search term column", () => {
    expect(parseSearchTermsReport("Keyword,Cost,Clicks,Conversions\nfoo,1,1,0\n").ok).toBe(false);
    expect(parseSearchTermsReport("   ").ok).toBe(false);
  });

  it("works without the optional Campaign column and counts unreadable rows", () => {
    const report = parseOk("Search term,Cost,Clicks,Conversions\nfoo,10,2,0\nbar,oops,2,0\n");
    expect(report.hasCampaign).toBe(false);
    expect(report.rows).toHaveLength(1);
    expect(report.skippedRows).toBe(1);
  });
});

describe("review rules", () => {
  const rows = parseOk(SAMPLE_CSV).rows;
  const reasonsFor = (term: string, threshold: number | null = 50) =>
    reviewRows(rows, threshold)
      .find((r) => r.term === term)
      ?.reasons.map((r) => r.kind);

  it("flags job-seeking, free/template and DIY wording", () => {
    expect(reasonsFor("plumber salary")).toContain("job");
    expect(reasonsFor("free plumbing invoice template")).toContain("free");
    expect(reasonsFor("diy drain unblocker")).toEqual(["diy"]);
  });

  it("flags spend at or above the threshold with no conversions, and nothing below it", () => {
    expect(reasonsFor("tankless water heater brands")).toEqual(["no-conversions"]);
    expect(reasonsFor("tankless water heater brands", 300)).toEqual([]);
    expect(reasonsFor("tankless water heater brands", 298.32)).toEqual(["no-conversions"]);
  });

  it("does not flag converting terms with ordinary wording", () => {
    expect(reasonsFor("emergency plumber near me", 1)).toEqual([]);
  });

  it("counts each flagged term's spend once", () => {
    const summary = summarize(reviewRows(rows, 50));
    // "plumber jobs, full time" has two reasons but its 96.60 is counted once.
    expect(summary.flaggedTerms).toBe(9);
    expect(summary.flaggedSpend).toBeCloseTo(865.81, 2);
    expect(summary.totalSpend).toBeCloseTo(2333.6, 2);
  });
});

describe("review CSV export", () => {
  it("neutralises cells a spreadsheet would run as a formula", () => {
    expect(sanitizeCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(sanitizeCell("+plumber +reviews")).toBe("'+plumber +reviews");
    expect(sanitizeCell("-1+1")).toBe("'-1+1");
    expect(sanitizeCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(sanitizeCell("  =cmd")).toBe("'  =cmd");
    expect(sanitizeCell("\t=cmd")).toBe("'\t=cmd");
    expect(sanitizeCell("plumber near me")).toBe("plumber near me");
  });

  it("writes sanitised, quoted rows", () => {
    const reviewed = reviewRows(
      [{ id: "a", term: '=cmd|"x"', campaign: "@camp", cost: 60, clicks: 3, conversions: 0 }],
      50,
    );
    const lines = buildReviewCsv(reviewed).trim().split("\r\n");
    expect(lines).toHaveLength(2);
    expect(lines[1]).toMatch(/^"'=cmd\|""x""","'@camp",60\.00,3,0,/);
  });
});
