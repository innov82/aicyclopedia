// TaxGPT preview: a document organizer. A fixed list maps common situations to the
// paperwork people in the US usually gather for them. It is not advice and not a complete
// list of what any one person needs: a preparer or the IRS instructions decide that.
import { tidy } from "./text";

export type DocStatus = "have" | "need" | "skip";

export interface TaxSituation {
  id: string;
  label: string;
  documents: { id: string; label: string }[];
}

export const ALWAYS_DOCUMENTS: readonly { id: string; label: string }[] = [
  { id: "prior-return", label: "Last year's tax return" },
  { id: "ids", label: "Social Security or taxpayer ID numbers for everyone on the return" },
];

export const TAX_SITUATIONS: readonly TaxSituation[] = [
  { id: "employed", label: "I had a job with an employer", documents: [{ id: "w2", label: "Form W-2 from each employer" }] },
  {
    id: "self-employed",
    label: "I freelanced or ran a business",
    documents: [
      { id: "1099-nec", label: "Any Form 1099-NEC or 1099-K you received" },
      { id: "income-records", label: "Your own records of income" },
      { id: "expense-records", label: "Receipts and records of business expenses" },
    ],
  },
  {
    id: "investments",
    label: "I earned interest or had investments",
    documents: [
      { id: "1099-int-div", label: "Form 1099-INT and 1099-DIV from banks and brokers" },
      { id: "1099-b", label: "Form 1099-B for anything you sold" },
    ],
  },
  {
    id: "retirement",
    label: "I received retirement or Social Security income",
    documents: [
      { id: "1099-r", label: "Form 1099-R for pension or retirement account payments" },
      { id: "ssa-1099", label: "Form SSA-1099 for Social Security benefits" },
    ],
  },
  { id: "unemployment", label: "I received unemployment benefits", documents: [{ id: "1099-g", label: "Form 1099-G" }] },
  {
    id: "homeowner",
    label: "I own my home",
    documents: [
      { id: "1098", label: "Form 1098 mortgage interest statement" },
      { id: "property-tax", label: "Property tax bills or payment records" },
    ],
  },
  {
    id: "education",
    label: "I paid tuition or student loan interest",
    documents: [
      { id: "1098-t", label: "Form 1098-T tuition statement" },
      { id: "1098-e", label: "Form 1098-E student loan interest statement" },
    ],
  },
  { id: "marketplace", label: "I had Marketplace health insurance", documents: [{ id: "1095-a", label: "Form 1095-A" }] },
  { id: "childcare", label: "I paid for childcare or dependent care", documents: [{ id: "care-records", label: "Records of care payments and the provider's details" }] },
  { id: "giving", label: "I gave to charity", documents: [{ id: "donation-receipts", label: "Donation receipts or acknowledgment letters" }] },
];

export interface TaxOrganizerInput {
  taxYear: string;
  situations: string[];
  /** Status by document id. Anything not listed counts as still needed. */
  statuses: Record<string, DocStatus>;
  notes: string;
}

export function emptyTaxOrganizer(): TaxOrganizerInput {
  return { taxYear: "", situations: [], statuses: {}, notes: "" };
}

export interface ChecklistItem {
  id: string;
  label: string;
  /** Why it is on the list: the situation the visitor ticked, or "Everyone". */
  because: string;
  status: DocStatus;
}

export interface TaxOrganizerResult {
  items: ChecklistItem[];
  have: ChecklistItem[];
  need: ChecklistItem[];
  skipped: ChecklistItem[];
  summary: string;
}

export function buildTaxChecklist(input: TaxOrganizerInput): TaxOrganizerResult {
  const statusOf = (id: string): DocStatus => input.statuses[id] ?? "need";
  const items: ChecklistItem[] = ALWAYS_DOCUMENTS.map((d) => ({ ...d, because: "Everyone", status: statusOf(d.id) }));
  for (const situation of TAX_SITUATIONS) {
    if (!input.situations.includes(situation.id)) continue;
    for (const doc of situation.documents) {
      items.push({ ...doc, because: situation.label, status: statusOf(doc.id) });
    }
  }
  const have = items.filter((i) => i.status === "have");
  const need = items.filter((i) => i.status === "need");
  const skipped = items.filter((i) => i.status === "skip");

  const list = (rows: ChecklistItem[]) => (rows.length > 0 ? rows.map((r) => `- ${r.label}`) : ["- None"]);
  const year = tidy(input.taxYear);
  const picked = TAX_SITUATIONS.filter((s) => input.situations.includes(s.id)).map((s) => `- ${s.label}`);
  const notes = input.notes.trim();
  const summary = [
    `Tax paperwork summary${year ? ` for ${year}` : ""}`,
    "",
    "My year",
    ...(picked.length > 0 ? picked : ["- Nothing ticked yet"]),
    "",
    `In hand (${have.length})`,
    ...list(have),
    "",
    `Still to get (${need.length})`,
    ...list(need),
    ...(skipped.length > 0 ? ["", `Marked as not applicable (${skipped.length})`, ...list(skipped)] : []),
    ...(notes === "" ? [] : ["", "Notes for my preparer", notes]),
    "",
    "This is my own checklist of common documents, not a complete list. Please tell me what else you need.",
  ].join("\n");

  return { items, have, need, skipped, summary };
}
