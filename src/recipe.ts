/**
 * Recipe format types — mirrors docs/recipe-format.md.
 * That document is the contract; this file is its type-level reflection.
 */

export interface Ingredient {
  amount?: number; // parsed from int, decimal, or fraction string
  amountRaw?: string; // original text as written ("1/2", "250")
  unit?: string;
  item: string;
}

/** A section header in the flat ingredient list. */
export interface IngredientSection {
  section: string;
}

export type IngredientEntry = Ingredient | IngredientSection;

export function isSection(e: IngredientEntry): e is IngredientSection {
  return "section" in e;
}

export interface Recipe {
  title: string;
  portions: number;
  time: string;
  photo?: string;
  ingredients: IngredientEntry[];
  /** Rendered HTML of the ## Steps markdown body section. */
  stepsHtml: string;
  /** Rendered HTML of the ## Notes section, or null if absent/empty. */
  notesHtml: string | null;
  /** Filename without extension, e.g. "flan" — used for URLs. */
  slug: string;
  /** ISO date the recipe was first committed (or now, if uncommitted). */
  addedDate: string;
  /** Validation warnings — a malformed family recipe still renders. */
  warnings: string[];
}

/** Parse an amount value: accepts number, "1/2", "1 1/2", "0.5". */
export function parseAmount(raw: unknown): { value: number | undefined; text: string | undefined } {
  if (raw === undefined || raw === null) return { value: undefined, text: undefined };
  if (typeof raw === "number") return { value: raw, text: formatNumber(raw) };
  if (typeof raw !== "string") return { value: undefined, text: String(raw) };

  const s = raw.trim();
  // mixed fraction: "1 1/2"
  const mixed = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) {
    const v = parseInt(mixed[1]) + parseInt(mixed[2]) / parseInt(mixed[3]);
    return { value: v, text: s };
  }
  // simple fraction: "1/2"
  const frac = s.match(/^(\d+)\/(\d+)$/);
  if (frac) {
    return { value: parseInt(frac[1]) / parseInt(frac[2]), text: s };
  }
  const num = parseFloat(s);
  if (!isNaN(num)) return { value: num, text: s };
  return { value: undefined, text: s };
}

/** Nicely format a numeric amount for display (drop trailing zeros). */
export function formatNumber(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
}
