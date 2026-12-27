# Recipe File Format

The contract for all recipe files. Every recipe is a single markdown file in the repository. This format is designed to be written and edited by hand in a plain text editor — correctness by typing, no tooling required.

## File organization

- One file per recipe, in the recipes directory.
- Filename: lowercase, hyphenated, derived from the title (e.g. `flan.md`, `abuelas-lentil-soup.md`). Accented characters are transliterated (`ñ` → `n`, `å` → `a`, `ä` → `a`, `ö` → `o`).
- Photos live in a shared `photos/` directory. The frontmatter references them by filename only.

## Structure

Each file is YAML frontmatter followed by a markdown body:

```markdown
---
frontmatter here
---

## Steps

numbered steps here

## Notes

freeform notes here
```

## Frontmatter fields

| Field | Required | Type | Meaning |
|---|---|---|---|
| `title` | yes | free text | The recipe's name, in whatever language it belongs to. |
| `portions` | yes | number | How many portions the recipe yields as written. Drives scaling. |
| `time` | yes | free text | Total time, human-readable: `45 min`, `1 h`, `1 h 20 min`. Display-only, never parsed. |
| `photo` | no | filename | Photo in `photos/` — how the dish actually turned out. Omit if none exists yet. |
| `ingredients` | yes | list | Structured ingredient entries — see below. |

## Ingredient entries

The `ingredients` field is a flat YAML list. Each entry is one of two kinds:

### Regular ingredient

```yaml
- amount: 250
  unit: g
  item: lentils
```

- `amount` — a whole number (`5`), decimal (`0.5`), or fraction (`1/2`). **Optional** — omit for unmeasured ingredients. **Decimals always use a point, never a comma** — even in Swedish recipes where `1,2 kg` is the natural written form, the file must say `1.2`. The parser does not understand comma decimals.
- `unit` — lowercase free text (`g`, `dl`, `tsp`, `tbsp`, `cup`, `can`). **Optional** — omitting it means the amount is a count (`amount: 1, item: onion` = "1 onion"). Never validated, never converted: units stay in the recipe's original system.
- `item` — required. The ingredient itself, including any qualifiers: `onion`, `salt to taste`, `condensed milk`.

An entry with only `item` is valid and means an unmeasured ingredient:

```yaml
- item: salt to taste
```

### Alternatives and substitutions

When an ingredient differs from the source recipe, or a substitution is acceptable, write the alternative inline in the `item` text, in parentheses:

```yaml
- amount: 2
  unit: krm
  item: vitlökspulver (alternativt 4 klyftor färsk vitlök, skalade och rivna)
```

The canonical form (what we actually use) goes first; the alternative in parentheses after. This is prose, not structure — scaling only applies to the canonical amount, and the parenthetical passes through untouched. Write alternatives in whatever language and phrasing reads naturally; there is no fixed format beyond the parentheses.

### Section entry

For multi-part recipes (dough and filling, cake and glaze), a section entry acts as a header: everything after it belongs to that section until the next section entry or the end of the list.

```yaml
- section: Dough
```

The list stays flat — no nesting. Simple recipes have no section entries at all. If a section entry appears, everything before the first section entry is invalid (every ingredient must belong to a section once sections exist).

## Body sections

### `## Steps`

An ordered markdown list. Prose formatting is welcome — bold, sub-lists, line breaks. Write it for the person cooking, not for a machine.

### `## Notes`

Freeform, optional. The living-document part of the recipe: what we changed, what to try next time. Not timestamped, not structured — append as you go.

**Source attribution:** when a recipe originates elsewhere — a website, a cookbook, a person — record it in Notes: `Källa: koket.se (Jennie Walldén)` or equivalent. Keep it as long as the recipe is recognizably derived from that source, even through modifications; remove it if the recipe is ever reinvented beyond recognition.

## Scaling rules (for future implementation)

- Numeric `amount` values scale; fractions included.
- Entries without `amount` pass through unchanged ("salt to taste" stays "salt to taste" at any scale).
- `section` entries pass through unchanged.
- The stored file never changes when scaling — scaling is display-time only.

## Validation rules (what tools should enforce)

- `title`, `portions`, `time`, `ingredients` must be present; `photo` and `## Notes` are optional.
- Every ingredient entry must have `item`; `amount` without `item` is invalid.
- Fractions are written as `n/d` with no spaces.
- A file with section entries must have all its ingredients inside sections.

Invalid input should render with a visible warning rather than failing the build silently — a malformed family recipe is still a family recipe.

## Example — real recipe, multi-part

`flan.md`:

```markdown
---
title: Flan
portions: 8
time: 1 h + 2 h chilling
ingredients:
  - section: Flan batter
  - amount: 1
    unit: can
    item: condensed milk
  - amount: 1
    unit: can
    item: evaporated milk
  - amount: 1
    unit: tsp
    item: vanilla extract
  - amount: 5
    item: eggs
  - section: Caramel
  - amount: 10
    unit: tbsp
    item: sugar
  - amount: 4
    unit: tbsp
    item: water
---

## Steps

1. Whisk the condensed milk, evaporated milk, vanilla extract, and eggs together with an electric mixer until properly mixed.
2. For the caramel: add the sugar and water to a pan over high heat. Move the pan constantly in circular motions so the caramel cooks evenly.
3. Keep heating until the caramel is golden brown and completely liquid.
4. Pour the caramel into the flan mold, coating the walls. Let it cool until it crystallizes slightly.
5. Pour the milk mixture into the mold and seal it.
6. Place in the pressure cooker on high heat. Once the cooker reaches pressure, lower to medium heat (4 on an electric stove) and cook for 45 minutes.
7. Let the flan cool down for 1–2 hours, then refrigerate. Serve cold.

## Notes

Best made the day before, or in the morning if serving for dinner.
```


