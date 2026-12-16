# Design references

Material to be aware of when designing, **not instructions**. Nothing here is a requirement, a
decided layout, or current data. Look at it for ideas about how NCSW has shown things before, and
decide fresh from the site spec, `DESIGN-SYSTEM.md` and the brand kit in `public/brand/`.

## prototypes/

Recent prototypes that match decisions made in December 2026: the car page (vehicle, trim and
system pages, infinite-baffle section, intro copy draft), the order page, and system descriptions
with tooltips. Closest to current thinking, but still prototypes: the site spec decides.

## old-site/

The earlier site comps from the "packages" era: homepage, packages list, package page, packages
planner and mobile table, explore sections, the signal-chain graphic and the methodology pages
(source, component sets, front subs, subwoofers). Layouts and visual ideas may be useful; the
content, the word "packages" and all numbers are outdated.

## charts/

28 single-file chart pages (Chart.js) made during the earlier parts-scoring work. The numbers come
from that retired scoring, not from today's system designs, so never reuse a value from them.

- Subwoofers: impact vs price (10, 12, 15, 18, all, boxed);
  value frontiers (boxed, IB, sealed, NCSW); IB output vs price and shape by size; parallel
  coordinates (boxed, IB); boxed heatmap; 12" positioning, value index and sealed response;
  Qts vs Fs alignment map; Qts × EBP sealed-or-ported.
- Component sets: value frontiers (all, two-way, two-way + front sub); parallel coordinates.
- Explainers: driver evaluation funnel, what determines what you hear, where sub level control
  happens (Conductor vs bass knob), factory integration (signal path).

Open `index.html` in a browser to see them all. Tier-shape radars and duplicate two-way frontiers were removed on purpose (2026-12-16): NCSW has no tiers.
