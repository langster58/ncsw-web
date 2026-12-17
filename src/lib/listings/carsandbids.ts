// Live Cars & Bids auctions for one car. Cars & Bids can't be read directly, so the
// search runs through an Apify collector (solidcode/carsandbids-com-scraper, about
// $10 per 1,000 auctions returned). It runs only when someone opens a car's page and is
// saved for 12 hours, shared by every visitor, so most visits cost nothing. A fresh
// search takes 20-60 seconds. Needs APIFY_TOKEN in the environment; without it this
// source returns nothing.

import { cacheLife } from 'next/cache'
import type { CarQuery, Listing } from './types'

const ACTOR = 'solidcode~carsandbids-com-scraper'

// The token is APIFY_TOKEN. In Vercel it was saved with the token itself in the name
// box (Vercel can't rename a secret afterwards), so a variable named apify_api_... is
// read as the token too.
const apifyToken = () =>
  process.env.APIFY_TOKEN || Object.keys(process.env).find((k) => /^apify_api_[A-Za-z0-9]+$/.test(k)) || ''

type Raw = Record<string, unknown>
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)
const num = (v: unknown) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v.replace(/[^\d.]/g, '')) : NaN
  return Number.isFinite(n) && n > 0 ? n : null
}

export async function carsAndBidsListings(car: CarQuery): Promise<Listing[]> {
  if (!apifyToken()) {
    const named = Object.keys(process.env).filter((k) => /apify/i.test(k))
    console.warn('[carsandbids] no token; apify-named vars:', named.length, 'with values:', named.filter((k) => !!process.env[k]).length)
    return []
  }
  return search(car.year, car.make, car.model)
}

async function search(year: number, make: string, model: string): Promise<Listing[]> {
  'use cache: remote'
  cacheLife({ stale: 3600, revalidate: 43200, expire: 86400 })
  const token = apifyToken()
  if (!token) {
    console.warn('[carsandbids] no Apify token in the environment')
    return []
  }
  try {
    const res = await fetch(`https://api.apify.com/v2/acts/${ACTOR}/run-sync-get-dataset-items?timeout=80&clean=true`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ searchQueries: [`${make} ${model}`], auctionStatus: 'live', yearFrom: year, yearTo: year, maxResults: 20 }),
      signal: AbortSignal.timeout(85000),
    })
    if (!res.ok) {
      console.warn('[carsandbids] Apify answered', res.status, (await res.text()).slice(0, 300))
      return []
    }
    const items = (await res.json()) as Raw[]
    console.info('[carsandbids]', year, make, model, 'returned', Array.isArray(items) ? items.length : 'non-array')
    const now = Date.now() / 1000
    const m = model.toLowerCase()
    return items
      .map((r): Listing | null => {
        const url = str(r.url)
        const title = str(r.title) ?? [r.year, r.make, r.model].filter(Boolean).join(' ')
        if (!url || num(r.year) !== year || !`${title} ${r.model ?? ''}`.toLowerCase().includes(m)) return null
        const end = typeof r.endsAt === 'string' ? Math.round(Date.parse(r.endsAt) / 1000) : null
        if (end && end < now) return null
        return {
          id: `carsandbids-${url.split('/').filter(Boolean).slice(-2).join('-')}`,
          source: 'carsandbids',
          title,
          price: null,
          bid: num(r.currentBid),
          auction: true,
          image: str(r.thumbnailUrl),
          url,
          location: str(r.location) ?? 'Nationwide auction',
          miles: null,
          endsAt: end,
          facts: {
            mileage: num(r.mileage),
            transmission: /automatic/i.test(String(r.transmission ?? title)) ? 'Automatic' : /manual/i.test(String(r.transmission ?? title)) ? 'Manual' : null,
          },
        }
      })
      .filter((x): x is Listing => x != null)
  } catch (e) {
    console.warn('[carsandbids] failed', e instanceof Error ? e.message : e)
    return []
  }
}
