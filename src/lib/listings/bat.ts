// Bring a Trailer live auctions for one car, read from BaT's public model page
// (bringatrailer.com/{make}/{model}/), which lists every live auction for that model
// with its photo, title, current bid and end time. We keep the cars whose title names
// this model year. The page is fetched at most once a day per model; an auction is
// dropped once its end time has passed.

import type { CarQuery, Listing } from './types'

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')

const decode = (s: string) =>
  s
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&#8211;/g, '–')
    .replace(/&#038;|&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")

// BaT titles often carry the odometer: "38k-Mile", "6,500-Mile"
const mileageFrom = (t: string) => {
  const m = t.match(/([\d,.]+)(k)?-Mile/i)
  if (!m) return null
  const n = Number(m[1].replace(/,/g, ''))
  return Number.isFinite(n) ? Math.round(m[2] ? n * 1000 : n) : null
}

export async function batListings(car: CarQuery, limit = 24): Promise<Listing[]> {
  try {
    const res = await fetch(`https://bringatrailer.com/${slug(car.make)}/${slug(car.model)}/`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NCSW listings; +https://northcoastsoundworks.com)' },
      next: { revalidate: 86400 },
    })
    if (!res.ok) return []
    const html = await res.text()
    const now = Date.now() / 1000
    const year = String(car.year)
    const out: Listing[] = []
    for (const card of html.split('<div class="listing-card listing-card-separate').slice(1)) {
      const id = card.match(/data-listing_id="(\d+)"/)?.[1]
      const end = Number(card.match(/data-timestamp_end="(\d+)"/)?.[1] ?? 0)
      const img = card.match(/<img src="([^"]+)"/)?.[1]
      const link = card.match(/<h3><a href="([^"]+)">([^<]+)<\/a><\/h3>/)
      const bid = card.match(/bid-formatted[^>]*>\s*USD \$([\d,]+)/)?.[1]
      if (!id || !link || (end && end < now)) continue
      const title = decode(link[2]).trim()
      if (!title.includes(year)) continue
      out.push({
        id: `bat-${id}`,
        source: 'bat',
        title,
        price: null,
        bid: bid ? Number(bid.replace(/,/g, '')) : null,
        auction: true,
        image: img ? decode(img) : null,
        url: link[1],
        location: 'Nationwide auction',
        miles: null,
        endsAt: end || null,
        facts: { mileage: mileageFrom(title), transmission: /automatic/i.test(title) ? 'Automatic' : /manual|-speed/i.test(title) ? 'Manual' : null },
      })
      if (out.length >= limit) break
    }
    return out
  } catch {
    return []
  }
}
