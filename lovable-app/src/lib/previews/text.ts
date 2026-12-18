// Small text helpers shared by the in-development previews. Pure functions, no browser APIs.

/** Read an amount typed by a person ("$1,240.50", "1240"). Returns null when it isn't a number. */
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/[$,\s]/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

/** Amounts are shown without a currency symbol: the previews don't know the visitor's currency. */
export function formatAmount(value: number): string {
  const fixed = Math.abs(value).toFixed(2);
  const [whole = "0", cents = "00"] = fixed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${value < 0 ? "-" : ""}${grouped}.${cents}`;
}

/** Trim and collapse whitespace on a single-line field. */
export function tidy(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** The typed value, or a bracketed placeholder the visitor can spot and fill in. */
export function orBlank(text: string, placeholder: string): string {
  const value = tidy(text);
  return value === "" ? `[${placeholder}]` : value;
}
