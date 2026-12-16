# NCSW brand kit

Everything Claude Design (or anyone building a page) needs, in one folder. Served at `/brand/...`.

| Folder | What it is | Use it for |
|---|---|---|
| `logo/` | `ncsw-wordmark.svg` (the header logo), `ncsw-hero.svg` (large version), `mecp-certified-professional.png` (MECP's own mark) | Header, footer, hero; the MECP mark beside the certification claim. |
| `fonts/` | Creato Display (400/500/700/800), Inter (variable), IBM Plex Mono (400/500), woff2 | Creato Display for the H1 and section headings, Inter for text and UI, Plex Mono for measured numbers only. Loaded in the site by `src/app/fonts.ts`. |
| `photos/` | 19 generated studio product photos: drivers, subwoofers, component sets and an amplifier on matte black | Part and system pictures, hero imagery. Square; 1024 or 2048 px. |
| `illustrations/` | 43 black-and-white line drawings of installed systems, named by installation: cargo, fabricated IB, front sub, stealth, truck behind seat, truck pass-through IB, truck underseat, trunk baffle, trunk baffle IB, trunk pass-through, tweeter pods, tweeter post mount, plus three general methodology drawings | Explaining an installation type: system cards, installation choices, articles. |
| `demo-cars/` | Real photos of the demo cars, one folder per car: BMW 328i 2014, Honda CR-V 2015 (with its underseat and spare-tire-well build), Mini Cooper S 2008, VW GTI Mk8 (A-pillar tweeters, front stage, enclosure) | Demo cars section, build logs, ride-along pages. |
| `editorial/` | 36 pictures of tuning on a laptop, the shop bench, drivers, DSPs and installs; generated or free-licence (Pexels) | Articles, How it works, page section headers. |
| `people/` | `brett.jpg` | About / who installs your system. |
| `maker-logos/` | 28 logos of makers whose parts we use | Next to a part; always link to the maker, never a seller. |
| `installations/` | 17 illustrations already picked for each installation the site offers, named by its slug (trunk-ib, underseat, post-mount, ...) | The one picture per installation choice. |

Colors, type sizes and components are in `src/app/globals.css` and the live showcase at
`/design-system`; the rules are in `DESIGN-SYSTEM.md`.
