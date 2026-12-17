'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LocateFixed, LoaderCircle } from 'lucide-react'
import { ListingCards, type SystemChoice } from '@/components/ncsw/ListingCards'
import { SOURCE_NAMES, type CarQuery, type Listing, type Source } from '@/lib/listings/types'

// Where to look (nationwide, or within a range of a ZIP), then one tab per kind of
// seller. Each tab has its own count, filters, sort and view below it; the tabs sit
// above all of that, never on the same line. Each source is asked on its own, so its
// cards appear as soon as it answers. Under each tab, buttons open the same search on
// the sites whose listings we can't show here.

const SOURCES: Source[] = ['autolist', 'bat', 'carsandbids', 'craigslist', 'facebook']
// Paid per search (Cars & Bids through Apify, Facebook through ScrapeCreators): asked only
// when someone opens that tab, never on page load, and only under the site's daily cap
const PAID: Source[] = ['carsandbids', 'facebook']
const isPaid = (s: Source) => PAID.includes(s)
// Where to send people when today's paid searches are used up
const ownSearch = (s: Source, car: CarQuery) => {
  const words = encodeURIComponent(`${car.year} ${car.make} ${car.model}`)
  return s === 'carsandbids' ? `https://carsandbids.com/search?q=${words}` : `https://www.facebook.com/marketplace/search/?query=${words}`
}

// One tab per platform, the names people know, with All first. Whether the seller is a
// dealer, a private owner or an auction is a filter (Seller) inside every tab.
type Tab = 'all' | Source
const TABS: { key: Tab; label: string; sources: Source[]; note: string }[] = [
  { key: 'all', label: 'All', sources: SOURCES, note: 'Every listing we found, from all five sites. Use Seller in the filters for dealer, private seller or auction.' },
  { key: 'autolist', label: 'Autolist', sources: ['autolist'], note: 'Cars on dealer lots, from Autolist.' },
  { key: 'bat', label: 'Bring a Trailer', sources: ['bat'], note: 'Live Bring a Trailer auctions. They ship nationwide, so every search shows all of them.' },
  { key: 'carsandbids', label: 'Cars & Bids', sources: ['carsandbids'], note: 'Live Cars & Bids auctions. They ship nationwide, so every search shows all of them.' },
  { key: 'craigslist', label: 'Craigslist', sources: ['craigslist'], note: 'Cars sold by their owners on Craigslist.' },
  { key: 'facebook', label: 'Facebook Marketplace', sources: ['facebook'], note: 'Cars listed on Facebook Marketplace, mostly by their owners.' },
]

const slug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

type Area = { zip: string; radius: number } | null

// The same search, already filled in, on sites whose listings we can't show here
function elsewhere(tab: Tab, car: CarQuery, area: Area) {
  if (tab !== 'all') return []
  const y = String(car.year)
  const mk = slug(car.make)
  const md = slug(car.model)
  const words = `${y} ${car.make} ${car.model}`
  const near = <T extends Record<string, string>>(a: (x: { zip: string; radius: number }) => T, none: Record<string, string> = {}) =>
    area ? a(area) : none
  const at = new URLSearchParams({ startYear: y, endYear: y, ...near((a) => ({ zip: a.zip, searchRadius: String(a.radius) }), { searchRadius: '0' }) })
  const cc = new URLSearchParams({ 'makes[]': mk, 'models[]': `${mk}-${md}`, year_min: y, year_max: y, stock_type: 'used', ...near((a) => ({ zip: a.zip, maximum_distance: String(a.radius) }), { maximum_distance: 'all' }) })
  const ou = new URLSearchParams({ q: words, ...near((a) => ({ zipcode: a.zip, radius: String(a.radius) })) })
  const ats = new URLSearchParams({ make: mk, model: md, minyear: y, maxyear: y, ...near((a) => ({ zip: a.zip, radius: String(a.radius) }), { radius: 'any' }) })
  return [
    { name: 'Autotrader', url: `https://www.autotrader.com/cars-for-sale/used-cars/${mk}/${md}?${at}` },
    { name: 'Cars.com', url: `https://www.cars.com/shopping/results/?${cc}` },
    { name: 'Hemmings', url: `https://www.hemmings.com/classifieds/cars-for-sale/${mk}/${md}` },
    { name: 'OfferUp', url: `https://offerup.com/search?${ou}` },
    { name: 'AutoTempest', url: `https://www.autotempest.com/results?${ats}` },
  ]
}

