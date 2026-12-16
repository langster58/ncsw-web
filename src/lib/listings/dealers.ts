// Cars on dealers' own websites. A dealer's sitemap lists a page for every car on the
// lot, and the page address names the year, make, model and VIN; the car page itself
// carries tagged data (schema.org Vehicle) with the price and photo. We read the
// sitemap once a day, pick the pages for this year, make and model, and read those.
// A car that leaves the sitemap leaves our page the next day.
//
// DEALERS is the list we collect from; add a dealer by adding a line once its sitemap
// is confirmed to list car pages.

import type { Area, CarQuery, Listing } from './types'
import { miles, zipPoint } from './geo'

type Dealer = { name: string; site: string; zip: string; city: string }

export const DEALERS: Dealer[] = [
  { name: 'Ganley Chevrolet', site: 'https://www.ganleychevy.com', zip: '44142', city: 'Brook Park, OH' },
  { name: 'Serpentini Chevrolet', site: 'https://www.serpentinichevy.com', zip: '44136', city: 'Strongsville, OH' },
]

const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; NCSW listings; +https://northcoastsoundworks.com)' }
const DAY = 86400
const VIN = /[A-HJ-NPR-Z0-9]{17}/i

async function text(url: string) {
  const r = await fetch(url, { headers: UA, next: { revalidate: DAY } })
  return r.ok ? r.text() : ''
}

const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/&#x2B;/gi, '+').replace(/&amp;/g, '&'))

/** Every car page in a dealer's sitemap (following one level of sitemap index). */
async function carPages(d: Dealer): Promise<string[]> {
  const top = locs(await text(`${d.site}/sitemap.xml`))
  const subs = top.filter((u) => u.endsWith('.xml'))
  const all = [...top, ...(await Promise.all(subs.slice(0, 10).map(async (u) => locs(await text(u))))).flat()]
  return all.filter((u) => VIN.test(u) && /\d/.test(u.match(VIN)?.[0] ?? ''))
}

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)

/** The schema.org Vehicle on a car page: title, price, photo. */
async function readCar(url: string, d: Dealer, here: [number, number] | null): Promise<Listing | null> {
  const html = await text(url)
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    let data: unknown
    try {
      data = JSON.parse(m[1])
    } catch {
      continue
    }
    const found: Record<string, unknown>[] = []
    const walk = (o: unknown) => {
      if (!o || typeof o !== 'object') return
      if (Array.isArray(o)) return o.forEach(walk)
      const t = (o as Record<string, unknown>)['@type']
      if ([t].flat().some((x) => x === 'Vehicle' || x === 'Car')) found.push(o as Record<string, unknown>)
      Object.values(o).forEach(walk)
    }
    walk(data)
    const v = found[0]
    if (!v) continue
    const offers = [v.offers].flat()[0] as { price?: string | number } | undefined
    const img = [v.image].flat()[0] as string | { url?: string } | undefined
    const price = offers?.price != null ? Number(offers.price) : null
    const p = zipPoint(d.zip)
    return {
      id: `dealer-${url.match(VIN)?.[0] ?? url}`,
      source: 'dealer',
      title: String(v.name ?? ''),
      price: price && price > 0 ? price : null,
      bid: null,
      auction: false,
      image: typeof img === 'string' ? img : (img?.url ?? null),
      url,
      location: `${d.name}, ${d.city}`,
      miles: here && p ? Math.round(miles(here, p)) : null,
    }
  }
  return null
}

export async function dealerListings(car: CarQuery, area: Area, limit = 24): Promise<Listing[]> {
  const here = area ? zipPoint(area.zip) : null
  const want = [String(car.year), ...words(car.make), ...words(car.model)]
  const dealers = DEALERS.filter((d) => {
    if (!here) return true
    const p = zipPoint(d.zip)
    return p != null && miles(here, p) <= area!.radius
  })
  const lists = await Promise.all(
    dealers.map(async (d) => {
      try {
        const pages = (await carPages(d)).filter((u) => {
          const w = words(decodeURIComponent(u.replace(d.site, '')))
          return want.every((x) => w.includes(x)) && !w.includes('new')
        })
        const cars = await Promise.all(pages.slice(0, 12).map((u) => readCar(u, d, here).catch(() => null)))
        return cars.filter((c): c is Listing => c != null)
      } catch {
        return []
      }
    }),
  )
  return lists.flat().slice(0, limit)
}
