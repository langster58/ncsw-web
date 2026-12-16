# NCSW design system

The rules every page of northcoastsoundworks.com follows. Components come from **shadcn/ui**
(Radix primitives, Tailwind CSS v4), added with `npx shadcn@latest add <name>` into
`src/components/ui/` and never hand-written. The NCSW theme (colors, radius, fonts, type sizes)
lives in `src/app/globals.css`, fonts in `src/app/fonts.ts`. NCSW-specific pieces are thin
compositions of shadcn components in `src/components/ncsw/`. The page `/design-system` shows
all of them. Page-by-page content decisions live in the site spec (Claude Doc "NCSW site spec").

## Voice
Written as NCSW ("we"), an installer explaining the reason behind each choice. Plain sentences,
one technical idea per sentence, no exclamation points, no "premium" or "best-in-class". No
sentence starts with "These". Buttons say what happens next ("Request my quote", "Book a
ride-along"), never "Submit" or "Learn more". Say "factory head unit", never "factory radio";
say "systems", never "packages" or "upgrades".

## Color
- shadcn theme variables carry the NCSW palette: `foreground` ink (headings), `muted-foreground` labels,
  `border` hairlines, `input` control borders, `muted`/`secondary` light fills.
- `primary` (#0576cc) is the only action color: primary buttons, links, blue terms, selected toggles.
  `accent` is its light tint for hover and selected states.
- Extra NCSW colors: `body` text, `faint` placeholders, `media` behind photos and video, and
  `ok` / `note` / `stop` only on Car Report and order status tiles.
- Charts use `chart-1`..`chart-4` by sub size: 10 in blue, 12 teal, 15 gold, 18 orange.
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
The whole shadcn/ui library is installed (`npx shadcn add --all`), and each component's own
example from the library is in `src/components/examples/`. The showcase at `/design-system` is laid
out like the library's docs: Foundations, NCSW pieces, then every component by name. Buttons:
default = the one primary action on a screen, outline = the rest, link for "See this system".

Built from them, in `src/components/ncsw/`:
| Piece | Built on | Use |
|---|---|---|
| `Term` | Popover | blue term with its preview card: 2-3 sentences (its job here, why we chose it, the limit it solves) and a link to the article, review or tool; same term, same card everywhere; the definition is also in the HTML as sent |
| `PriceFrom` | - | "From" over the number, at the foot of every system card |
| `SystemCard` | Card, Button | image of the integration (not a specific car), a paragraph with blue terms, price, "See this system"; listed lowest price first |
| `FactTiles` | Badge | factory audio overview: one sentence plus three short facts |
| `StatusTile` | Card, Badge | Car Report section result: OK, Note or Stop |

## Images
Earlier work to be aware of (not instructions) is in `design-references/`. All brand files are in `public/brand/` (guide: `public/brand/README.md`, gallery: `/design-system/imagery`):
the logos (ours and MECP), the three fonts, 205 generated product photos, demo car photos, editorial images, maker logos, 51 black-and-white
illustrations, and the 17 illustrations picked for each installation choice.

Generated marketing images show the integration (a wideband on an A-pillar, subs in each install
solution) chosen by body style; generic interiors, no maker badges. Real build photos appear only
in build logs. Driver and brand logos link to the maker, never to a seller.

## Technical
Every page arrives with its H1, copy, systems and prices in the HTML (crawlers and AI tools don't run
JavaScript). Focus is always visible (2 px accent ring). Tap targets are at least 44 px.
