// Cars for sale from Autolist, which gathers dealer listings from across the US. We ask
// its public search (the same one its own pages use) for one year, make and model,
// nationwide or within a radius of a ZIP, and keep the photo, price, place and a link to
// that car's page on Autolist. Each search is saved for an hour; a sold car drops off on
// the next refresh because Autolist stops returning it.

import type { Area, CarQuery, Listing } from './types'

type Rec = {
  vin?: string
  year?: number
  make_name?: string
  model_name?: string
  trim?: string | null
  price?: number | null
  primary_photo_url?: string | null
  city?: string | null
  state?: string | null
  distance_from_origin?: number | null
  synced?: boolean
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')

export async function autolistListings(car: CarQuery, area: Area, limit = 60): Promise<Listing[]> {
  const q = new URLSearchParams({
    make: car.make,
    model: car.model,
    year_min: String(car.year),
    year_max: String(car.year),
    limit: String(limit),
    ...(area ? { zip: area.zip, radius: String(area.radius) } : { radius: 'Any' }),
  })
  try {
    const res = await fetch(`https://www.autolist.com/api/v3/search?${q}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; NCSW listings; +https://northcoastsoundworks.com)' },
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const data = (await res.json()) as { records?: Rec[] }
    const page = `https://www.autolist.com/${slug(car.make)}-${slug(car.model)}`
    return (data.records ?? [])
      .filter((r) => r.vin && r.synced !== false && r.year === car.year && r.price && r.price >= 500)
      .map((r) => ({
        id: `autolist-${r.vin}`,
        source: 'autolist' as const,
        title: [r.year, r.make_name ?? car.make, r.model_name ?? car.model, r.trim].filter(Boolean).join(' '),
        price: r.price ?? null,
        bid: null,
        auction: false,
        image: r.primary_photo_url ?? null,
        url: `${page}#vin=${r.vin}`,
        location: r.city && r.state ? `${r.city}, ${r.state}` : (r.state ?? null),
        miles: area && r.distance_from_origin != null ? Math.round(r.distance_from_origin) : null,
      }))
  } catch {
    return []
  }
}
