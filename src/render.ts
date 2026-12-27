/**
 * HTML rendering for the recipe page.
 * Ported from the moodboard variants — sakura palette, dark + light modes.
 * Dark/light toggle behavior is todo item 11; for now both themes are
 * present and the page respects the device's system preference.
 */
import { isSection, type Recipe } from "./recipe.ts";

function escapeHtml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const CLOCK_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" style="vertical-align:-2px;margin-right:5px" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`;

function renderIngredients(recipe: Recipe): string {
  const rows: string[] = [];
  for (const entry of recipe.ingredients) {
    if (isSection(entry)) {
      rows.push(`<li class="section-label">${escapeHtml(entry.section)}</li>`);
    } else {
      const amt = entry.amountRaw
        ? `<span class="amt">${escapeHtml(entry.amountRaw)}${entry.unit ? " " + escapeHtml(entry.unit) : ""}</span>`
        : "";
      rows.push(`<li>${amt}<span>${escapeHtml(entry.item)}</span></li>`);
    }
  }
  return `<ul>${rows.join("\n")}</ul>`;
}

export function renderRecipePage(recipe: Recipe): string {
  const warningsHtml =
    recipe.warnings.length > 0
      ? `<div class="warnings"><strong>Format warnings:</strong><ul>${recipe.warnings
          .map((w) => `<li>${escapeHtml(w)}</li>`)
          .join("")}</ul></div>`
      : "";

  const notesHtml = recipe.notesHtml
    ? `<div class="notes"><h2>Notes</h2>${recipe.notesHtml}</div>`
    : "";

  const photoHtml = recipe.photo
    ? `<div class="photo"><img src="../photos/${escapeHtml(recipe.photo)}" alt="${escapeHtml(recipe.title)}"></div>`
    : `<div class="photo-placeholder">photo — how it turned out</div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(recipe.title)}</title>
<style>
${CSS}
</style>
</head>
<body>
<a class="back-link" href="../index.html" aria-label="Back to all recipes">←</a>
<h1 class="title-mobile">${escapeHtml(recipe.title)}</h1>
<div class="columns">
  <div class="main-col">
    <h1 class="title-desktop">${escapeHtml(recipe.title)}</h1>
    ${warningsHtml}
    <div class="steps">
      <h2>Steps</h2>
      ${recipe.stepsHtml}
    </div>
    ${photoHtml}
    ${notesHtml}
  </div>
  <div class="ingredients-block">
    <div class="ingredients">
      <div class="meta">
        <span>${recipe.portions} portions</span>
        <span>${CLOCK_ICON}${escapeHtml(recipe.time)}</span>
      </div>
      ${renderIngredients(recipe)}
    </div>
  </div>
</div>
</body>
</html>`;
}

/**
 * Minimal home page — list of all recipes with links.
 * Interim version: the real home page (search, thumbnails, magic ball)
 * is todo item 6, informed by the research in item 5.
 */
