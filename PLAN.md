# Family Recipe Book — Design Plan

## What it is

A family recipe website for two people. A static site built from markdown recipe files stored in a git repository. Editing happens on the laptop with git; the site rebuilds automatically on push.

## Architecture

- **Content:** one markdown file per recipe, plus a photos folder, all in a git repository. The repo is the single source of truth.
- **Editing (initial):** laptop only. Edit markdown in a text editor, commit, push. The static site regenerates and republishes automatically (e.g. via GitHub Actions).
- **Viewing:** the published static site, reachable from any device — laptops, iPhone, Android. Installable as a PWA later.
- **Hosting:** static hosting tied to the repo platform. Exact choice is a todo item but expected to be mechanical (e.g. GitHub Pages).
- **No server-side anything:** no compute, no database, no accounts system. Anything interactive (search, scaling, magic ball) happens client-side in the browser.

## The recipe format

Semi-structured markdown: YAML frontmatter carrying structured fields, steps as the markdown body. Written in whatever language the recipe came in — no unification, no translation.

- **Title**
- **Ingredients:** structured entries with `amount`, `unit`, `item`. Amount is optional (e.g. "salt to taste"). Fractional amounts like 1/2 supported. Units stay in the original system (dl, grams, cups, ounces) — no conversion, ever.
- **Steps:** ordered list in the markdown body.
- **Portions**, **cook time** (total).
- **Photo:** "how it actually turned out" — replaced when a better result happens.
- **Notes:** "what we changed / what to try next time" — the living-document part of the recipe.

Exact field names and format are being specified in todo item 1.

## The recipe page

Two-column layout on wide screens:

- **Left column:** title, steps, photo below the steps.
- **Right column:** portions, cook time, then the ingredient list.

On phones: single column, portions/time/ingredients before the steps — the order needed while cooking.

## The home page (target design — pending research)

- **Search field** on top: full-text across titles, ingredients, and notes. Both name queries ("flan") and ingredient queries ("garlic") work inherently — no special machinery needed.
- **Thumbnail row:** most recently added recipes, responsive count.
- **All-recipes view:** complete list; ordering and structure pending the search/browse UX research (todo item 5).
- **Magic ball:** random recipe picker with yes/no interaction (deferred feature).

## Deferred features (not cancelled)

In rough priority order — see `TODO.md` for the full list:

1. Portion scaling (structured ingredient amounts were chosen specifically to enable this)
2. Magic ball random picker
3. Phone editing — feasibility investigation first, decision after
4. Privacy layer for the published site
5. PWA polish

## Explicitly excluded

Server-side infrastructure of any kind (no Workers, no SQLite, no object storage, no CMS), per-user accounts, native mobile apps, unit conversion, nutrition facts, ratings, comments. Revisiting any of these requires a conscious decision — nothing in the static design secretly depends on them.

## Open questions / unknowns

1. **Privacy model — unresolved tension.** A pure static site cannot enforce access control. Options: accept public-but-unlisted, browser-side decryption of encrypted content (works with search at this scale, adds build complexity and a tooling burden on laptop editing), a free identity gate in front of the static host, or cheap paid hosting with auth. Decision deferred — but note the site is publicly readable until this is resolved.
2. **Search/browse UX details** — ranking, filtering vs searching, tags or not, cross-language ingredient matching, all-recipes list ordering. Subject of todo item 5's research.
3. **Static site generator choice** — Eleventy/Astro/Hugo/custom script. To be presented as options.
4. **Phone editing viability** — investigation pending.
5. **Exact hosting platform and publish pipeline** — expected mechanical, not yet chosen.
6. **Visual style** — fonts, colors, mood: untouched; needs one dedicated pass.
7. **Photo handling details** — compression pipeline, behavior when a recipe has no photo yet.
8. **Scaling interaction details** — which scaling steps are offered.
