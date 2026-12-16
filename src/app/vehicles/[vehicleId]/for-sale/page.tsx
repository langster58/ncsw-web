import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchVehicleById, vehicleName } from '@/lib/packages'
import { ebayListings } from '@/lib/ebay'
import { systemChoices, systemsForVehicle } from '@/lib/vehicle-systems'
import { EbayBuildList } from '@/components/ncsw/EbayBuildList'

// Cars for sale: this year, make and model on eBay Motors, each priced with one of our
// systems installed. Index template (C): title, breadcrumb, fact row, then the list,
// here as cards because each car is shown by its photo.

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

export async function generateMetadata({ params }: { params: Promise<{ vehicleId: string }> }): Promise<Metadata> {
  const { vehicleId } = await params
  const v = await fetchVehicleById(decodeURIComponent(vehicleId))
  return { title: v ? `${v.year} ${v.make} ${v.model} for sale, with a sound system | NCSW` : 'For sale | NCSW' }
}

export default async function ForSalePage({ params }: { params: Promise<{ vehicleId: string }> }) {
  const { vehicleId } = await params
  const vehicle = await fetchVehicleById(decodeURIComponent(vehicleId))
  if (!vehicle) notFound()

  const [items, cards] = await Promise.all([
    ebayListings({ year: vehicle.year, make: vehicle.make, model: vehicle.model, trim: vehicle.trim }, 24),
    systemsForVehicle(vehicle),
  ])
  const systems = systemChoices(cards)
  const prices = items.filter((i) => !i.auction && i.price != null).map((i) => i.price!)
  const carName = `${vehicle.year} ${vehicle.make} ${vehicle.model}`
  const hero = items.find((i) => i.image)

  return (
    <div className="mx-auto max-w-page px-5 py-12 md:px-page-margin">
      {/* Explainer top (template D): title and intro with facts in columns 1-3, tall image in 4-6 */}
      <div className="grid grid-cols-1 gap-x-gutter gap-y-10 md:grid-cols-6">
        <div className="md:col-span-3">
          <nav aria-label="Breadcrumb" className="overflow-x-auto whitespace-nowrap text-link">
            <Link href="/" className="underline decoration-dotted">Home</Link>
            <span className="mx-2 text-muted-foreground">/</span>
            <Link href={`/vehicles/${encodeURIComponent(vehicleId)}`} className="underline decoration-dotted">
              {vehicleName(vehicle)}
            </Link>
            <span className="mx-2 text-muted-foreground">/</span>
            <span>For sale</span>
          </nav>
          <h1 className="mt-8 font-display text-[clamp(44px,5.6vw,104px)] leading-none font-extrabold tracking-[-0.033em] text-foreground">
            Why buy a new {vehicle.model}?
          </h1>
          <p className="mt-8 max-w-prose text-lead text-foreground">
            Buy a used {carName} and have us install and tune a system in it, for far less than a new car.
            Here is every one listed on eBay Motors right now, priced with the system you pick.
          </p>
          <dl className="mt-8 grid grid-cols-3 gap-x-gutter border-y border-border py-row-pad">
            <div>
              <dt className="text-label text-muted-foreground">Listed now</dt>
              <dd className="font-mono text-figure text-foreground">{items.length}</dd>
            </div>
            <div>
              <dt className="text-label text-muted-foreground">Cars from</dt>
              <dd className="font-mono text-figure text-foreground">{prices.length ? usd(Math.min(...prices)) : 'n/a'}</dd>
            </div>
            <div>
              <dt className="text-label text-muted-foreground">Systems from</dt>
              <dd className="font-mono text-figure text-foreground">{systems.length ? usd(systems[0].price) : 'n/a'}</dd>
            </div>
          </dl>
        </div>
        {hero?.image && (
          <figure className="md:order-first md:col-span-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={hero.image}
              alt={hero.title}
              className="aspect-[4/5] w-full border-[1.5px] border-foreground object-cover"
            />
            <figcaption className="mt-2 font-mono text-caption text-muted-foreground">{hero.title}, on eBay Motors now</figcaption>
          </figure>
        )}
      </div>

      <div className="mt-section-gap">
        {items.length ? (
          <EbayBuildList items={items} systems={systems} trim={vehicle.trim} />
        ) : (
          <p className="text-reason text-muted-foreground">
            No {carName} is listed on eBay Motors right now. Check back soon.
          </p>
        )}
      </div>

      <p className="mt-section-gap font-mono text-caption text-muted-foreground">
        Listings from eBay Motors, refreshed hourly. Car prices are the seller&apos;s; system prices are our installed price for this car.
      </p>
    </div>
  )
}
