// Cars sold by their owners on Craigslist, within a range of a ZIP. Craigslist is
// city by city, so there is no nationwide search; its own search feed (the one its
// pages use) takes a ZIP and a distance and returns each car's title, price, odometer,
// photos and place. We keep owner-sold cars whose title names this model year, with a
// link to the listing on Craigslist. Each search is saved for an hour.

import { miles, zipPoint } from './geo'
import type { Area, CarQuery, Listing } from './types'

type Item = (number | string | (number | string)[])[]
type Decode = { locations?: (number | (number | string)[])[]; locationDescriptions?: (number | string)[]; minPostedDate?: number }

const tagged = (it: Item, tag: number) => it.find((e) => Array.isArray(e) && e[0] === tag) as (number | string)[] | undefined

export async function craigslistListings(car: CarQuery, area: Area): Promise<Listing[]> {
  if (!area) return []
  const q = new URLSearchParams({
    batch: '1-0-360-0-0',
    cc: 'US',
    lang: 'en',
    searchPath: 'cta',
    auto_make_model: `${car.make} ${car.model}`,
    min_auto_year: String(car.year),
    max_auto_year: String(car.year),
    postal: area.zip,
    search_distance: String(area.radius),
    purveyor: 'owner',
  })
  try {
    const res = await fetch(`https://sapi.craigslist.org/web/v8/postings/search/full?${q}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; NCSW listings; +https://northcoastsoundworks.com)' },
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const data = (await res.json()) as { data?: { items?: Item[]; decode?: Decode } }
    const items = data.data?.items ?? []
    const decode = data.data?.decode ?? {}
    const here = zipPoint(area.zip)
    const year = String(car.year)
    const out: Listing[] = []
    for (const it of items) {
      const title = String(it[it.length - 1] ?? '')
      if (!title.includes(year)) continue
      const slug = tagged(it, 6)?.[1]
      const token = tagged(it, 13)?.[1]
      if (!slug || !token) continue
      const image = tagged(it, 4)?.[1]
      const odo = tagged(it, 9)?.[1]
      const geo = String(it[4] ?? '').split('~')
      const [locIdx, descIdx] = (geo[0] ?? '').split(':').map(Number)
      const place = decode.locationDescriptions?.[descIdx]
      const point: [number, number] | null = geo.length >= 3 ? [Number(geo[1]), Number(geo[2])] : null
      const price = Number(it[3])
      out.push({
        id: `craigslist-${token}`,
        source: 'craigslist',
        title,
        price: price > 0 ? price : null,
        bid: null,
        auction: false,
        image: image ? `https://images.craigslist.org/${String(image).replace(/^\d+:/, '')}_600x450.jpg` : null,
        url: `https://www.craigslist.org/view/d/${slug}/${token}`,
        location: typeof place === 'string' ? place : null,
        miles: here && point ? Math.round(miles(here, point)) : null,
        facts: {
          mileage: typeof odo === 'number' && odo > 0 ? odo : null,
          listedAt: decode.minPostedDate != null && typeof it[1] === 'number' ? (decode.minPostedDate + it[1]) * 1000 : null,
        },
      })
      void locIdx
    }
    // Craigslist pads a thin search with cars from far away; keep only those in range
    return out.filter((l) => l.miles == null || l.miles <= Number(area.radius) * 1.1)
  } catch {
    return []
  }
}
