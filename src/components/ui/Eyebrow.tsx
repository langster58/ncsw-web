import type { ReactNode } from 'react'

// Small label naming what a thing is (a section, a card's category). Never a price:
// prices use PriceFrom.
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-meta font-semibold tracking-[0.04em] text-gray uppercase">{children}</p>
}
