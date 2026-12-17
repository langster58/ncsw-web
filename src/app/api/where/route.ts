import { NextResponse, type NextRequest } from 'next/server'
import zips from '@/data/zip-centroids.json'
import { isZip, miles } from '@/lib/listings/geo'

// Where the visitor is, as a ZIP. With ?lat=&lng= (the browser's own location, after
// the visitor allows it) it is the nearest ZIP to that point; without, it is the ZIP
// Vercel reads from the visitor's internet address, which needs no permission.

const Z = zips as unknown as Record<string, [number, number]>

function nearest(p: [number, number]) {
  let best = ''
  let d = Infinity
  for (const [zip, pt] of Object.entries(Z)) {
    if (Math.abs(pt[0] - p[0]) > 1 || Math.abs(pt[1] - p[1]) > 1.5) continue
    const m = miles(p, pt)
    if (m < d) {
      d = m
      best = zip
    }
  }
  return best || null
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams
  const lat = Number(q.get('lat'))
  const lng = Number(q.get('lng'))
  if (q.get('lat') && Number.isFinite(lat) && Number.isFinite(lng)) {
    return NextResponse.json({ zip: nearest([lat, lng]), how: 'browser' })
  }
  const h = req.headers
  const postal = h.get('x-vercel-ip-postal-code') ?? ''
  if (isZip(postal)) return NextResponse.json({ zip: postal, how: 'ip' })
  const ilat = Number(h.get('x-vercel-ip-latitude'))
  const ilng = Number(h.get('x-vercel-ip-longitude'))
  if (h.get('x-vercel-ip-latitude') && Number.isFinite(ilat) && Number.isFinite(ilng)) {
    return NextResponse.json({ zip: nearest([ilat, ilng]), how: 'ip' })
  }
  return NextResponse.json({ zip: null, how: null })
}
