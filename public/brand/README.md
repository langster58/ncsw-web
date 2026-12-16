# NCSW brand kit

Everything Claude Design (or anyone building a page) needs, in one folder. Served at `/brand/...`.

| Folder | What it is | Use it for |
|---|---|---|
| `logo/` | `ncsw-wordmark.svg` (the header logo), `ncsw-hero.svg` (large version) | Header, footer, hero. Black on white only. |
| `fonts/` | Creato Display (400/500/700/800), Inter (variable), IBM Plex Mono (400/500), woff2 | Creato Display for the H1 and section headings, Inter for text and UI, Plex Mono for measured numbers only. Loaded in the site by `src/app/fonts.ts`. |
| `photos/` | 19 generated studio product photos: drivers, subwoofers, component sets and an amplifier on matte black | Part and system pictures, hero imagery. Square; 1024 or 2048 px. |
| `illustrations/` | 40 black-and-white line drawings of installed systems, named by installation: cargo, fabricated IB, front sub, stealth, truck behind seat, truck pass-through IB, truck underseat, trunk baffle, trunk baffle IB, trunk pass-through, tweeter pods, tweeter post mount | Explaining an installation type: system cards, installation choices, articles. |
| `installations/` | 17 illustrations already picked for each installation the site offers, named by its slug (trunk-ib, underseat, post-mount, ...) | The one picture per installation choice. |

Colors, type sizes and components are in `src/app/globals.css` and the live showcase at
`/design-system`; the rules are in `DESIGN-SYSTEM.md`.
