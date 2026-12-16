import { ebayListings } from '@/lib/ebay'
import { EbayBuildList, type SystemChoice } from './EbayBuildList'

// "For sale on eBay Motors": this car for sale now. The visitor picks one of the car's
// systems and each listing shows the car + that system installed. A Swiss list section.
// Hides itself when eBay has nothing (or no keys are set).
export async function EbayListings({
  car,
  systems,
}: {
  car: { year: number; make: string; model: string; trim?: string | null }
  systems: SystemChoice[]
}) {
  const items = await ebayListings(car)
  if (items.length === 0) return null
  return (
    <section className="mt-section-gap">
      <h2 className="font-display text-list-heading text-foreground">For sale on eBay Motors</h2>
      <p className="mt-2 max-w-prose text-reason text-muted-foreground">
        {car.year} {car.make} {car.model} listings right now. Pick a system to see each car with it installed.
      </p>
      <EbayBuildList items={items} systems={systems} />
      <p className="mt-2 font-mono text-caption text-muted-foreground">
        Listings from eBay Motors, refreshed hourly. Car prices are the seller&apos;s; system prices are our installed price for this car.
      </p>
    </section>
  )
}
