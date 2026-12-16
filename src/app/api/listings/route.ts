import { NextResponse, type NextRequest } from 'next/server'
import { autolistListings } from '@/lib/listings/autolist'
import { batListings } from '@/lib/listings/bat'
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

  let items: Listing[] = []
  // Bring a Trailer auctions ship from anywhere, so they show only in a nationwide search
  if (source === 'autolist') items = await autolistListings(car, area)
  else if (source === 'bat') items = area ? [] : await batListings(car)
  else return NextResponse.json({ error: 'unknown source' }, { status: 400 })

  // each car matched to our record for its trim: our system prices for that exact car
  items = await fitListings(car, items)

  return NextResponse.json({ source, items })
}
