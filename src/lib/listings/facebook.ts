// Cars for sale on Facebook Marketplace near a ZIP, through ScrapeCreators' Marketplace
// search (api.scrapecreators.com, 1 credit per search). Marketplace is local, so there is
// no nationwide search. Needs SCRAPECREATORS_API_KEY in the environment; without it this
// source returns nothing and the page shows only the Open Facebook Marketplace button.
// Each car + region search is saved for an hour, so repeat visits cost nothing.

import { miles, placePoint, zipPoint } from './geo'
import type { Area, CarQuery, Listing } from './types'

type Raw = Record<string, unknown>

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)
const num = (v: unknown) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v.replace(/[^\d.]/g, '')) : NaN
  return Number.isFinite(n) && n > 0 ? n : null
}
const dig = (o: unknown, ...path: string[]): unknown =>
  path.reduce<unknown>((a, k) => (a && typeof a === 'object' ? (a as Raw)[k] : undefined), o)

export async function facebookListings(car: CarQuery, area: Area): Promise<Listing[]> {
  const key = process.env.SCRAPECREATORS_API_KEY
  if (!key || !area) return []
  const here = zipPoint(area.zip)
  if (!here) return []
  const q = new URLSearchParams({
    query: `${car.year} ${car.make} ${car.model}`,
    // One search covers 500 miles around a point rounded to the whole degree, so everyone
    // in a region shares one saved search; each visitor's own range is applied below
    lat: here[0].toFixed(0),
    lng: here[1].toFixed(0),
    radius_km: String(Math.round(500 * 1.609)),
    category: 'vehicles',
  })
  try {
    const res = await fetch(`https://api.scrapecreators.com/v1/facebook/marketplace/search?${q}`, {
      headers: { 'x-api-key': key },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(20000),
    })
    if (!res.ok) return []
    const body = (await res.json()) as { listings?: Raw[] }
    const year = String(car.year)
    const model = car.model.toLowerCase()
    return (body.listings ?? [])
      .map((l): Listing | null => {
        const id = str(l.id) ?? String(l.id ?? '')
        const title = str(l.title) ?? str(l.marketplace_listing_title) ?? str(l.custom_title) ?? ''
        if (!id || !title.includes(year) || !title.toLowerCase().includes(model)) return null
        const lat = num(dig(l, 'location', 'latitude')) ?? num(dig(l, 'location', 'lat'))
        const lng = Number(dig(l, 'location', 'longitude') ?? dig(l, 'location', 'lng'))
        const place =
          str(dig(l, 'location', 'reverse_geocode', 'city_page', 'display_name')) ??
          [str(dig(l, 'location', 'city')), str(dig(l, 'location', 'state'))].filter(Boolean).join(', ') ??
          null
        if (l.is_sold === true || l.is_pending === true || l.is_hidden === true) return null
        const image =
          str(dig(l, 'primary_photo', 'url')) ??
          str(dig(l, 'primary_listing_photo', 'image', 'uri')) ??
          str(dig(l, 'primary_photo', 'uri')) ??
          str(l.image) ??
          str(dig(l, 'photos', '0', 'uri')) ??
          null
        return {
          id: `facebook-${id}`,
          source: 'facebook',
          title,
          price: num(dig(l, 'price', 'amount')) ?? num(l.price),
          bid: null,
          auction: false,
          image,
          url: str(l.url) ?? `https://www.facebook.com/marketplace/item/${id}/`,
          location: place || null,
          // its coordinates when given, else the town's centre
          miles: (() => {
            const pt: [number, number] | null = lat != null && Number.isFinite(lng) ? [lat, lng] : placePoint(place || null)
            return pt ? Math.round(miles(here, pt)) : null
          })(),
          facts: {
            mileage: num(dig(l, 'custom_sub_titles_with_rendering_flags', '0', 'subtitle')),
            listedAt: typeof l.creation_time === 'string' && !Number.isNaN(Date.parse(l.creation_time)) ? Date.parse(l.creation_time) : null,
          },
        }
      })
      .filter((x): x is Listing => x != null)
      .filter((x) => x.miles != null && x.miles <= area.radius)
  } catch {
    return []
  }
}
