'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EbayBuildList, type SystemChoice } from '@/components/ncsw/EbayBuildList'
import { SOURCE_NAMES, type CarQuery, type Listing, type Source } from '@/lib/listings/types'

// Where to look: nationwide, or within a range of a ZIP. Each source is asked on its
// own, so its cards appear as soon as it answers; a line says which are still being
// checked. The first nationwide eBay results arrive with the page, so it never opens empty.

const SOURCES: Source[] = ['ebay', 'bat']
const RADII = [25, 50, 100, 250, 500]
type Status = 'checking' | 'done' | 'failed'

export function ListingsSearch({
  car,
  initial,
  systems,
}: {
  car: CarQuery
  initial: Listing[]
  systems: SystemChoice[]
}) {
  const [zip, setZip] = useState('')
  const [radius, setRadius] = useState(100)
  const [area, setArea] = useState<{ zip: string; radius: number } | null>(null)
  const [found, setFound] = useState<Partial<Record<Source, Listing[]>>>({ ebay: initial })
  const [status, setStatus] = useState<Partial<Record<Source, Status>>>({ ebay: 'done', bat: 'checking' })
  const [zipError, setZipError] = useState(false)
  const run = useRef(0)

  useEffect(() => {
    const id = ++run.current
    const skipEbay = area == null && run.current === 1 // nationwide eBay came with the page
    const todo = SOURCES.filter((s) => !(s === 'ebay' && skipEbay))
    setStatus((st) => ({ ...st, ...Object.fromEntries(todo.map((s) => [s, 'checking'])) }))
    if (!skipEbay) setFound({})
    for (const source of todo) {
      const q = new URLSearchParams({
        source,
        year: String(car.year),
        make: car.make,
        model: car.model,
        ...(car.trim ? { trim: car.trim } : {}),
        ...(area ? { zip: area.zip, radius: String(area.radius) } : {}),
      })
      fetch(`/api/listings?${q}`)
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((d: { items: Listing[] }) => {
          if (run.current !== id) return
          setFound((f) => ({ ...f, [source]: d.items }))
          setStatus((st) => ({ ...st, [source]: 'done' }))
        })
        .catch(() => run.current === id && setStatus((st) => ({ ...st, [source]: 'failed' })))
    }
  }, [area, car.year, car.make, car.model, car.trim])

  const items = SOURCES.flatMap((s) => found[s] ?? [])
  const checking = SOURCES.filter((s) => status[s] === 'checking')

  const search = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\d{5}$/.test(zip.trim())) return setZipError(true)
    setZipError(false)
    setArea({ zip: zip.trim(), radius })
  }

  return (
    <div>
      <form onSubmit={search} className="flex flex-wrap items-end gap-x-gutter gap-y-3 border-t border-border pt-4">
        <div>
          <p className="mb-2 text-label text-muted-foreground">Where to look</p>
          <div className="flex">
            <Button
              type="button"
              variant={area ? 'outline' : 'default'}
              className="border-[1.5px] border-foreground"
              onClick={() => setArea(null)}
              aria-pressed={!area}
            >
              Nationwide
            </Button>
            <Button
              type="submit"
              variant={area ? 'default' : 'outline'}
              className="-ml-[1.5px] border-[1.5px] border-foreground"
              aria-pressed={!!area}
            >
              Near me
            </Button>
          </div>
        </div>
        <label className="block">
          <span className="mb-2 block text-label text-muted-foreground">Within</span>
          <select
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="h-9 border-[1.5px] border-foreground bg-background px-2 font-mono text-data text-foreground"
          >
            {RADII.map((r) => (
              <option key={r} value={r}>
                {r} miles
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-2 block text-label text-muted-foreground">of ZIP</span>
          <Input
            value={zip}
            onChange={(e) => setZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
            inputMode="numeric"
            placeholder="44113"
            aria-invalid={zipError}
            className="h-9 w-28 border-[1.5px] border-foreground font-mono"
          />
        </label>
        <Button type="submit" className="border-[1.5px] border-foreground">
          Search
        </Button>
        <p className="w-full font-mono text-caption text-muted-foreground" aria-live="polite">
          {zipError
            ? 'That ZIP needs five digits.'
            : checking.length
              ? `Checking ${checking.map((s) => SOURCE_NAMES[s]).join(', ')}…`
              : area
                ? `Cars within ${area.radius} miles of ${area.zip}. Auctions that ship nationwide show under Nationwide.`
                : 'Cars listed anywhere in the US.'}
        </p>
      </form>

      <div className="mt-6">
        {items.length ? (
          <EbayBuildList items={items} systems={systems} trim={car.trim} />
        ) : checking.length ? null : (
          <p className="text-reason text-muted-foreground">
            No {car.year} {car.make} {car.model} is listed {area ? `within ${area.radius} miles of ${area.zip}` : 'right now'}.
            {area ? ' Try a wider range or Nationwide.' : ' Check back soon.'}
          </p>
        )}
      </div>
    </div>
  )
}
