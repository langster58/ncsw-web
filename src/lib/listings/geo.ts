// Distance between ZIP codes, from the Census Bureau's ZIP centroid table (2024
// Gazetteer, ZCTA file). Sources that only give the first three digits of a ZIP
// (eBay shows "441**") are placed at the average of that prefix's ZIPs, so their
// distance is approximate, usually within 20-30 miles.

import zips from '@/data/zip-centroids.json'
import zip3 from '@/data/zip3-centroids.json'
import places from '@/data/place-centroids.json'

const Z = zips as unknown as Record<string, [number, number]>
const Z3 = zip3 as unknown as Record<string, [number, number]>

export function zipPoint(zip: string): [number, number] | null {
  const z = zip.trim()
  if (/^\d{5}$/.test(z)) return Z[z] ?? Z3[z.slice(0, 3)] ?? null
  if (/^\d{3}/.test(z)) return Z3[z.slice(0, 3)] ?? null
  return null
}

const P = places as unknown as Record<string, [number, number]>

/** A town as "City, ST" (Census 2024 place centroids), for sources that give only the town. */
export function placePoint(place: string | null): [number, number] | null {
  if (!place) return null
  const m = place.trim().toLowerCase().match(/^(.+?),\s*([a-z]{2})$/)
  return m ? (P[`${m[1].replace(/^(saint|st\.?) /, 'st. ')}, ${m[2]}`] ?? P[`${m[1]}, ${m[2]}`] ?? null) : null
}

export function isZip(zip: string) {
  return /^\d{5}$/.test(zip.trim()) && zipPoint(zip) != null
}

/** Miles between two points (great-circle). */
export function miles(a: [number, number], b: [number, number]) {
  const r = (d: number) => (d * Math.PI) / 180
  const [la1, lo1] = a
  const [la2, lo2] = b
  const h = Math.sin(r(la2 - la1) / 2) ** 2 + Math.cos(r(la1)) * Math.cos(r(la2)) * Math.sin(r(lo2 - lo1) / 2) ** 2
  return 3958.8 * 2 * Math.asin(Math.sqrt(h))
}
