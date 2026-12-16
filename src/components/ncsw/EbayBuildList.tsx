'use client'

import { useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { EbayListing } from '@/lib/ebay'

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

export type SystemChoice = { id: string; name: string; price: number }

// The visitor picks one of this car's systems; every eBay car's build total
// (the car's price + that system installed) follows the pick.
export function EbayBuildList({ items, systems }: { items: EbayListing[]; systems: SystemChoice[] }) {
  const [picked, setPicked] = useState(systems[0]?.id ?? '')
  const system = systems.find((s) => s.id === picked) ?? systems[0]

  return (
    <>
      {systems.length > 0 && (
        <div className="mt-6">
          <p className="text-label text-muted-foreground">Price each car with</p>
          <ToggleGroup
            type="single"
            value={picked}
            onValueChange={(v) => v && setPicked(v)}
            className="mt-2 flex flex-wrap justify-start gap-2"
          >
            {systems.map((s) => (
              <ToggleGroupItem
                key={s.id}
                value={s.id}
                className="h-auto border-[1.5px] border-foreground px-3 py-2 text-left data-[state=on]:bg-foreground data-[state=on]:text-background"
              >
                <span className="text-row-head">{s.name}</span>
                <span className="ml-2 font-mono text-data">{usd(s.price)}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      )}

      <ul className="mt-6 border-t border-border">
        {items.map((it) => {
          const carPrice = it.auction && it.bid != null ? it.bid : it.price
          return (
            <li
              key={it.id}
              className="grid grid-cols-[64px_1fr] items-start gap-x-gutter gap-y-1 border-b border-border py-row-pad md:grid-cols-6"
            >
              {it.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={it.image}
                  alt=""
                  loading="lazy"
                  className="row-span-4 aspect-[4/3] w-16 border-[1.5px] border-foreground bg-background object-contain md:row-span-1 md:w-full"
                />
              ) : (
                <div className="row-span-4 md:row-span-1" />
              )}
              <p className="text-row-head text-foreground md:col-span-2">{it.title}</p>
              <p className="font-mono text-data text-foreground">
                {carPrice != null ? usd(carPrice) : 'n/a'}
                <span className="block text-caption text-muted-foreground">{it.auction ? 'current bid' : 'buy it now'}</span>
              </p>
              <p className="font-mono text-data text-foreground">
                {!it.auction && carPrice != null && system ? usd(carPrice + system.price) : ''}
                {system && (
                  <span className="block text-caption text-muted-foreground">
                    {it.auction ? 'auction: bid still rising' : `with ${system.name}`}
                  </span>
                )}
              </p>
              <p className="text-link">
                <a href={it.url} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted">
                  eBay ↗
                </a>
              </p>
            </li>
          )
        })}
      </ul>
    </>
  )
}
