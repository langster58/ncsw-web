import Link from 'next/link'
import { ebayListings } from '@/lib/ebay'

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

// On the vehicle page: one list row pointing to the "for sale" page, where the eBay
// Motors cars are shown as cards with our systems priced in. Hides when eBay has nothing.
export async function EbayListings({
  vehicleId,
  car,
  systemFrom,
}: {
  vehicleId: string
  car: { year: number; make: string; model: string; trim?: string | null }
  systemFrom: number | null
}) {
  const items = await ebayListings(car, 24)
  if (items.length === 0) return null
  const prices = items.filter((i) => !i.auction && i.price != null).map((i) => i.price!)
  return (
    <section className="mt-section-gap">
      <h2 className="font-display text-list-heading text-foreground">For sale now</h2>
      <div className="mt-4 grid grid-cols-1 gap-x-gutter border-y border-border py-row-pad md:grid-cols-6">
        <p className="text-row-head text-foreground md:col-span-2">
          {items.length} on eBay Motors
        </p>
        <p className="font-mono text-data text-foreground">
          {prices.length ? `from ${usd(Math.min(...prices))}` : ''}
        </p>
        <p className="text-link md:col-span-1">
          <Link href={`/vehicles/${encodeURIComponent(vehicleId)}/for-sale`} className="underline decoration-dotted">
            See them with a system
          </Link>
        </p>
        <p className="text-reason text-muted-foreground md:col-span-2">
          {systemFrom != null
            ? `Each car priced with one of our systems installed, from ${usd(systemFrom)}.`
            : 'Each car priced with one of our systems installed.'}
        </p>
      </div>
    </section>
  )
}
