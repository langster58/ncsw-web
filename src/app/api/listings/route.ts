import { NextResponse, type NextRequest } from 'next/server'
import { autolistListings } from '@/lib/listings/autolist'
import { batListings } from '@/lib/listings/bat'
import { craigslistListings } from '@/lib/listings/craigslist'
import { facebookListings } from '@/lib/listings/facebook'
import { carsAndBidsListings } from '@/lib/listings/carsandbids'

// a fresh Cars & Bids search runs an Apify collector, up to about 80 seconds
export const maxDuration = 90
import { underCap } from '@/lib/listings/budget'
import { fitListings } from '@/lib/listings/fit'
import { isZip } from '@/lib/listings/geo'
import type { Area, CarQuery, Listing, Source } from '@/lib/listings/types'

// Cars for sale from one source, for one year, make and model, nationwide or within a
// radius of a ZIP. The for-sale page calls this once per source so each source's cards
// appear as soon as that source answers. Each source keeps its own saved copy (Autolist
// an hour, Bring a Trailer a day), so repeat searches cost nothing.

const RADII = [25, 50, 100, 250, 500]

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams
  const source = q.get('source') as Source | null
  const year = Number(q.get('year'))
  const make = q.get('make')?.trim()
  const model = q.get('model')?.trim()
  if (!source || !year || !make || !model) {
    return NextResponse.json({ error: 'source, year, make and model are required' }, { status: 400 })
  }
  const car: CarQuery = { year, make, model, trim: q.get('trim') }
  const zip = q.get('zip')?.trim() ?? ''
  const radius = Number(q.get('radius'))
  const area: Area = zip && isZip(zip) && RADII.includes(radius) ? { zip, radius } : null

  // Paid sources (Cars & Bids, Facebook) answer only our own pages, never bots, and only
  // while today's spending is under the daily cap; past it the tab links to the site's own search
  if (source === 'carsandbids' || source === 'facebook') {
    const ua = req.headers.get('user-agent') ?? ''
    const site = req.headers.get('sec-fetch-site')
    if (site !== 'same-origin' || /bot|crawl|spider|slurp|preview|headless|curl|wget|python|scrapy/i.test(ua)) {
      return NextResponse.json({ error: 'not available' }, { status: 403 })
    }
    if (!(await underCap())) return NextResponse.json({ source, items: [], capped: true })
  }

  let items: Listing[] = []
  if (source === 'autolist') items = await autolistListings(car, area)
  // Bring a Trailer auctions ship from anywhere, so every search shows all of them
  else if (source === 'bat') items = await batListings(car)
  // Craigslist and Facebook Marketplace are local: they need a ZIP and range
  else if (source === 'craigslist') items = await craigslistListings(car, area)
  else if (source === 'facebook') items = await facebookListings(car, area)
  else if (source === 'carsandbids') items = await carsAndBidsListings(car)
  else return NextResponse.json({ error: 'unknown source' }, { status: 400 })

  // each car matched to our record for its trim: our system prices for that exact car
  items = await fitListings(car, items)

  return NextResponse.json({ source, items })
}
