import { FabricationGallery } from '@/components/ncsw/FabricationGallery'
import Link from 'next/link'
import { fetchMakes, fetchModels, fetchVehicleRows, fetchYears, vehicleName, vehicleVariant } from '@/lib/packages'

// Home: pick your vehicle (year, make, model, then the exact version).
// Each step is a plain link, so it works without any JavaScript.
type Search = { year?: string; make?: string; model?: string }

function href(q: Search): string {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(q)) if (v) p.set(k, v)
  return `/?${p.toString()}`
}

export default async function Home({ searchParams }: { searchParams: Promise<Search> }) {
  const { year, make, model } = await searchParams

  let step: { title: string; items: { label: string; href: string }[] }
  if (!year) {
    const years = await fetchYears()
    step = { title: 'What year is your vehicle?', items: years.map((y) => ({ label: y, href: href({ year: y }) })) }
  } else if (!make) {
    const makes = await fetchMakes(year)
    step = { title: `${year}: which make?`, items: makes.map((m) => ({ label: m, href: href({ year, make: m }) })) }
  } else if (!model) {
    const models = await fetchModels(year, make)
    step = {
      title: `${year} ${make}: which model?`,
      items: models.map((m) => ({ label: m, href: href({ year, make, model: m }) })),
    }
  } else {
    const rows = await fetchVehicleRows(year, make, model)
    step = {
      title: `${year} ${make} ${model}: which version?`,
      items: rows.map((v) => ({
        label: [vehicleName(v), vehicleVariant(v)].filter(Boolean).join(' '),
        href: `/vehicles/${encodeURIComponent(v.vehicle_id)}`,
      })),
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <section className="mb-10">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">A sound system engineered for your car.</h1>
        <p className="mt-4 max-w-2xl text-lg text-neutral-600">
          Pick your vehicle to see the systems we design for it, what each one includes, and what it costs installed.
        </p>
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">{step.title}</h2>
          {year && (
            <Link href="/" className="text-sm text-neutral-500 underline">
              Start over
            </Link>
          )}
        </div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {step.items.map((it) => (
            <li key={it.href}>
              <Link
                href={it.href}
                className="block rounded-lg border border-neutral-200 px-3 py-2 text-sm hover:border-neutral-900"
              >
                {it.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <FabricationGallery />
    </div>
  )
}
