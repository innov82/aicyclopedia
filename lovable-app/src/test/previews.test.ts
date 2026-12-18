import { describe, expect, it } from "vitest";

import { SAMPLE_BILL, buildBillDispute, emptyBillDispute } from "@/lib/previews/bill-dispute";
import { SAMPLE_PERMIT, buildPermitIntake, emptyPermitIntake } from "@/lib/previews/permit-intake";
import { SAMPLE_TRIP, buildPointsBrief, emptyPointsBrief } from "@/lib/previews/points-brief";
import { SAMPLE_QUOTES, compareQuotes, emptyQuote } from "@/lib/previews/quote-check";
import { buildTaxChecklist, emptyTaxOrganizer } from "@/lib/previews/tax-organizer";
import { formatAmount, parseAmount } from "@/lib/previews/text";

describe("amount helpers", () => {
  it("reads amounts the way people type them and rejects text", () => {
    expect(parseAmount("$1,240.50")).toBe(1240.5);
    expect(parseAmount(" 900 ")).toBe(900);
    expect(parseAmount("about 900")).toBeNull();
    expect(parseAmount("")).toBeNull();
    expect(formatAmount(14800)).toBe("14,800.00");
    expect(formatAmount(-3100)).toBe("-3,100.00");
  });
});

describe("Quote Check comparison", () => {
  const result = compareQuotes(SAMPLE_QUOTES.a, SAMPLE_QUOTES.b);

  it("lines up differently worded items and keeps unmatched ones on their own side", () => {
    const pairs = result.rows
      .filter((r) => r.kind === "both")
      .map((r) => [r.a?.description, r.b?.description]);
    expect(pairs).toEqual([
      ["Tear off old shingles", "Remove existing roof (tear-off)"],
      ["Architectural shingles, 24 squares", "Shingles, 24 squares"],
      ["Underlayment and flashing", "Flashing and underlayment"],
      ["Dumpster and disposal", "Debris disposal"],
    ]);
    expect(result.rows.filter((r) => r.kind === "a-only").map((r) => r.a?.description)).toEqual([
      "Plywood replacement allowance",
    ]);
    expect(result.rows.filter((r) => r.kind === "b-only").map((r) => r.b?.description)).toEqual([
      "Ridge vent",
    ]);
  });

  it("reports the difference per line and overall as quote B minus quote A", () => {
    expect(result.rows[0]?.difference).toBe(-300);
    expect(result.totalDifference).toBe(-3100);
  });

  it("notices when line items don't add up to the stated total", () => {
    const [a, b] = result.summaries;
    expect(a.lineSum).toBe(14150);
    expect(a.gap).toBe(650);
    expect(b.lineSum).toBe(10900);
    expect(b.gap).toBe(800);
  });

  it("asks each contractor about the other quote's extra items, vague wording and blanks", () => {
    const [forA, forB] = result.questions;
    expect(forA.some((q) => q.includes("“Ridge vent”") && q.includes("included"))).toBe(true);
    expect(forA.some((q) => q.includes("“Plywood replacement allowance”") && q.includes("change"))).toBe(true);
    expect(forA.some((q) => q.includes("warranty"))).toBe(true);
    expect(forA.some((q) => q.includes("start and completion"))).toBe(false);
    expect(forA.some((q) => q.includes("excluded from this price"))).toBe(true);
    expect(forA.some((q) => q.includes("14,150.00") && q.includes("14,800.00") && q.includes("650.00"))).toBe(true);

    expect(forB.some((q) => q.includes("“Plywood replacement allowance”"))).toBe(true);
    expect(forB.some((q) => q.includes("start and completion"))).toBe(true);
    expect(forB.some((q) => q.includes("payment schedule"))).toBe(true);
    expect(forB.some((q) => q.includes("warranty"))).toBe(false);
    // Shingles differ by more than a quarter (7,900 vs 5,400); the question never quotes the other price.
    const shingles = forB.find((q) => q.includes("“Shingles, 24 squares”"));
    expect(shingles).toContain("5,400.00");
    expect(shingles).not.toContain("7,900");
  });

  it("stays not ready, with no questions, until both quotes have a line item", () => {
    const empty = compareQuotes(emptyQuote(), SAMPLE_QUOTES.b);
    expect(empty.ready).toBe(false);
    expect(empty.questions).toEqual([[], []]);
    expect(empty.totalDifference).toBeNull();
  });

  it("asks for a price when a line has none and skips the permit question when a quote covers permits", () => {
    const a = { ...emptyQuote(), lines: [{ description: "Permit fees", amount: "" }] };
    const b = { ...emptyQuote(), lines: [{ description: "Permit fees", amount: "200" }] };
    const [forA] = compareQuotes(a, b).questions;
    expect(forA).toContain("What is the price for “Permit fees”?");
    expect(forA.some((q) => q.includes("Who arranges any permits"))).toBe(false);
  });
});

