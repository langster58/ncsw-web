'use client'

import { useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { EbayListing } from '@/lib/ebay'

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

export type SystemChoice = { id: string; name: string; price: number }

// The visitor picks one of this car's systems; every eBay car's build total
// (the car's price + that system installed) follows the pick. Cards, three across:
// listing photos are the sellers', so they crop to fill a 4:3 frame (our own
// imagery never crops; these are not ours).
export function EbayBuildList({ items, systems }: { items: EbayListing[]; systems: SystemChoice[] }) {
  const [picked, setPicked] = useState(systems[0]?.id ?? '')
  const system = systems.find((s) => s.id === picked) ?? systems[0]

  return (
    <>
      {systems.length > 0 && (
        <div>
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

      <ul className="mt-section-gap grid grid-cols-1 gap-x-gutter gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => {
          const carPrice = it.auction && it.bid != null ? it.bid : it.price
          return (
            <li key={it.id}>
              <a href={it.url} target="_blank" rel="noopener noreferrer" className="group block">
                {it.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={it.image}
                    alt={it.title}
                    loading="lazy"
                    className="aspect-[4/3] w-full border-[1.5px] border-foreground object-cover"
                  />
                ) : (
                  <div className="aspect-[4/3] w-full border-[1.5px] border-foreground bg-muted" />
                )}
                <p className="mt-3 text-row-head text-foreground group-hover:underline">{it.title}</p>
              </a>
              <dl className="mt-3 grid grid-cols-2 gap-x-gutter border-t border-border pt-2">
                <div>
                  <dt className="text-label text-muted-foreground">{it.auction ? 'Current bid' : 'Car'}</dt>
                  <dd className="font-mono text-data text-foreground">{carPrice != null ? usd(carPrice) : 'n/a'}</dd>
                </div>
                <div>
                  <dt className="text-label text-muted-foreground">With {system?.name ?? 'our system'}</dt>
                  <dd className="font-mono text-data text-foreground">
                    {it.auction ? 'bid still rising' : carPrice != null && system ? usd(carPrice + system.price) : ''}
                  </dd>
                </div>
              </dl>
              <a
                href={it.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-link underline decoration-dotted"
              >
                See it on eBay ↗
              </a>
            </li>
          )
        })}
      </ul>
    </>
  )
}
