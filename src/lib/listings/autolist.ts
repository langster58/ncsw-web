// Cars for sale from Autolist, which gathers dealer listings from across the US. We ask
// its public search (the same one its own pages use) for one year, make and model,
// nationwide or within a radius of a ZIP, read every page of results, and keep what a
// card and its filters need: photo, price, place, the car's facts and a link to that
// car's page on Autolist. Each search is saved for an hour; a sold car drops off on the
// next refresh because Autolist stops returning it.

import type { Area, CarQuery, Facts, Listing } from './types'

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
  mileage?: number | null
  body_style?: string | null
  cabin?: string | null
  driveline?: string | null
  transmission?: string | null
  engine_cylinders?: number | null
  fuel_type?: string | null
  normalized_color_exterior?: string | null
  normalized_color_interior?: string | null
  owner_count?: number | null
  accident_count?: number | null
  has_frame_damage?: boolean | null
  is_salvage?: boolean | null
  imv_localized_deal_rating?: string | null
  dealer_name?: string | null
  created_at?: string | null
  recent_price_drop?: boolean | null
  combined_mpg?: number | null
  navigation?: boolean
  backup_camera?: boolean
  bluetooth?: boolean
  heated_seats?: boolean
  leather?: boolean
  sunroof?: boolean
}

const PAGE = 200
const MAX_PAGES = 5

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')

const cap = (s?: string | null) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : null)

const FEATURES: [keyof Rec, string][] = [
  ['navigation', 'Navigation'],
  ['backup_camera', 'Backup camera'],
  ['bluetooth', 'Bluetooth'],
  ['heated_seats', 'Heated seats'],
  ['leather', 'Leather'],
  ['sunroof', 'Sunroof'],
]

function facts(r: Rec): Facts {
  const deal = r.imv_localized_deal_rating
  return {
    trim: r.trim?.trim() || null,
    mileage: r.mileage != null ? Math.round(r.mileage) : null,
    body: cap(r.body_style),
    cab: cap(r.cabin),
    drive: r.driveline ?? null,
    transmission: cap(r.transmission),
    engine: r.engine_cylinders ? (r.engine_cylinders >= 6 ? `V${r.engine_cylinders}` : `${r.engine_cylinders}-cylinder`) : null,
    fuel: cap(r.fuel_type),
    exterior: cap(r.normalized_color_exterior),
    interior: cap(r.normalized_color_interior),
    owners: r.owner_count ?? null,
    accidents: r.accident_count ?? null,
    frameDamage: r.has_frame_damage ?? null,
    salvage: r.is_salvage ?? null,
    deal: deal && deal !== 'No Price Analysis' ? deal : null,
    dealer: r.dealer_name?.trim() || null,
    state: r.state ?? null,
    listedAt: r.created_at ? Date.parse(r.created_at) : null,
    priceDrop: r.recent_price_drop ?? null,
    mpg: r.combined_mpg ? Math.round(r.combined_mpg) : null,
    features: FEATURES.filter(([k]) => r[k] === true).map(([, name]) => name),
  }
}

async function page(car: CarQuery, area: Area, n: number) {
  const q = new URLSearchParams({
    make: car.make,
    model: car.model,
    year_min: String(car.year),
    year_max: String(car.year),
    limit: String(PAGE),
    page: String(n),
    ...(area ? { zip: area.zip, radius: String(area.radius) } : { radius: 'Any' }),
  })
  const res = await fetch(`https://www.autolist.com/api/v3/search?${q}`, {
    headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; NCSW listings; +https://northcoastsoundworks.com)' },
    next: { revalidate: 3600 },
  })
  if (!res.ok) return { records: [] as Rec[], total: 0 }
  const data = (await res.json()) as { records?: Rec[]; total_count?: number }
  return { records: data.records ?? [], total: data.total_count ?? 0 }
}

export async function autolistListings(car: CarQuery, area: Area): Promise<Listing[]> {
  try {
    const first = await page(car, area, 1)
    const pages = Math.min(MAX_PAGES, Math.ceil(first.total / PAGE))
    const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => page(car, area, i + 2)))
    const records = [first, ...rest].flatMap((p) => p.records)
    const link = `https://www.autolist.com/${slug(car.make)}-${slug(car.model)}`
    const seen = new Set<string>()
    return records
      .filter((r) => r.vin && r.synced !== false && r.year === car.year && r.price && r.price >= 500)
      .filter((r) => (seen.has(r.vin!) ? false : (seen.add(r.vin!), true)))
      .map((r) => ({
        id: `autolist-${r.vin}`,
        source: 'autolist' as const,
        title: [r.year, r.make_name ?? car.make, r.model_name ?? car.model, r.trim].filter(Boolean).join(' '),
        price: r.price ?? null,
        bid: null,
        auction: false,
        image: r.primary_photo_url ?? null,
        url: `${link}#vin=${r.vin}`,
        location: r.city && r.state ? `${r.city}, ${r.state}` : (r.state ?? null),
        miles: area && r.distance_from_origin != null ? Math.round(r.distance_from_origin) : null,
        facts: facts(r),
        vin: r.vin,
      }))
  } catch {
    return []
  }
}
