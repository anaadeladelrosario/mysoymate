/**
 * Build script: recipes/*.md + photos/ -> dist/ static site.
 * Usage:
 *   bun run src/build.ts          build once
 *   bun run src/build.ts --watch  build, serve dist/ locally, rebuild on changes
 */
import {
  readdirSync,
  mkdirSync,
  writeFileSync,
  cpSync,
  existsSync,
  rmSync,
  watch,
} from "node:fs";
import { join, extname } from "node:path";
import { parseRecipeFile } from "./parse.ts";
import { renderRecipePage, renderIndexPage } from "./render.ts";
import type { Recipe } from "./recipe.ts";
import { execSync } from "node:child_process";
import sharp from "sharp";

const ROOT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const RECIPES_DIR = join(ROOT, "recipes");
const PHOTOS_DIR = join(ROOT, "photos");
const DIST = join(ROOT, "dist");

/** Width of generated thumbnails in pixels. */
const THUMB_WIDTH = 600;

/** Date a recipe file was first committed to git; undefined if never committed. */
function gitAddedDate(filePath: string): string | undefined {
  try {
    const out = execSync(`git log --diff-filter=A --follow --format=%cI -- "${filePath}"`, {
      encoding: "utf-8",
      cwd: ROOT,
      stdio: ["pipe", "pipe", "pipe"],
    }).trim();
    const lastLine = out.split("\n").filter(Boolean).pop();
    return lastLine || undefined;
  } catch {
    return undefined;
  }
}

/** Generate a resized thumbnail into dist/thumbs/ for a photo in photos/. */
async function makeThumb(photo: string): Promise<void> {
  const src = join(PHOTOS_DIR, photo);
  if (!existsSync(src)) return;
  mkdirSync(join(DIST, "thumbs"), { recursive: true });
  await sharp(src)
    .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toFile(join(DIST, "thumbs", photo));
}

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

export async function build(): Promise<boolean> {
  if (!existsSync(RECIPES_DIR)) {
    console.error("No recipes/ directory found — nothing to build.");
    return false;
  }

  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(join(DIST, "recipes"), { recursive: true });

  const files = readdirSync(RECIPES_DIR).filter((f) => f.endsWith(".md"));
  if (files.length === 0) {
    console.warn("recipes/ is empty — building an empty site.");
  }

  let warningCount = 0;
  let failed = false;
  const recipes: Recipe[] = [];
  for (const file of files) {
    const slug = file.replace(/\.md$/, "");
    try {
      const filePath = join(RECIPES_DIR, file);
      const recipe = parseRecipeFile(filePath, slug, gitAddedDate(filePath));
      const html = renderRecipePage(recipe);
      writeFileSync(join(DIST, "recipes", `${slug}.html`), html);
      recipes.push(recipe);
      if (recipe.warnings.length > 0) {
        warningCount += recipe.warnings.length;
        console.warn(`⚠ ${slug}: ${recipe.warnings.length} warning(s):`);
        for (const w of recipe.warnings) console.warn(`    - ${w}`);
      } else {
        console.log(`✓ ${slug}`);
      }
    } catch (e) {
      console.error(`✗ ${slug}: ${(e as Error).message}`);
      failed = true;
    }
  }

  writeFileSync(join(DIST, "index.html"), renderIndexPage(recipes));

  if (existsSync(PHOTOS_DIR)) {
    cpSync(PHOTOS_DIR, join(DIST, "photos"), { recursive: true });
    for (const r of recipes) {
      if (r.photo) await makeThumb(r.photo);
    }
  }

  console.log(
    `Built ${files.length} recipe(s) -> dist/${warningCount > 0 ? ` with ${warningCount} warning(s)` : ""}`
  );
  return !failed;
}

function serve(port: number) {
  Bun.serve({
    port,
    async fetch(req) {
      let path = new URL(req.url).pathname;
      if (path.endsWith("/")) path += "index.html";
      const file = Bun.file(join(DIST, path));
      if (await file.exists()) {
        return new Response(file, {
          headers: { "Content-Type": MIME[extname(path)] ?? "application/octet-stream" },
        });
      }
      return new Response("Not found", { status: 404 });
    },
  });
  console.log(`Serving http://localhost:${port}`);
}

function watchAndRebuild() {
  let timer: Timer | null = null;
  const rebuild = () => {
    if (timer) clearTimeout(timer);
    // debounce: editors often write files in quick succession
    timer = setTimeout(() => {
      console.log("\n— change detected, rebuilding —");
      build();
    }, 150);
  };
  watch(RECIPES_DIR, { recursive: true }, rebuild);
  if (existsSync(PHOTOS_DIR)) watch(PHOTOS_DIR, { recursive: true }, rebuild);
  console.log("Watching recipes/ and photos/ for changes…");
}

const watchMode = process.argv.includes("--watch");
const ok = await build();
if (!watchMode) {
  process.exit(ok ? 0 : 1);
}
serve(8000);
watchAndRebuild();
