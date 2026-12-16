// eBay Motors listings for one car, through eBay's official Browse API (app keys,
// client-credentials token; search only, never buying). Server-side only. Keys come
// from the environment: EBAY_APP_ID and EBAY_CERT_ID. Without them the section hides.
// Results are cached for an hour.

import type { Area, CarQuery, Listing } from '@/lib/listings/types'
import { miles, zipPoint } from '@/lib/listings/geo'

export type EbayListing = Listing

const API = 'https://api.ebay.com'

async function token(): Promise<string | null> {
  const id = process.env.EBAY_APP_ID
  const secret = process.env.EBAY_CERT_ID
  if (!id || !secret) return null
  const res = await fetch(`${API}/identity/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials&scope=https%3A%2F%2Fapi.ebay.com%2Foauth%2Fapi_scope',
    next: { revalidate: 3600 },
  })
  if (!res.ok) return null
  return ((await res.json()) as { access_token?: string }).access_token ?? null
}

type Money = { value?: string }
const num = (p?: Money) => (p?.value ? Number(p.value) : null)
// eBay aspect values can't hold these characters
const esc = (s: string) => s.replace(/[{}|,]/g, ' ').trim()

type Summary = {
  itemId: string
  title: string
  price?: Money
  currentBidPrice?: Money
  buyingOptions?: string[]
  image?: { imageUrl?: string }
  thumbnailImages?: { imageUrl?: string }[]
  itemWebUrl: string
  itemAffiliateWebUrl?: string
  itemLocation?: { postalCode?: string; stateOrProvince?: string; city?: string }
}

/** Up to `limit` cars of this year, make and model for sale on eBay Motors in the US,
 * cheapest first; listings whose title names the trim come first. With an area, only
 * cars within its radius of the visitor's ZIP (eBay gives the seller's ZIP to three
 * digits, so the distance is approximate). */
export async function ebayListings(car: CarQuery, limit = 6, area: Area = null): Promise<EbayListing[]> {
  try {
    const t = await token()
    if (!t) return []
    const params = new URLSearchParams({
      category_ids: '6001',
      aspect_filter: `categoryId:6001,Make:{${esc(car.make)}},Model:{${esc(car.model)}},Model Year:{${car.year}}`,
      filter: 'itemLocationCountry:US,priceCurrency:USD',
      sort: 'price',
      limit: '50',
    })
    const here = area ? zipPoint(area.zip) : null
    const res = await fetch(`${API}/buy/browse/v1/item_summary/search?${params}`, {
      headers: {
        Authorization: `Bearer ${t}`,
        'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US',
        // gives each listing its seller's state, which the location line shows
        'X-EBAY-C-ENDUSERCTX': `contextualLocation=${encodeURIComponent(`country=US,zip=${area?.zip ?? '44113'}`)}`,
      },
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const items = ((await res.json()) as { itemSummaries?: Summary[] }).itemSummaries ?? []
    const trim = car.trim?.toLowerCase().trim()
    const named = (s: Summary) => (trim && s.title.toLowerCase().includes(trim) ? 0 : 1)
    return items
      .filter((s) => (num(s.price) ?? 0) >= 500) // drops deposit-only and parts listings
      .sort((a, b) => named(a) - named(b) || num(a.price)! - num(b.price)!)
      .map((s) => {
        const loc = s.itemLocation
        const p = loc?.postalCode ? zipPoint(loc.postalCode) : null
        return { s, loc, d: here && p ? Math.round(miles(here, p)) : null }
      })
      .filter(({ d }) => !area || (d != null && d <= area.radius))
      .slice(0, limit)
      .map(({ s, loc, d }) => ({
        id: `ebay-${s.itemId}`,
        source: 'ebay' as const,
        title: s.title,
        price: num(s.price),
        bid: num(s.currentBidPrice),
        auction: s.buyingOptions?.includes('AUCTION') ?? false,
        image: s.thumbnailImages?.[0]?.imageUrl ?? s.image?.imageUrl ?? null,
        url: s.itemAffiliateWebUrl ?? s.itemWebUrl,
        location: loc ? [loc.city, loc.stateOrProvince].filter(Boolean).join(', ') || null : null,
        miles: d,
      }))
  } catch {
    return []
  }
}