const RADII = [25, 50, 100, 250, 500]
// Private sellers are local: with no ZIP entered they are searched around where the
// visitor is (from their internet address), or around the shop if that is unknown
const SHOP_ZIP = '44113'
type Status = 'idle' | 'checking' | 'done' | 'failed' | 'capped'

export function ListingsSearch({ car, systems }: { car: CarQuery; systems: SystemChoice[] }) {
  const [zip, setZip] = useState('')
  const [radius, setRadius] = useState(100)
  const [area, setArea] = useState<Area>(null)
  const [tab, setTab] = useState<Tab>('autolist')
  const [found, setFound] = useState<Partial<Record<Source, Listing[]>>>({})
  const [status, setStatus] = useState<Partial<Record<Source, Status>>>(Object.fromEntries(SOURCES.map((s) => [s, isPaid(s) ? 'idle' : 'checking'])))
  const [zipError, setZipError] = useState(false)
  const run = useRef(0)
  const [home, setHome] = useState<string | null>(null)
  const [locating, setLocating] = useState(false)

  // Where the visitor is, without asking: the ZIP of their internet address
  useEffect(() => {
    fetch('/api/where')
      .then((r) => r.json())
      .then((d: { zip: string | null }) => {
        const z = d.zip ?? SHOP_ZIP
        setHome(z)
        setZip((cur) => cur || z)
      })
      .catch(() => setHome(SHOP_ZIP))
  }, [])

  // "Near me": the browser's own location, after the visitor allows it
  const nearMe = () => {
    if (!navigator.geolocation) return setArea({ zip: zip || home || SHOP_ZIP, radius })
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetch(`/api/where?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`)
          .then((r) => r.json())
          .then((d: { zip: string | null }) => {
            const z = d.zip ?? zip ?? home ?? SHOP_ZIP
            setZip(z)
            setArea({ zip: z, radius })
          })
          .finally(() => setLocating(false))
      },
      () => {
        setLocating(false)
        setArea({ zip: zip || home || SHOP_ZIP, radius })
      },
      { timeout: 10000, maximumAge: 600000 },
    )
  }

  // Craigslist and Facebook are local: without a ZIP they are not asked
  const local = (s: Source) => s === 'craigslist' || s === 'facebook'

  const ask = (source: Source, id: number, where: string) => {
    setStatus((st) => ({ ...st, [source]: 'checking' }))
    const q = new URLSearchParams({
      source,
      year: String(car.year),
      make: car.make,
      model: car.model,
      ...(car.trim ? { trim: car.trim } : {}),
      ...(area ? { zip: area.zip, radius: String(area.radius) } : local(source) ? { zip: where, radius: '100' } : {}),
    })
    fetch(`/api/listings?${q}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { items: Listing[]; capped?: boolean }) => {
        if (run.current !== id) return
        setFound((f) => ({ ...f, [source]: d.items }))
        setStatus((st) => ({ ...st, [source]: d.capped ? 'capped' : 'done' }))
      })
      .catch(() => run.current === id && setStatus((st) => ({ ...st, [source]: 'failed' })))
  }

  // The free sources on load; the paid ones wait for their tab
  useEffect(() => {
    if (!home) return
    const id = ++run.current
    setStatus(Object.fromEntries(SOURCES.map((s) => [s, isPaid(s) ? 'idle' : 'checking'])))
    setFound({})
    for (const source of SOURCES) if (!isPaid(source)) ask(source, id, home)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area, home, car.year, car.make, car.model, car.trim])

  useEffect(() => {
    if (!home || tab === 'all' || !isPaid(tab) || status[tab] !== 'idle') return
    ask(tab, run.current, home)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, home, status])

  const current = TABS.find((t) => t.key === tab)!
  const itemsOf = (t: (typeof TABS)[number]) => t.sources.flatMap((s) => found[s] ?? [])
  const checkingOf = (t: (typeof TABS)[number]) => t.sources.filter((s) => status[s] === 'checking')
  const items = itemsOf(current)
  const checking = checkingOf(current)
  const needsZip = false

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
            <Button type="button" variant={area ? 'outline' : 'default'} className="border-[1.5px] border-foreground" onClick={() => setArea(null)} aria-pressed={!area}>
              Nationwide
            </Button>
            <Button type="submit" variant={area ? 'default' : 'outline'} className="-ml-[1.5px] border-[1.5px] border-foreground" aria-pressed={!!area}>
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
        <div>
          <span className="mb-2 block text-label text-muted-foreground">of ZIP</span>
          <span className="relative block">
            <Input
              aria-label="ZIP"
              value={zip}
              onChange={(e) => setZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
              inputMode="numeric"
              placeholder="Your ZIP"
              aria-invalid={zipError}
              className="h-9 w-32 border-[1.5px] border-foreground pr-9 font-mono"
            />
            <button
              type="button"
              onClick={nearMe}
              title="Use my current location"
              aria-label="Use my current location"
              className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              {locating ? <LoaderCircle className="size-4 animate-spin" /> : <LocateFixed className="size-4" />}
            </button>
          </span>
        </div>
        <Button type="submit" className="border-[1.5px] border-foreground">
          Search
        </Button>
        <p className="w-full font-mono text-caption text-muted-foreground" aria-live="polite">
          {zipError ? 'That ZIP needs five digits.' : area ? `Cars within ${area.radius} miles of ${area.zip}.` : ''}
        </p>
      </form>

      {/* Seller tabs: above the toolbar and filters, which belong to the tab */}
      <div role="tablist" aria-label="Listing site" className="mt-8 flex overflow-x-auto whitespace-nowrap border-b-[1.5px] border-foreground">
        {TABS.map((t) => {
          const on = t.key === tab
          const n = itemsOf(t).length
          const busy = checkingOf(t).length > 0
          const waits = false
          return (
            <button
              key={t.key}
              role="tab"
              aria-selected={on}
              aria-controls={`tab-${t.key}`}
              onClick={() => setTab(t.key)}
              className={`-mb-[1.5px] flex items-baseline gap-2 border-[1.5px] px-4 py-3 text-row-head ${
                on ? 'border-foreground border-b-background bg-background text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {t.label}
              <span className="font-mono text-data">{waits ? 'ZIP' : busy && !n ? '…' : t.key !== 'all' && status[t.key] === 'idle' ? '' : n}</span>
            </button>
          )
        })}
      </div>

      <div role="tabpanel" id={`tab-${tab}`} className="pt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-gutter gap-y-2">
          <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-link">
            <span className="text-label text-muted-foreground">Also search</span>
            {elsewhere(tab, car, area).map((l) => (
              <a key={l.name} href={l.url} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted">
                {l.name} ↗
              </a>
            ))}
          </p>
        </div>
        {checking.length > 0 && (
          <p className="mt-2 font-mono text-caption text-muted-foreground">Checking {checking.map((s) => SOURCE_NAMES[s]).join(', ')}…</p>
        )}

        <div className="mt-4">
          {tab !== 'all' && status[tab] === 'capped' ? (
            <p className="text-reason text-foreground">
              We&apos;ve reached today&apos;s limit for searching {current.label} from here.{' '}
              <a href={ownSearch(tab, car)} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted">
                See this search on {current.label} ↗
              </a>
            </p>
          ) : needsZip ? (
            <p className="text-reason text-foreground">Private sellers are local. Enter your ZIP and range above, then search.</p>
          ) : items.length ? (
            <ListingCards key={`${tab}-${area?.zip ?? 'us'}`} items={items} systems={systems} trim={car.trim} heading={`${car.year} ${car.make} ${car.model}`} />
          ) : checking.length ? null : (
            <p className="text-reason text-muted-foreground">
              No {car.year} {car.make} {car.model} on {current.key === 'all' ? 'any of these sites' : current.label} {area ? `within ${area.radius} miles of ${area.zip}` : 'right now'}.
              {area && tab !== 'bat' && tab !== 'carsandbids' ? ' Try a wider range.' : ''}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
