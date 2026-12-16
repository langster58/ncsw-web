# NCSW

North Coast Soundworks designs, installs and tunes car audio systems engineered for one car at a time. The site is built in the Swiss, or International Typographic, Style (Müller-Brockmann's *Neue Grafik*): type, a strict grid and order carry the page, and a layer of deeply linked information sits on top of it. Every rule below exists so that a page reads as one system, not as decoration.
<!-- Source: design/design-system (Brett, 2026-12-16). Replaces the earlier Inter / IBM Plex Mono / blue-action rules. -->

## How this maps onto the code
- Components still come from shadcn/ui (`src/components/ui`, added with `npx shadcn add`, never
  hand-written); `src/app/globals.css` themes them to this system: ink on paper, square corners,
  grey-300 rules, ink as the action colour, the six category colours as `cat-*` tokens.
- NCSW pieces in `src/components/ncsw/` compose shadcn parts into the system's components:
  CategoryLink, FactRow, ListRow, Cover, PageTemplates (previews and notes in `design-system/components/`).
- Page templates A-E: `design-system/templates.md` and the `template-*.svg` drawings.
- Brand files: `public/brand/` (guide in its README). Earlier work for awareness only: `design-references/`.

## Content fundamentals

- Voice: an installer explaining the reason behind each decision. Specific, plain, "we", second person. No ad adjectives ("premium", "best-in-class"), no exclamation points, no invented prices, hours or guarantees.
- Lead with the car and the outcome, then the part. Every recommendation carries its reason.
- Name parts as maker + model ("Sky High Car Audio BMX-18"), never bare codes.
- Units: cubic feet and inches for boxes and sizes; watts per channel; Hz; dB.
- Say "system", never "package"; "factory head unit", never "factory radio". Never "no box": an infinite-baffle sub stage uses "the trunk itself as the enclosure".
- Example, from the system page: "Above 80 Hz this is a sound-quality system: 8 in midbass speakers in the doors and tweeters aimed at you, tuned from the driver's seat."

## Visual foundations

### The grid
One unbroken six-column grid for every part of every page: hero and lists alike. Gutter `--gutter` (24px desktop), margin `--page-margin`. Phones stack to one column. List rows always use the same columns:

| columns | holds |
| --- | --- |
| 1 | the name (row head) |
| 2 | size letter or price |
| 3-4 | the link(s) |
| 5-6 | the reason |

### Type: three faces, one job each
Meaning is carried by the face, so a reader can tell what a piece of text IS before reading it.

| face | job | tokens |
| --- | --- | --- |
| Creato Display ExtraBold 800 / Bold 700 | page titles and list headings only, set like the wordmark (tracking -0.033em, leading 1.0) | `page-title`, `list-heading` |
| SF Pro (Regular, Semibold) | structure: names, row heads, labels, links, navigation | `row-head`, `link`, `label` |
| SF Pro Light 300 | reasons and explanations | `lead`, `reason` |
| SF Mono | every number: prices, specs, watts, Hz, size letters, captions | `figure`, `size-letter`, `data`, `caption` |

The page title is the largest thing on any page (`clamp(44px, 8.2vw, 150px)`, 105px at 1280 wide). The hero figure (`figure`, mono light) is far smaller than the title: a size jump AND a face change, never the same setting twice in a row. SF faces are called by system name (`-apple-system`, `ui-monospace`) and are never embedded: Apple's licence covers Apple platforms; elsewhere the system's own sans and mono stand in. Creato is embedded (`fonts/`).

### Colour
Black ink on white paper. One grey range (`grey-50` to `grey-800`); `grey-300` is THE rule colour, `grey-600` is secondary text. No tints, gradients or shadows, except the link preview card's single soft shadow.

Colour has one job: **category**. The six system categories take the spectrum, ROY G BIV in the order a system is built, so a link's colour says what kind of thing it opens:

| category | token | |
| --- | --- | --- |
| Source | `cat-source` | red |
| Signal | `cat-signal` | orange |
| Front stage | `cat-front` | yellow (ochre) |
| Subwoofers | `cat-subs` | green |
| Enclosure | `cat-enclosure` | blue |
| Amplification | `cat-amp` | violet |

Indigo (`cat-spare`) is held for a seventh category. Navigation entities (a car, a trim, a system) are links in ink. Every category colour is at least 5:1 on white.

### Size letters
Each category of a system carries a size from **XXS to XXL** (XXS, XS, S, M, L, XL, XXL), set in mono in the category colour in list column 2. A dash means the category has no size (Source: the factory head unit is kept). The letters let a reader see at a glance where a system puts its money. Example, two-way bass culture: Source —, Signal M, Front stage L, Subwoofers XXL, Enclosure XXL, Amplification XL.

### Links and the preview card
- Every inline link is dotted-underlined (`text-decoration: underline dotted`) in its category colour.
- Hover or keyboard focus opens a **preview card**: the category name in its colour with the size letter, the line item (SF Pro Semibold), two or three sentences (SF Pro Light), and one "Full page" link.
- "Full page" and every site link open in the same tab. Only the maker's own site opens a new tab, marked ↗, and it lives on the part page.
- See the CategoryLink component.

### Images
- Each frame takes the mean shape of its library, measured: editorial 3:2, vehicles 16:9, products 1:1 (widened to 16:9 for a part hero by extending the studio background, never by AI), illustrations 4:3, demo vehicles 4:3.
- `object-fit: contain`: never crop. 1.5px ink frame.
- The caption sits under the image in grey mono (`caption`), never reversed out on the image.
- On landing (wide screens) the hero image runs full width and is cut by the fold, so the reader sees the page scrolls.

### Rules, borders, corners
1px `grey-300` rules separate rows and facts: one rule per item, never two. 1.5px ink frames for images, inputs and buttons. Square everything (`radius-none`).

### The hero
Title on top across all six columns (its line breaks fixed by hand), a large gap (`title-gap`), the breadcrumb on one line (scrolls sideways on phones, no max width), then the facts as one row across the grid: the figure in column 1 (label above it), then one property per column. Then the image (Showcase) or the template's own top. See `templates.md`.

## Page templates
Five templates set how a page opens; all share one kit of body sections (list rows, cards, steps, spec table, response graph, form). Full detail in `templates.md`.

| | template | the visitor's question | pages |
| --- | --- | --- | --- |
| A | Showcase | look at it | Home, Part, Demo cars |
| B | Split | this one, and what to do with it | Vehicle, System, Request |
| C | Index | choose from these | Trim, Compare, order status, account |
| D | Explainer | understand this | Part category, How it works |
| E | Text | read this | About, warranty and terms, install guides, confirmation |

## Iconography
No icon set. The system uses words, numbers and the six category colours instead. The only arrow is ↗ for the maker's site. The wordmark is `public/brand/logo/` (and `design-system/ncsw-wordmark.svg`).

## Using this system
Every value is a token in `src/app/globals.css` (source: `design-system/tokens.json`, `tokens.css`); never write a raw hex value in a component. Build pages only from the five templates and the body sections. Copy rules: the ncsw-copywriting voice above. Questions to settle with Brett before building a new page: which template it uses, and which category each linked thing belongs to.
