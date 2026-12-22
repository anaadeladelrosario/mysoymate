# Site Color Palette — Sakura

Derived from the sakura terminal theme (`C:\src\pi\agent\themes\sakura.json`), converted to hex for browser use. These are the canonical colors for the website — the dark and light modes both draw from this single palette.

## Core palette

| Name | Hex | Role in dark mode | Role in light mode |
|---|---|---|---|
| — | `#2c2024` | page background | — |
| — | `#372a2e` | card background (ingredients) | — |
| — | `#502b34` | notes background | — |
| text | `#e6dbdf` | body text | — |
| pink | `#eda1ad` | headings, step markers, section labels | accent basis (deepened — see below) |
| rose | `#e79dc2` | section headings | — |
| peach | `#f1ce9d` | amounts in metadata (portions/time) | — |
| matcha | `#9fdbc2` | — | — |
| cream | `#e6e6b8` *(approx)* | — | — |
| lilac | `#c9aee0` *(approx)* | — | — |
| red | `#e08a7a` *(approx)* | error states (future) | error states (future) |

## Light mode adaptations

Light mode uses deepened versions of the pink/rose accents for contrast on the light background (`#fbf6f7`):

| Hex | Role |
|---|---|
| `#fbf6f7` | page background (barely-pink white) |
| `#362b30` | body text (dark plum) |
| `#c04a68` | primary accent — metadata, labels |
| `#b54d86` | section headings |
| `#ad3f5c` | ingredient section labels |
| `#c95f7a` | step markers |
| `#f5e6ea` | notes background |
| `#eedfe3` | borders |

## Reserved for accents — matcha and greens

Matcha (`#9fdbc2`) was tested for ingredient amounts and rejected — poor contrast feel against the dark plum at small sizes. It remains reserved for future accent use where it can appear larger or softer: success states, badges, the magic ball, or decorative touches. If a second green is ever needed, a deeper matcha variant (roughly `#5da88a` territory) would be the natural companion for light-mode use.

Cream and lilac are unused so far — reserved.

## Usage rules

- Amounts in ingredient lists: peach in dark mode, primary accent in light mode. (Matcha explicitly rejected for this role.)
- Accent colors are used sparingly: metadata, markers, headings. Body text is never colored.
- Both modes must be maintained together — any new component is designed once, colored twice.
