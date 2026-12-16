// Match each car for sale to our own vehicle record, so its card can carry our system
// prices for that exact car and the factory audio it could have. The listing's own trim
// and body come first; when they do not settle it, the VIN goes to NHTSA's free decoder
// (vpic.nhtsa.dot.gov), which reads the trim code and body from the VIN itself. Factory
// audio is not in the VIN, so where a trim could have more than one factory system the
// card names them all and the owner checks.

import { fetchAudioOptions, fetchVehicleRows, vehicleVariant, type Vehicle } from '@/lib/packages'
import { systemChoices, systemsForVehicle } from '@/lib/vehicle-systems'
import type { CarQuery, Fit, Listing } from './types'

const norm = (s?: string | null) => (s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')

// NHTSA body classes and listing body names, reduced to the words our records use
function bodyKey(s?: string | null) {
  const b = (s ?? '').toLowerCase()
  if (/convertible|cabriolet|roadster/.test(b)) return 'convertible'
  if (/coupe/.test(b)) return 'coupe'
  if (/hatch/.test(b)) return 'hatchback'
  if (/wagon/.test(b)) return 'wagon'
  if (/sedan|saloon/.test(b)) return 'sedan'
  if (/minivan|van/.test(b)) return 'van'
  if (/pickup|truck/.test(b)) return 'pickup'
  if (/suv|sport utility|crossover|mpv/.test(b)) return 'suv'
  return b ? b : null
}

// Truck cabs by size, whatever the maker calls them
function cabKey(s?: string | null) {
  const c = (s ?? '').toLowerCase()
  if (!c) return null
  if (/crew|crewmax|mega/.test(c)) return 'crew'
  if (/supercab|extended|double|quad|access|king|club/.test(c)) return 'extended'
  if (/regular|standard|single/.test(c)) return 'regular'
  return null
}

// "2LT", "1SS", "LT" all name the LT/SS rows: GM and others prefix a package number
const trimMatches = (rowTrim: string | null, t?: string | null) => {
  const r = norm(rowTrim)
  const x = norm(t)
  if (!r || !x) return false
  if (x === r || x.replace(/^\d+/, '') === r || x.replace(/\d+$/, '') === r) return true
  // "SR5 V6", "XLT 4WD": the listing adds the engine or drive to the trim name
  return x.startsWith(r) && /^(v6|v8|v10|i4|i6|4cyl|6cyl|4wd|2wd|awd|fwd|rwd|4x4|4x2|hybrid|diesel|turbo)+$/.test(x.slice(r.length))
}

// Narrow by trim, then body, then cab; a match is a single record left standing
function pick(rows: Vehicle[], trim?: string | null, body?: string | null, cab?: string | null): Vehicle | null {
  // an exact trim name wins over a looser one ("SR5" is not "SR")
  const exact = rows.filter((r) => norm(r.trim) && norm(r.trim) === norm(trim))
  let left = exact.length ? exact : rows.filter((r) => trimMatches(r.trim, trim))
  const bk = bodyKey(body)
  if (left.length > 1 && bk) {
    const b = left.filter((r) => bodyKey(r.body_style) === bk)
    if (b.length) left = b
  }
  const ck = cabKey(cab)
  if (left.length > 1 && ck) {
    // Toyota's and Nissan's "Double Cab" is their four-door, so it is the crew cab
    // wherever the model has no cab actually called crew
    const hasCrew = rows.some((r) => cabKey(r.cab_type_name) === 'crew')
    const rowCab = (r: Vehicle) => (!hasCrew && /double/i.test(r.cab_type_name ?? '') ? 'crew' : cabKey(r.cab_type_name))
    left = left.filter((r) => rowCab(r) === ck)
  }
  return left.length === 1 ? left[0] : null
}

type Decoded = { VIN: string; Trim?: string; Series?: string; BodyClass?: string; BodyCabType?: string }

// A VIN decodes the same forever, so each server keeps what it has decoded
const decodedCache = new Map<string, Decoded>()
const MAX_DECODE = 150

async function decode(vins: string[]): Promise<Map<string, Decoded>> {
  const todo = vins.filter((v) => !decodedCache.has(v)).slice(0, MAX_DECODE)
  const batches = Array.from({ length: Math.ceil(todo.length / 50) }, (_, i) => todo.slice(i * 50, i * 50 + 50))
  await Promise.all(
    batches.map(async (batch) => {
      try {
        const res = await fetch('https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVINValuesBatch/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ format: 'json', data: batch.join(';') }),
          signal: AbortSignal.timeout(6000),
        })
        if (!res.ok) return
        const data = (await res.json()) as { Results?: Decoded[] }
        for (const r of data.Results ?? []) decodedCache.set(r.VIN, r)
      } catch {
        // a slow or failed decode leaves those cars on the page-wide price range
      }
    }),
  )
  return new Map(vins.filter((v) => decodedCache.has(v)).map((v) => [v, decodedCache.get(v)!]))
}

