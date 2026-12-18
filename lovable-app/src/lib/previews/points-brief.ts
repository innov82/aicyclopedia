// PointsGPT preview: turns the visitor's own balances and trip into a planning brief and a
// search checklist. It contains no program rules, transfer ratios, valuations or availability:
// those change and must be checked on each program's own site.
import { orBlank, tidy } from "./text";

export type Flexibility = "fixed" | "few-days" | "flexible";

export const FLEXIBILITY_OPTIONS: readonly { id: Flexibility; label: string; sentence: string }[] = [
  { id: "fixed", label: "Fixed dates", sentence: "Dates are fixed." },
  { id: "few-days", label: "A few days either way", sentence: "Can move a few days either way." },
  { id: "flexible", label: "Flexible", sentence: "Dates are flexible." },
];

export interface BalanceInput {
  program: string;
  amount: string;
}

export interface PointsBriefInput {
  balances: BalanceInput[];
  from: string;
  to: string;
  when: string;
  flexibility: Flexibility;
  travelers: string;
  cabin: string;
  priorities: string;
}

export function emptyPointsBrief(): PointsBriefInput {
  return {
    balances: [
      { program: "", amount: "" },
      { program: "", amount: "" },
    ],
    from: "",
    to: "",
    when: "",
    flexibility: "few-days",
    travelers: "",
    cabin: "",
    priorities: "",
  };
}

export interface ParsedBalance {
  program: string;
  amount: number | null;
}

export interface PointsBriefResult {
  /** False until there is a destination and at least one named balance. */
  ready: boolean;
  /** Named balances, largest first; balances without a number go last. */
  balances: ParsedBalance[];
  checklist: string[];
  brief: string;
}

function parsePoints(text: string): number | null {
  const cleaned = text.replace(/[,\s]/g, "").toLowerCase();
  const match = /^(\d+(?:\.\d+)?)(k|m)?$/.exec(cleaned);
  if (!match) return null;
  const base = Number(match[1]);
  const scale = match[2] === "k" ? 1_000 : match[2] === "m" ? 1_000_000 : 1;
  return Math.round(base * scale);
}

const group = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export function buildPointsBrief(input: PointsBriefInput): PointsBriefResult {
  const balances: ParsedBalance[] = input.balances
    .map((b) => ({ program: tidy(b.program), amount: parsePoints(b.amount) }))
    .filter((b) => b.program !== "")
    .sort((x, y) => (y.amount ?? -1) - (x.amount ?? -1));

  const to = tidy(input.to);
  const flexibility = FLEXIBILITY_OPTIONS.find((f) => f.id === input.flexibility) ?? FLEXIBILITY_OPTIONS[1];
  const travelers = tidy(input.travelers);
  const cabin = tidy(input.cabin);
  const route = `${orBlank(input.from, "where you're leaving from")} to ${orBlank(input.to, "destination")}`;

  const checklist: string[] = [];
  for (const b of balances) {
    checklist.push(
      `${b.program}: on the program's own site, search award space for ${route}${tidy(input.when) ? ` around ${tidy(input.when)}` : ""}${travelers ? ` for ${travelers}` : ""}. Note the points price and the taxes and fees.`,
    );
  }
  if (balances.length > 1) {
    checklist.push(
      "Before moving points between programs, confirm on both sites whether the transfer is allowed, the current ratio, how long it takes and whether it can be undone.",
    );
  }
  checklist.push(
    "Price the same trip in cash for the same dates, so you can compare it with the points options.",
  );
  if (input.flexibility !== "fixed") {
    checklist.push("Repeat the search a few days before and after your preferred dates and note what changes.");
  }
  checklist.push("Write down each option you find: program, dates, points, fees and any stops.");

  const priorities = input.priorities.trim();
  const brief = [
    `Trip brief: ${route}`,
    "",
    "The trip",
    `- When: ${orBlank(input.when, "dates or month")}. ${flexibility?.sentence ?? ""}`,
    `- Travelers: ${travelers || "[number of travelers]"}`,
    `- Cabin or room preference: ${cabin || "No preference given"}`,
    ...(priorities === "" ? [] : [`- What matters most: ${priorities}`]),
    "",
    "Balances I hold",
    ...(balances.length > 0
      ? balances.map((b) => `- ${b.program}: ${b.amount === null ? "[balance]" : group(b.amount)}`)
      : ["- [add a balance]"]),
    "",
    "Search checklist",
    ...checklist.map((step, i) => `${i + 1}. ${step}`),
    "",
    "Award space and program rules change. Confirm everything on each program's site before transferring points or booking.",
  ].join("\n");

  return { ready: to !== "" && balances.length > 0, balances, checklist, brief };
}

/** A fictional trip for trying the preview. Program names are made up. */
export const SAMPLE_TRIP: PointsBriefInput = {
  balances: [
    { program: "Example Card Rewards (fictional)", amount: "180,000" },
    { program: "Sample Air Miles (fictional)", amount: "62k" },
  ],
  from: "Dallas",
  to: "Lisbon",
  when: "mid-May",
  flexibility: "few-days",
  travelers: "2 adults",
  cabin: "Economy is fine; premium if the points stretch",
  priorities: "Fewest stops, then lowest fees",
};