describe("Bill Dispute Helper templates", () => {
  const result = buildBillDispute(SAMPLE_BILL, "March 10");

  it("totals only the charges marked as disputed", () => {
    expect(result.disputed).toEqual([{ description: "Blood panel, Feb 12 (second entry)", amount: 185 }]);
    expect(result.disputedTotal).toBe(185);
    expect(result.billTotal).toBe(680);
    expect(result.missing).toEqual([]);
  });

  it("writes the visitor's own facts into the letter and nothing about law or outcomes", () => {
    expect(result.letter).toContain("March 10");
    expect(result.letter).toContain("To: Sample Regional Hospital (fictional), Billing Department");
    expect(result.letter).toContain("account 000-EXAMPLE-42, statement dated March 3");
    expect(result.letter).toContain("- Blood panel, Feb 12 (second entry): 185.00");
    expect(result.letter).not.toContain("Office visit");
    expect(result.letter).toContain("The charge appears more than once");
    expect(result.letter).toContain("I had one blood test on February 12.");
    expect(result.letter).toContain("remove the disputed charge(s)");
    expect(result.letter.trimEnd().endsWith("Jordan Example")).toBe(true);
    expect(result.letter).not.toMatch(/\b(law|legal|statute|act|rights?|guarantee|entitled|attorney)\b/i);
  });

  it("gives call notes with blanks to fill in during the call", () => {
    expect(result.callNotes).toContain("Amount in dispute: 185.00");
    expect(result.callNotes).toContain("Reference or case number: ");
    expect(result.callNotes).toContain("What they agreed to do: ");
  });

  it("marks missing details with bracketed placeholders instead of inventing them", () => {
    const blank = buildBillDispute(emptyBillDispute(), "");
    expect(blank.ready).toBe(false);
    expect(blank.missing).toEqual([
      "your name",
      "the company's name",
      "an account or reference number",
      "the statement date",
    ]);
    expect(blank.letter).toContain("[date]");
    expect(blank.letter).toContain("[company name]");
    expect(blank.letter).toContain("Total in dispute: [amount]");
    expect(blank.letter.trimEnd().endsWith("[your name]")).toBe(true);
  });

  it("uses the chosen reason and request", () => {
    const itemize = buildBillDispute({ ...SAMPLE_BILL, reason: "not-recognized", request: "itemize" }, "March 10");
    expect(itemize.letter).toContain("I do not recognize this charge");
    expect(itemize.letter).toContain("send me an itemized explanation");
  });
});

