import Link from 'next/link'

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

// On the vehicle page: one list row pointing to the "for sale" page, where cars listed
// for sale are shown as cards with our system price range and the total.
export function ForSaleLink({ vehicleId, systemFrom }: { vehicleId: string; systemFrom: number | null }) {
  return (
    <section className="mt-section-gap">
      <h2 className="font-display text-list-heading text-foreground">Buy one used</h2>
      <div className="mt-4 grid grid-cols-1 gap-x-gutter border-y border-border py-row-pad md:grid-cols-6">
        <p className="text-link md:col-span-2">
          <Link href={`/vehicles/${encodeURIComponent(vehicleId)}/for-sale`} className="underline decoration-dotted">
            See ones for sale with a system priced in
          </Link>
        </p>
        <p className="text-reason text-muted-foreground md:col-span-4">
          {systemFrom != null
            ? `Each car shown with our system price range for it, from ${usd(systemFrom)}, and the total.`
            : 'Each car shown with our system price range for it and the total.'}
        </p>
      </div>
    </section>
  )
}
