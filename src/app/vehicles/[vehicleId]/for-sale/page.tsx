import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchVehicleById, vehicleName } from '@/lib/packages'
import { systemChoices, systemsForVehicle } from '@/lib/vehicle-systems'
import { ListingsSearch } from '@/components/ncsw/ListingsSearch'

// Cars for sale: this year, make and model, nationwide or near a ZIP, each shown with our
// system price range and the total. Explainer top, then the cards.

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

export async function generateMetadata({ params }: { params: Promise<{ vehicleId: string }> }): Promise<Metadata> {
  const { vehicleId } = await params
  const v = await fetchVehicleById(decodeURIComponent(vehicleId))
  return { title: v ? `${v.year} ${v.make} ${v.model} for sale, with a sound system | NCSW` : 'For sale | NCSW' }
}

export default async function ForSalePage({ params }: { params: Promise<{ vehicleId: string }> }) {
  const { vehicleId } = await params
  const vehicle = await fetchVehicleById(decodeURIComponent(vehicleId))
  if (!vehicle || vehicle.for_sale_page === false) notFound()

  const systems = systemChoices(await systemsForVehicle(vehicle))
  const sysPrices = systems.map((s) => s.price)
  const carName = `${vehicle.year} ${vehicle.make} ${vehicle.model}`

  return (
    <div className="mx-auto max-w-page px-5 py-12 md:px-page-margin">
      {/* Explainer top (template D): title and intro with facts in columns 1-3, tall image in 4-6 */}
      <div className="grid grid-cols-1 gap-x-gutter gap-y-10 md:grid-cols-6">
        <div className="md:col-span-4">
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
            Here are the ones listed for sale right now, nationwide or near you, each with our system price range and the total.
          </p>
        </div>
      </div>

      <dl className="mt-10 grid grid-cols-3 gap-x-gutter border-y border-border py-row-pad">
        <div>
          <dt className="text-label text-muted-foreground">Systems for this car</dt>
          <dd className="font-mono text-figure text-foreground">
            {sysPrices.length ? `${usd(Math.min(...sysPrices))}–${usd(Math.max(...sysPrices))}` : 'n/a'}
          </dd>
        </div>
      </dl>

      <div className="mt-section-gap">
        <ListingsSearch
          car={{ year: vehicle.year, make: vehicle.make, model: vehicle.model, trim: vehicle.trim }}
          systems={systems}
        />
      </div>

      <p className="mt-section-gap font-mono text-caption text-muted-foreground">
        Listings from Autolist, Bring a Trailer, Cars &amp; Bids, Craigslist and Facebook Marketplace; each card opens that car's listing in a new tab. Car prices are the seller&apos;s; system prices are our installed price for this car.
      </p>
    </div>
  )
}
