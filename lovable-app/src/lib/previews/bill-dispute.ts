// Bill Dispute Helper preview: fills a fixed letter and call-notes template from what the
// visitor types. Templates only: no AI, no legal claims, no promise about the outcome.
import { formatAmount, orBlank, parseAmount, tidy } from "./text";

export type DisputeReason =
  | "duplicate"
  | "not-received"
  | "wrong-amount"
  | "already-paid"
  | "not-recognized"
  | "other";

export type DisputeRequest = "remove" | "correct" | "itemize";

export interface BillChargeInput {
  description: string;
  amount: string;
  disputed: boolean;
}

export interface BillDisputeInput {
  yourName: string;
  company: string;
  accountNumber: string;
  statementDate: string;
  charges: BillChargeInput[];
  reason: DisputeReason;
  details: string;
  request: DisputeRequest;
}

export const DISPUTE_REASONS: readonly { id: DisputeReason; label: string; sentence: string }[] = [
  { id: "duplicate", label: "Charged twice for the same thing", sentence: "The charge appears more than once for the same item or service." },
  { id: "not-received", label: "Billed for something I didn't receive", sentence: "I did not receive the item or service that was billed." },
  { id: "wrong-amount", label: "The amount is different from what I was told", sentence: "The amount billed does not match the amount I was quoted or agreed to." },
  { id: "already-paid", label: "I already paid this", sentence: "I have already paid this amount." },
  { id: "not-recognized", label: "I don't recognize this charge", sentence: "I do not recognize this charge and have not been given an explanation for it." },
  { id: "other", label: "Something else", sentence: "I believe this charge is incorrect for the reason described below." },
];

export const DISPUTE_REQUESTS: readonly { id: DisputeRequest; label: string; sentence: string }[] = [
  { id: "remove", label: "Remove the disputed charge(s)", sentence: "remove the disputed charge(s) from my account and send me a corrected statement" },
  { id: "correct", label: "Correct the amount", sentence: "correct the amount billed and send me a corrected statement" },
  { id: "itemize", label: "Send an itemized explanation", sentence: "send me an itemized explanation of the disputed charge(s), including the date and description of each" },
];

export function emptyBillDispute(): BillDisputeInput {
  return {
    yourName: "",
    company: "",
    accountNumber: "",
    statementDate: "",
    charges: [{ description: "", amount: "", disputed: true }],
    reason: "duplicate",
    details: "",
    request: "remove",
  };
}

export interface DisputedCharge {
  description: string;
  amount: number | null;
}

export interface BillDisputeResult {
  /** False until at least one disputed charge has a description. */
  ready: boolean;
  disputed: DisputedCharge[];
  /** Sum of the disputed charges that have an amount. */
  disputedTotal: number;
  /** Sum of every charge entered that has an amount. */
  billTotal: number;
  /** Fields left empty; the letter shows a bracketed placeholder for each. */
  missing: string[];
  letter: string;
  callNotes: string;
}

/**
 * Build the letter and call notes. `today` is passed in (already formatted) so the
 * output is the same on every run for the same input.
 */
export function buildBillDispute(input: BillDisputeInput, today: string): BillDisputeResult {
  const entered = input.charges
    .map((c) => ({ description: tidy(c.description), amount: parseAmount(c.amount), disputed: c.disputed }))
    .filter((c) => c.description !== "");
  const disputed: DisputedCharge[] = entered
    .filter((c) => c.disputed)
    .map(({ description, amount }) => ({ description, amount }));
  const disputedTotal = disputed.reduce((sum, c) => sum + (c.amount ?? 0), 0);
  const billTotal = entered.reduce((sum, c) => sum + (c.amount ?? 0), 0);

  const missing: string[] = [];
  if (tidy(input.yourName) === "") missing.push("your name");
  if (tidy(input.company) === "") missing.push("the company's name");
  if (tidy(input.accountNumber) === "") missing.push("an account or reference number");
  if (tidy(input.statementDate) === "") missing.push("the statement date");
  if (disputed.some((c) => c.amount === null)) missing.push("an amount for each disputed charge");

  const reason = DISPUTE_REASONS.find((r) => r.id === input.reason) ?? DISPUTE_REASONS[0];
  const request = DISPUTE_REQUESTS.find((r) => r.id === input.request) ?? DISPUTE_REQUESTS[0];
  const name = orBlank(input.yourName, "your name");
  const company = orBlank(input.company, "company name");
  const account = orBlank(input.accountNumber, "account or reference number");
  const statement = orBlank(input.statementDate, "statement date");
  const details = input.details.trim();
  const chargeLines =
    disputed.length > 0
      ? disputed.map((c) => `- ${c.description}: ${c.amount === null ? "[amount]" : formatAmount(c.amount)}`)
      : ["- [describe the charge]: [amount]"];
  const allPriced = disputed.length > 0 && disputed.every((c) => c.amount !== null);
  const totalText = allPriced ? formatAmount(disputedTotal) : "[amount]";
  const totalLine = `Total in dispute: ${totalText}`;

  const letter = [
    orBlank(today, "date"),
    "",
    `To: ${company}, Billing Department`,
    `Re: Disputed charge(s) on account ${account}, statement dated ${statement}`,
    "",
    "To whom it may concern,",
    "",
    "I am writing to dispute the following charge(s) on the statement referenced above:",
    "",
    ...chargeLines,
    totalLine,
    "",
    `Reason for the dispute: ${reason?.sentence ?? ""}`,
    ...(details === "" ? [] : ["", details]),
    "",
    `I am asking that you ${request?.sentence ?? ""}.`,
    "",
    "Please reply in writing with what you find and any change made to my account. While you review this, I ask that the disputed amount not be treated as overdue.",
    "",
    "I have kept copies of the statement and my records, and can send them on request.",
    "",
    "Sincerely,",
    name,
  ].join("\n");

  const callNotes = [
    `Call notes: ${company}`,
    `Account or reference: ${account}`,
    `Statement date: ${statement}`,
    `Amount in dispute: ${totalText}`,
    "",
    "What to say first",
    `"I'm calling about a charge on my statement dated ${statement} that I'd like to dispute. ${reason?.sentence ?? ""} I'd like you to ${request?.sentence ?? ""}."`,
    "",
    "Charges I'm disputing",
    ...chargeLines,
    "",
    "Fill in during the call",
    "Date and time of call: ",
    "Name or ID of the person I spoke to: ",
    "Reference or case number: ",
    "What they said: ",
    "What they agreed to do: ",
    "By what date: ",
    "Will they confirm in writing? ",
    "My follow-up date: ",
  ].join("\n");

  return { ready: disputed.length > 0, disputed, disputedTotal, billTotal, missing, letter, callNotes };
}

/** A fictional bill for trying the preview. */
export const SAMPLE_BILL: BillDisputeInput = {
  yourName: "Jordan Example",
  company: "Sample Regional Hospital (fictional)",
  accountNumber: "000-EXAMPLE-42",
  statementDate: "March 3",
  charges: [
    { description: "Office visit", amount: "310.00", disputed: false },
    { description: "Blood panel, Feb 12", amount: "185.00", disputed: false },
    { description: "Blood panel, Feb 12 (second entry)", amount: "185.00", disputed: true },
  ],
  reason: "duplicate",
  details: "I had one blood test on February 12. The statement lists the same test twice on that date.",
  request: "remove",
};