describe("TaxGPT document organizer", () => {
  it("lists only the documents for the situations ticked, plus the ones everyone needs", () => {
    const result = buildTaxChecklist({ ...emptyTaxOrganizer(), situations: ["employed", "homeowner"] });
    expect(result.items.map((i) => i.id)).toEqual(["prior-return", "ids", "w2", "1098", "property-tax"]);
    expect(result.need).toHaveLength(5);
  });

  it("sorts documents into in hand, still to get and not applicable", () => {
    const result = buildTaxChecklist({
      taxYear: "2026",
      situations: ["employed", "homeowner"],
      statuses: { w2: "have", "prior-return": "have", "property-tax": "skip" },
      notes: "Moved in June.",
    });
    expect(result.have.map((i) => i.id)).toEqual(["prior-return", "w2"]);
    expect(result.need.map((i) => i.id)).toEqual(["ids", "1098"]);
    expect(result.skipped.map((i) => i.id)).toEqual(["property-tax"]);
    expect(result.summary).toContain("Tax paperwork summary for 2026");
    expect(result.summary).toContain("In hand (2)");
    expect(result.summary).toContain("Still to get (2)");
    expect(result.summary).toContain("Moved in June.");
    expect(result.summary).toContain("not a complete list");
  });
});

describe("PointsGPT trip brief", () => {
  const result = buildPointsBrief(SAMPLE_TRIP);

  it("reads balances typed as 180,000 or 62k and lists the largest first", () => {
    expect(result.balances).toEqual([
      { program: "Example Card Rewards (fictional)", amount: 180000 },
      { program: "Sample Air Miles (fictional)", amount: 62000 },
    ]);
    expect(result.brief).toContain("- Sample Air Miles (fictional): 62,000");
  });

  it("builds a search step per balance from the visitor's own trip and adds the checks to do themselves", () => {
    expect(result.ready).toBe(true);
    expect(result.checklist).toHaveLength(6);
    expect(result.checklist[0]).toContain("Dallas to Lisbon around mid-May for 2 adults");
    expect(result.checklist.some((s) => s.includes("confirm on both sites"))).toBe(true);
    expect(result.checklist.some((s) => s.includes("a few days before and after"))).toBe(true);
  });

  it("drops the date-shifting step for fixed dates and is not ready without a destination", () => {
    const fixed = buildPointsBrief({ ...SAMPLE_TRIP, flexibility: "fixed" });
    expect(fixed.checklist.some((s) => s.includes("a few days before and after"))).toBe(false);
    expect(buildPointsBrief(emptyPointsBrief()).ready).toBe(false);
  });
});

describe("Permit Help project intake", () => {
  const result = buildPermitIntake(SAMPLE_PERMIT);

  it("asks the office the open question first and adds one per kind of work ticked", () => {
    expect(result.ready).toBe(true);
    expect(result.questions[0]).toBe(
      "Does this project need a permit at this address? If so, which permit or permits?",
    );
    expect(result.questions).toContain("Do you need engineered or stamped drawings for the structural work?");
    expect(result.questions).toContain("Which setback, height or lot-coverage limits apply to this at my address?");
    expect(result.questions).toContain("Can I apply as the homeowner and do this work myself?");
    expect(result.questions.some((q) => q.includes("electrical"))).toBe(false);
  });

  it("never states that a permit is or isn't required", () => {
    const claims = result.summary
      .split("\n")
      .filter((line) => /\b(need|needs|required|must)\b/i.test(line) && !line.trimEnd().endsWith("?"));
    expect(claims).toEqual([]);
    expect(result.summary).toContain("12 ft × 16 ft");
  });

  it("adds contractor details and HOA reminders from the answers", () => {
    const contractor = buildPermitIntake({ ...SAMPLE_PERMIT, who: "contractor", hoa: "yes" });
    expect(contractor.gather).toContain("Your contractor's name and license or registration details");
    expect(contractor.reminders).toEqual([
      "Your HOA's approval is separate from the permit office. Ask the HOA what it requires.",
    ]);
    expect(buildPermitIntake({ ...SAMPLE_PERMIT, hoa: "no" }).reminders).toEqual([]);
    expect(buildPermitIntake(emptyPermitIntake()).ready).toBe(false);
  });
});