export async function fitListings(car: CarQuery, items: Listing[]): Promise<Listing[]> {
  if (!items.length) return items
  const rows = await fetchVehicleRows(String(car.year), car.make, car.model).catch(() => [] as Vehicle[])
  if (!rows.length) return items

  const matched = new Map<string, { row: Vehicle; by: Fit['by'] }>()
  const unsettled: string[] = []
  // Private sellers give no trim field, only a title: "2013 Chevrolet Camaro 2LT RS Convertible"
  const trims = [...new Set(rows.map((r) => r.trim).filter((t): t is string => !!t))].sort((a, b) => b.length - a.length)
  const fromTitle = (title: string) => {
    const words = title.split(/[^A-Za-z0-9/-]+/)
    const trim = trims.find((t) => words.some((w) => trimMatches(t, w)))
    const body = /convertible|cabrio|roadster/i.test(title) ? 'convertible' : /coupe/i.test(title) ? 'coupe' : /sedan/i.test(title) ? 'sedan' : null
    const cab = /crew|crewmax|supercrew/i.test(title) ? 'crew' : /double cab|extended|supercab|quad cab|access cab|king cab/i.test(title) ? 'extended' : /regular cab/i.test(title) ? 'regular' : null
    return { trim, body, cab }
  }

  for (const it of items) {
    const t = it.facts?.trim ? null : fromTitle(it.title)
    const row = t ? pick(rows, t.trim, t.body, t.cab) : pick(rows, it.facts?.trim, it.facts?.body, it.facts?.cab)
    if (row) matched.set(it.id, { row, by: 'listing' })
    else if (it.vin) unsettled.push(it.vin)
  }
  if (unsettled.length) {
    const decoded = await decode(unsettled)
    for (const it of items) {
      if (matched.has(it.id) || !it.vin) continue
      const d = decoded.get(it.vin)
      const row = d && (pick(rows, d.Trim, d.BodyClass, d.BodyCabType) ?? pick(rows, d.Series, d.BodyClass, d.BodyCabType))
      if (row) matched.set(it.id, { row, by: 'vin' })
    }
  }

  // Our prices and the factory audio, once per vehicle record
  const ids = [...new Set([...matched.values()].map((m) => m.row.vehicle_id))]
  const info = new Map(
    await Promise.all(
      ids.map(async (id) => {
        const row = rows.find((r) => r.vehicle_id === id)!
        const [choices, audio] = await Promise.all([
          systemsForVehicle(row).then(systemChoices).catch(() => []),
          fetchAudioOptions(id).catch(() => []),
        ])
        const prices = choices.map((c) => c.price)
        return [
          id,
          {
            sysLo: prices.length ? Math.min(...prices) : null,
            sysHi: prices.length ? Math.max(...prices) : null,
            audio: audio.map((a) => a.label ?? a.system_name ?? '').filter(Boolean),
            variant: vehicleVariant(row) || [row.trim, row.body_style].filter(Boolean).join(' '),
            body: row.body_style,
          },
        ] as const
      }),
    ),
  )

  return items.map((it) => {
    const m = matched.get(it.id)
    const i = m && info.get(m.row.vehicle_id)
    if (!m || !i) return it
    const body = i.body && !/truck|suv|crossover/i.test(i.body) ? i.body : null
    const variant = body && !i.variant.includes(body) ? `${i.variant} ${body}` : i.variant
    return { ...it, fit: { vehicleId: m.row.vehicle_id, variant, sysLo: i.sysLo, sysHi: i.sysHi, audio: i.audio, by: m.by } }
  })
}