export function renderIndexPage(recipes: Recipe[]): string {
  const sorted = [...recipes].sort((a, b) => a.title.localeCompare(b.title));
  const items = sorted
    .map((r) => `<li data-slug="${r.slug}"><a href="recipes/${r.slug}.html">${escapeHtml(r.title)}</a></li>`)
    .join("\n");

  // Recently added, newest first — recipes without photos are excluded
  // from the thumbnail row but remain in the list below.
  const recent = [...recipes]
    .sort((a, b) => b.addedDate.localeCompare(a.addedDate))
    .filter((r) => r.photo);
  const thumbs = recent
    .map(
      (r) => `<a class="thumb" href="recipes/${r.slug}.html">
  <img src="thumbs/${escapeHtml(r.photo!)}" alt="${escapeHtml(r.title)}" loading="lazy">
  <span>${escapeHtml(r.title)}</span>
</a>`
    )
    .join("\n");
  const thumbRow =
    recent.length > 0 ? `<div class="thumb-row" id="thumb-row">${thumbs}</div>` : "";

  // Search index: plain-text matching (item 5 conclusion) across title,
  // ingredients, and notes. Diacritics are stripped so "lok" matches "lök".
  const searchIndex = sorted.map((r) => ({
    slug: r.slug,
    text: normalizeForSearch(
      [
        r.title,
        ...r.ingredients.flatMap((i) => (isSection(i) ? [] : [i.item])),
        r.notesHtml ? stripTags(r.notesHtml) : "",
      ].join(" ")
    ),
  }));

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My soy mate recipes</title>
<style>
${CSS}
.recipe-list { list-style: none; padding: 0; max-width: 480px; margin: 0 auto; }
.recipe-list li { margin: 1.4rem 0; }
.recipe-list a { color: var(--accent); text-decoration: none; font-size: 1.3rem; font-family: Georgia, "Iowan Old Style", serif; }
.recipe-list a:hover { text-decoration: underline; }
.home-title { max-width: 480px; margin: 0 auto 1.2rem; }
.heart { color: #eda1ad; }
.search-box { max-width: 480px; margin: 0 auto 1.5rem; }
.search-box input {
  width: 100%;
  padding: 0.6rem 0.9rem;
  font-size: 1rem;
  font-family: inherit;
  color: var(--text);
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  outline: none;
}
.search-box input:focus { border-color: var(--accent); }
.search-box input::placeholder { color: var(--text); opacity: 0.45; }
.no-results { max-width: 480px; margin: 0 auto; opacity: 0.6; font-style: italic; display: none; }
.thumb-row {
  max-width: 480px;
  margin: 0 auto 2rem;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 0.8rem;
}
.thumb {
  display: block;
  text-decoration: none;
  color: var(--text);
  border-radius: 8px;
  overflow: hidden;
  background: var(--card-bg);
  border: 1px solid var(--border);
}
.thumb img {
  width: 100%;
  aspect-ratio: 4/3;
  object-fit: cover;
  display: block;
}
.thumb span {
  display: block;
  padding: 0.5rem 0.6rem;
  font-size: 0.85rem;
  font-weight: 600;
  line-height: 1.3;
}
</style>
</head>
<body>
<h1 class="home-title">My soy mate recipes <span class="heart">&hearts;</span></h1>
<div class="search-box">
  <input type="search" id="search" placeholder="Search recipes…" autocomplete="off">
</div>
${thumbRow}
<ul class="recipe-list" id="recipe-list">
${items}
</ul>
<p class="no-results" id="no-results">No recipes match.</p>
<script>
const INDEX = ${JSON.stringify(searchIndex)};
function normalize(s) {
  return s.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
}
const input = document.getElementById("search");
const listItems = document.querySelectorAll("#recipe-list li");
const noResults = document.getElementById("no-results");
const thumbRow = document.getElementById("thumb-row");
input.addEventListener("input", () => {
  const q = normalize(input.value.trim());
  if (thumbRow) thumbRow.style.display = q ? "none" : "";
  let visible = 0;
  for (const li of listItems) {
    const entry = INDEX.find((e) => e.slug === li.dataset.slug);
    const show = !q || (entry && entry.text.includes(q));
    li.style.display = show ? "" : "none";
    if (show) visible++;
  }
  noResults.style.display = visible === 0 ? "block" : "none";
});
</script>
</body>
</html>`;
}

/** Lowercase + strip diacritics, matching the client-side normalize(). */
function normalizeForSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, " ");
}

/**
 * Sakura palette — see docs/palette.md.
 * Colors are CSS custom properties; light/dark selected via prefers-color-scheme
 * until the manual toggle (todo item 11) lands.
 */
const CSS = `
:root {
  --bg: #fbf6f7;
  --text: #362b30;
  --accent: #c04a68;
  --heading: #b54d86;
  --section-label: #ad3f5c;
  --marker: #c95f7a;
  --amt: #362b30;
  --card-bg: #f5e6ea;
  --border: #eedfe3;
  --notes-bg: #f5e6ea;
  --photo-bg: #f3e8ea;
  --photo-border: #d5b8c0;
  --photo-text: #a08c94;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #2c2024;
    --text: #e6dbdf;
    --accent: #f1ce9d;
    --heading: #eda1ad;
    --section-label: #eda1ad;
    --marker: #eda1ad;
    --amt: #f1ce9d;
    --card-bg: #372a2e;
    --border: #4a3b40;
    --notes-bg: #502b34;
    --photo-bg: #372a2e;
    --photo-border: #6b5a61;
    --photo-text: #99828b;
  }
}
* { box-sizing: border-box; }
body {
  font-family: -apple-system, "Segoe UI", Roboto, system-ui, sans-serif;
  margin: 0;
  padding: 2rem 1.5rem;
  color: var(--text);
  background: var(--bg);
  line-height: 1.55;
  font-size: 17px;
}
.columns {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 2.8rem;
  max-width: 940px;
  margin: 0 auto;
}
h1 {
  font-family: Georgia, "Iowan Old Style", serif;
  font-size: 2.2rem;
  font-weight: 600;
  margin: 0 0 0.5rem;
}
h1, .main-col > h1 { color: var(--text); }
html .main-col h1 { color: var(--heading); }
.meta {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  color: var(--accent);
  font-weight: 600;
  font-size: 0.95rem;
  margin-bottom: 1.1rem;
}
.steps h2, .notes h2 {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--heading);
  margin: 0 0 0.7rem;
}
.ingredients {
  background: var(--card-bg);
  border-radius: 8px;
  padding: 1.2rem 1.3rem;
}
.ingredients ul { list-style: none; margin: 0; padding: 0; }
.ingredients li {
  padding: 0.4rem 0;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 0.6rem;
}
.ingredients li:last-child { border-bottom: none; }
.amt { font-weight: 600; white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--amt); }
.section-label {
  font-weight: 700;
  margin-top: 0.9rem;
  color: var(--section-label);
  font-size: 0.9rem;
  border-bottom: none !important;
}
.section-label:first-child { margin-top: 0; }
.steps ol { padding-left: 1.4rem; margin: 0; }
.steps li { margin-bottom: 1rem; padding-left: 0.35rem; }
.steps li::marker { color: var(--marker); font-weight: 600; }
.notes {
  background: var(--notes-bg);
  border-radius: 8px;
  padding: 1rem 1.2rem;
  margin-top: 2rem;
  font-size: 0.97rem;
}
.notes h2 { margin-bottom: 0.4rem; }
.photo img {
  width: 100%;
  max-height: 480px;
  object-fit: cover;
  border-radius: 8px;
  margin-top: 2rem;
}
.photo-placeholder {
  margin-top: 2rem;
  background: var(--photo-bg);
  border-radius: 8px;
  border: 1px dashed var(--photo-border);
  color: var(--photo-text);
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 4/3;
  font-size: 0.95rem;
}
.back-link {
  display: inline-block;
  font-size: 1.6rem;
  line-height: 1;
  color: var(--accent);
  text-decoration: none;
  padding: 0.4rem 0.6rem;
  margin: -0.5rem 0 0.8rem -0.6rem;
  border-radius: 6px;
}
.back-link:hover { background: var(--card-bg); }
h1.title-mobile { display: none; margin: 0 0 0.9rem; font-size: 1.6rem; color: var(--heading); }
.warnings {
  background: #fdf0e5;
  border: 1px solid #e0b088;
  color: #7a4a1a;
  border-radius: 8px;
  padding: 0.8rem 1.2rem;
  margin-bottom: 1.5rem;
  font-size: 0.9rem;
}
.warnings ul { margin: 0.4rem 0 0; padding-left: 1.2rem; }
@media (max-width: 720px) {
  body { padding: 1.2rem 1rem; }
  .columns { display: flex; flex-direction: column; gap: 1.6rem; }
  .ingredients-block { order: -1; }
  h1.title-desktop { display: none; }
  h1.title-mobile { display: block; }
}
`;
