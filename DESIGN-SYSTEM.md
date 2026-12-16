# NCSW design system

The rules every page of northcoastsoundworks.com follows. Tokens live in `src/app/globals.css`,
fonts in `src/app/fonts.ts`, components in `src/components/ui/`. The page `/design-system` shows
all of them. Page-by-page content decisions live in the site spec (Claude Doc "NCSW site spec").

## Voice
Written as NCSW ("we"), an installer explaining the reason behind each choice. Plain sentences,
one technical idea per sentence, no exclamation points, no "premium" or "best-in-class". No
sentence starts with "These". Buttons say what happens next ("Request my quote", "Book a
ride-along"), never "Submit" or "Learn more". Say "factory head unit", never "factory radio";
say "systems", never "packages" or "upgrades".

## Color
- `ink` headings, `body` text, `gray` labels, `faint` placeholders.
- `accent` (#0576cc) is the only action color: primary buttons, links, blue terms, selected chips.
- `line` hairlines, `surface` light fills. White pages; dark (`media`) only behind photos and video.
- `ok` / `note` / `stop` only on Car Report and order status tiles.
- Chart series by sub size: 10 in blue, 12 teal, 15 gold, 18 orange.
- Components never write a raw hex value; add a token first.

## Type
- Creato Display: H1 and section headings only (`display`, `h2`), bold, tight tracking.
- Inter: everything else, including card titles (`h4`) and UI.
- IBM Plex Mono: measured numbers and data labels only.
- Sizes are fluid between a phone floor and a 1920 px anchor; body text stays 16 px.
- Reading text is capped at `max-w-prose` (42 rem).

## Shape and space
Radii 8 (controls), 12 (tiles, cards' inner parts), 16 (cards). Page width caps at 1680 px with fluid
gutters (22 px floor). Sections start about 96 px apart on desktop, 56 px on a phone.

## Components
| Component | Use |
|---|---|
| `Heading` | display (page H1), h2 (sections), h3, h4 (card titles) |
| `Eyebrow` | labels what a thing is; never a price |
| `Button` | primary = the one action on a screen; secondary = the rest |
| `Chip` | choosing among a few options (tunes, settings) |
| `Term` | blue term with its preview card: 2-3 sentences (its job here, why we chose it, the limit it solves) and a link to the article, review or tool; same term, same card everywhere; text is in the HTML as sent |
| `PriceFrom` | "From" over the number, at the foot of every system card |
| `SystemCard` | image of the integration (not a specific car), a paragraph with blue terms, price, "See this system"; listed lowest price first |
| `FactTiles` | factory audio overview: one sentence plus three short facts |
| `StatusTile` | Car Report section result: OK, Note or Stop |
| `Section`, `Container`, `Prose` | page structure and reading width |

## Images
Generated marketing images show the integration (a wideband on an A-pillar, subs in each install
solution) chosen by body style; generic interiors, no maker badges. Real build photos appear only
in build logs. Driver and brand logos link to the maker, never to a seller.

## Technical
Every page arrives with its H1, copy, systems and prices in the HTML (crawlers and AI tools don't run
JavaScript). Focus is always visible (2 px accent ring). Tap targets are at least 44 px.
