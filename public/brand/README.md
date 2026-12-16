# NCSW brand kit

Everything Claude Design (or anyone building a page) needs, in one folder. Served at `/brand/...`.

| Folder | What it is | Use it for |
|---|---|---|
| `logo/` | NCSW wordmarks (`ncsw-wordmark.svg` is the header logo), logomarks, `ncsw-hero.svg`, print version, and `mecp-certified-professional.png` (MECP's own mark) | Header, footer, hero; the MECP mark beside the certification claim. |
| `fonts/` | Creato Display ExtraBold 800 and Bold 700, woff2 | Page titles and list headings only. SF Pro (structure, and Light for reasons) and SF Mono (every number) are called by system name and never embedded; Apple's licence covers Apple platforms only. See DESIGN-SYSTEM.md. |
| `photos/` | 205 generated studio product photos on matte black, named by the part shown (e.g. `sundown-audio-salt-8-01.jpg`); `studio-NN` are general shots | Part and system pictures, hero imagery. |
| `illustrations/` | 51 black-and-white line drawings: installed systems named by installation (cargo, fabricated IB, front sub, stealth, truck behind seat, truck pass-through IB, truck underseat, trunk baffle, trunk baffle IB, trunk pass-through, tweeter pods, tweeter post mount) plus method drawings (front stage, floor, reference, mount IB) | Explaining an installation type: system cards, installation choices, articles. |
| `demo-cars/` | Real photos of the demo cars, one folder per car: BMW 328i 2014, Honda CR-V 2015 (with its underseat and spare-tire-well build), Mini Cooper S 2008, VW GTI Mk8 (A-pillar tweeters, front stage, enclosure) | Demo cars section, build logs, ride-along pages. |
| `editorial/` | Brett's chosen set of 67 pictures: tuning, the shop bench, drivers, DSPs and installs | Articles, How it works, page section headers. |
| `people/` | `brett.jpg` | About / who installs your system. |
| `maker-logos/` | 29 maker logos, all black SVG, named by maker | Next to a part; always link to the maker, never a seller. |
| `installations/` | 17 illustrations already picked for each installation the site offers, named by its slug (trunk-ib, underseat, post-mount, ...) | The one picture per installation choice. |

Colors, type sizes and components are in `src/app/globals.css` and the live showcase at
`/design-system`; the rules are in `DESIGN-SYSTEM.md`.
