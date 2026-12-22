# Family Recipe Book — Todo List

Ordered work list. Items are worked roughly in order, but later items may be pulled forward when they become relevant.

## 1. Define the recipe markdown template ← current focus
Frontmatter spec: title, portions, cook_time, photo, ingredients as amount/unit/item (amount optional — "salt to taste" is valid; fractional amounts like 1/2 supported), notes field for "what we changed / what to try next time". Steps as markdown body. Deliverable: spec document with one complete example recipe — the contract for everything downstream.

## 2. Design the recipe page rendering
Two-column layout on wide screens (left: title, steps, photo below steps; right: portions, cook time, ingredient list). Single-column stacking on mobile with portions/time/ingredients before steps. Typography, spacing, photo framing, notes display. **Direction chosen: sakura palette, dark + light modes — see `docs/palette.md` and `moodboard/`.** Remaining: finalize details against the chosen design.

## 3. Choose and set up the static site generator
Options to be presented when reached: Eleventy, Astro, Hugo, or a tiny custom build script (genuinely viable — few page types exist: home, recipe, all-recipes). Once the real recipe page renders correctly, delete the `moodboard/` folder — its purpose ends there.

## 4. Decide hosting and access
Where the repo lives, how the static site gets published (e.g. GitHub Pages + Actions), how the site is reached from devices. Mostly mechanical.

## 5. Research recipe search and browsing UX
How full-text search behaves with real recipe collections; ranking; filtering vs searching; whether/when tags earn their keep; cross-language ingredient matching in a trilingual (English/Spanish/Swedish) book; ordering of the all-recipes list (alphabetical not yet settled). Output: a decision on what home page search and the all-recipes view actually do.

## 6. Home page
Implement whatever research in item 5 concludes: search field (full-text across titles, ingredients, notes — both "garlic" and "flan" style queries work inherently), recent-recipes thumbnail row with responsive count, all-recipes view.

## 7. Magic ball
Random recipe picker: press the ball, recipe is proposed, "no" (left) spins again, "yes" (right) opens it.

## 8. Portion scaling
Interactive scaling on the recipe page using structured ingredient amounts. Non-numeric ingredient lines pass through unchanged.

## 9. Investigate phone editing feasibility
Whether browser-based editing that commits markdown via the git host's API is viable in practice, what it would look like, and what alternatives exist. Investigation first — decision about whether to build it comes after.

## 10. Privacy layer
Decide and implement whatever protection the published site gets.

## 11. Dark/light mode toggle
User-facing toggle between the sakura dark and light themes. Persist the choice per device (browser storage); respect the device's system preference as the default until the user chooses. Applies site-wide, both modes drawn from `docs/palette.md`.

## 12. PWA polish
Installable on both phones, icons, offline behavior where sensible.
