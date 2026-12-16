import { ebayListings } from '@/lib/ebay'

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

// "For sale on eBay Motors": this car for sale now, beside the car plus our cheapest
// system for it. A Swiss list section: one rule per row; photo, name, figures, link.
// Hides itself when eBay has nothing (or no keys are set).
export async function EbayListings({
  car,
  systemFrom,
}: {
  car: { year: number; make: string; model: string; trim?: string | null }
  systemFrom: number | null
}) {
  const items = await ebayListings(car)
  if (items.length === 0) return null
  const name = `${car.year} ${car.make} ${car.model}`
  return (
    <section className="mt-section-gap">
      <h2 className="font-display text-list-heading text-foreground">For sale on eBay Motors</h2>
      <p className="mt-2 max-w-prose text-reason text-muted-foreground">
        {name} listings right now
        {systemFrom != null ? `, each with the car and our system from ${usd(systemFrom)} installed added together` : ''}.
      </p>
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
                {!it.auction && carPrice != null && systemFrom != null ? usd(carPrice + systemFrom) : ''}
                {systemFrom != null && (
                  <span className="block text-caption text-muted-foreground">
                    {it.auction ? 'auction: bid still rising' : 'with our system'}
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
      <p className="mt-2 font-mono text-caption text-muted-foreground">
        Listings from eBay Motors, refreshed hourly. Car prices are the seller&apos;s.
      </p>
    </section>
  )
}
