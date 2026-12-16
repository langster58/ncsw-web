import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  fetchPackagesForVehicle,
  fetchVehicleById,
  vehicleName,
  vehicleVariant,
  type PackageSummary,
} from '@/lib/packages'
import { SYSTEM_COPY } from '@/lib/systems'
import { EbayListings } from '@/components/ncsw/EbayListings'

// One vehicle: one card per system that fits it, with its lowest installed
// price, then a contact block. Prices are the parts added up live from the
// database, using the same code as the current site.
const money = (n: number | null | undefined) =>
  n == null ? 'Price on request' : `$${Math.round(Number(n)).toLocaleString('en-US')}`

export default async function VehiclePage({ params }: { params: Promise<{ vehicleId: string }> }) {
  const { vehicleId } = await params
  const vehicle = await fetchVehicleById(decodeURIComponent(vehicleId))
  if (!vehicle) notFound()

  const packages = vehicle.substage_not_offered ? [] : await fetchPackagesForVehicle(vehicle)
  const bySystem = new Map<number, PackageSummary[]>()
  for (const p of packages) {
    if (p.system == null) continue
    bySystem.set(p.system, [...(bySystem.get(p.system) ?? []), p])
  }
  const price = (p: PackageSummary) => Number(p.price_installed ?? p.price_total ?? Infinity)
  const cards = [...bySystem.entries()]
    .map(([system, list]) => ({ system, list, cheapest: list.reduce((a, b) => (price(b) < price(a) ? b : a)) }))
    .sort((a, b) => price(a.cheapest) - price(b.cheapest))

  const name = vehicleName(vehicle)
  const variant = vehicleVariant(vehicle)

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <Link href="/" className="text-sm text-neutral-500 underline">
        Choose a different vehicle
      </Link>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight">{name}</h1>
      {variant && <p className="mt-1 text-lg text-neutral-600">{variant}</p>}

      {vehicle.substage_not_offered ? (
        <p className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6">
          {vehicle.substage_not_offered_reason ?? 'We do not offer a system for this vehicle yet.'}
        </p>
      ) : (
        <>
          <p className="mt-6 max-w-2xl text-neutral-600">
            {cards.length} {cards.length === 1 ? 'system fits' : 'systems fit'} this vehicle. Each one is a complete,
            engineered system with a DSP and amplifier driving every speaker.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {cards.map(({ system, list, cheapest }) => {
              const copy = SYSTEM_COPY[system]
              return (
                <li key={system} className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-6">
                  <h2 className="text-xl font-semibold">{copy?.name ?? `System ${system}`}</h2>
                  {copy?.blurb && <p className="mt-2 text-sm text-neutral-600">{copy.blurb}</p>}
                  <dl className="mt-4 space-y-1 text-sm">
                    <div>
                      <dt className="inline text-neutral-500">Front: </dt>
                      <dd className="inline">{cheapest.front_name || 'n/a'}</dd>
                    </div>
                    <div>
                      <dt className="inline text-neutral-500">Bass: </dt>
                      <dd className="inline">{cheapest.bass_name || 'n/a'}</dd>
                    </div>
                  </dl>
                  <div className="mt-auto flex items-end justify-between pt-6">
                    <div>
                      <div className="text-xs uppercase tracking-wide text-neutral-500">Installed, from</div>
                      <div className="text-2xl font-semibold">
                        {money(cheapest.price_installed ?? cheapest.price_total)}
                      </div>
                    </div>
                    <div className="text-xs text-neutral-500">{list.length} versions</div>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}

      <EbayListings
        car={{ year: vehicle.year, make: vehicle.make, model: vehicle.model, trim: vehicle.trim }}
        systems={cards
          .filter((c) => Number.isFinite(price(c.cheapest)))
          .map((c) => ({
            id: String(c.system),
            name: SYSTEM_COPY[c.system]?.name ?? `System ${c.system}`,
            price: price(c.cheapest),
          }))}
      />

      <section className="mt-12 rounded-2xl bg-neutral-900 p-8 text-white">
        <h2 className="text-2xl font-semibold">Talk to NCSW about your {name}</h2>
        <p className="mt-2 text-neutral-300">
          Tell us how you listen and we&apos;ll help you pick the right system and version.
        </p>
        <a href="#contact" className="mt-6 inline-block rounded-full bg-white px-5 py-3 font-medium text-neutral-900">
          Contact us
        </a>
      </section>
    </div>
  )
}
