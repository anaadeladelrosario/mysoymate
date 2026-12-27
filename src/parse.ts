/**
 * Parse a recipe markdown file into a Recipe object.
 * Follows docs/recipe-format.md — invalid input produces warnings, never a silent failure.
 */
import { readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { marked } from "marked";
import {
  parseAmount,
  type IngredientEntry,
  type Recipe,
} from "./recipe.ts";

export function parseRecipeFile(path: string, slug: string, addedDate?: string): Recipe {
  const raw = readFileSync(path, "utf-8");
  return parseRecipe(raw, slug, addedDate);
}

export function parseRecipe(raw: string, slug: string, addedDate?: string): Recipe {
  const warnings: string[] = [];

  // Split frontmatter from body
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!fmMatch) {
    throw new Error(`${slug}: no frontmatter block found`);
  }

  let front: Record<string, unknown>;
  try {
    front = parseYaml(fmMatch[1]) ?? {};
  } catch (e) {
    throw new Error(`${slug}: frontmatter YAML is invalid — ${(e as Error).message}`);
  }
  const body = fmMatch[2];

  // Required scalar fields
  const title = str(front.title);
  if (!title) warnings.push("missing required field: title");
  const portions = num(front.portions);
  if (portions === undefined) warnings.push("missing required field: portions");
  const time = str(front.time);
  if (!time) warnings.push("missing required field: time");
  const photo = str(front.photo) || undefined;

  // Ingredients
  const ingredients = parseIngredients(front.ingredients, warnings);

  // Body sections: ## Steps and ## Notes
  const stepsMd = extractSection(body, "Steps");
  const notesMd = extractSection(body, "Notes");
  if (!stepsMd) warnings.push("missing ## Steps section in body");

  return {
    title: title ?? slug,
    portions: portions ?? 0,
    time: time ?? "",
    photo,
    ingredients,
    stepsHtml: stepsMd ? (marked.parse(stepsMd) as string) : "",
    notesHtml: notesMd ? (marked.parse(notesMd) as string) : null,
    slug,
    addedDate: addedDate ?? new Date().toISOString(),
    warnings,
  };
}

function parseIngredients(raw: unknown, warnings: string[]): IngredientEntry[] {
  if (!Array.isArray(raw)) {
    warnings.push("missing or invalid required field: ingredients");
    return [];
  }

  const entries: IngredientEntry[] = [];
  let sawSection = false;
  let ingredientsBeforeFirstSection = 0;

  for (const item of raw) {
    if (typeof item !== "object" || item === null) {
      warnings.push(`ingredient entry is not a mapping: ${JSON.stringify(item)}`);
      continue;
    }
    const obj = item as Record<string, unknown>;

    if ("section" in obj) {
      sawSection = true;
      entries.push({ section: String(obj.section) });
      continue;
    }

    if (!("item" in obj)) {
      warnings.push(`ingredient missing required 'item': ${JSON.stringify(obj)}`);
      continue;
    }
    if (!sawSection) ingredientsBeforeFirstSection++;

    const { value, text } = parseAmount(obj.amount);
    if (obj.amount !== undefined && value === undefined) {
      warnings.push(`unparseable amount '${obj.amount}' in '${obj.item}' — displayed as written`);
    }

    entries.push({
      amount: value,
      amountRaw: text,
      unit: obj.unit !== undefined ? String(obj.unit) : undefined,
      item: String(obj.item),
    });
  }

  if (sawSection && ingredientsBeforeFirstSection > 0) {
    warnings.push(
      `${ingredientsBeforeFirstSection} ingredient(s) appear before the first section — ` +
        "once sections exist, all ingredients must belong to one"
    );
  }
  return entries;
}

/** Extract the markdown text of a `## Name` section, up to the next `##` heading or end of file. */
function extractSection(body: string, name: string): string | null {
  // Section ends at the next ## heading…
  const re = new RegExp(`^## ${name}\\s*\\r?\\n([\\s\\S]*?)(?=^## )`, "im");
  const m = body.match(re);
  const text = m ? m[1].trim() : extractToEnd(body, name);
  return text && text.length > 0 ? text : null;
}

/** …or, if no further heading exists, at end of string. */
function extractToEnd(body: string, name: string): string | null {
  const re = new RegExp(`^## ${name}\\s*\\r?\\n([\\s\\S]*)$`, "im");
  const m = body.match(re);
  return m ? m[1].trim() : null;
}

function str(v: unknown): string | undefined {
  return typeof v === "string" ? v : v != null ? String(v) : undefined;
}
function num(v: unknown): number | undefined {
  return typeof v === "number" ? v : undefined;
}
