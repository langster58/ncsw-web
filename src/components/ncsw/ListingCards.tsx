'use client'

import { useMemo, useState } from 'react'
import { LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import Link from 'next/link'
import { SOURCE_NAMES, type Listing } from '@/lib/listings/types'

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`
const num = (n: number) => Math.round(n).toLocaleString('en-US')

export type SystemChoice = { id: string; name: string; price: number }
type View = 'table' | 'grid'

// The cars for sale, two views (table rows or photo cards), a sort, and a filter pane
// that folds away to one icon. The pane offers a filter for every fact the sources give
// about the cars listed now; a filter shows only when the cars differ on it. Each car
// shows its price, our system price range for this car, and the total range (car +
// system); the link opens the listing in a new tab. Listing photos are the sellers', so
// they crop to fill their frame (our own imagery never crops; these are not ours).

// Multi-choice filters: one per fact that has a handful of values
const GROUPS: { key: string; label: string; get: (it: Listing) => string | null | undefined }[] = [
  { key: 'trim', label: 'Trim', get: (it) => it.facts?.trim },
  { key: 'body', label: 'Body', get: (it) => it.facts?.body },
  { key: 'drive', label: 'Drive', get: (it) => it.facts?.drive },
  { key: 'transmission', label: 'Transmission', get: (it) => it.facts?.transmission },
  { key: 'engine', label: 'Engine', get: (it) => it.facts?.engine },
  { key: 'fuel', label: 'Fuel', get: (it) => it.facts?.fuel },
  { key: 'exterior', label: 'Exterior color', get: (it) => it.facts?.exterior },
  { key: 'interior', label: 'Interior color', get: (it) => it.facts?.interior },
  { key: 'audio', label: 'Factory audio', get: (it) => audioText(it) },
  { key: 'deal', label: 'Price rating', get: (it) => it.facts?.deal },
  { key: 'seller', label: 'Seller', get: (it) => (it.auction ? 'Auction' : it.source === 'autolist' ? 'Dealer' : 'Private seller') },
  { key: 'source', label: 'Listed on', get: (it) => SOURCE_NAMES[it.source] },
  { key: 'state', label: 'State', get: (it) => it.facts?.state },
]

// "Boston Acoustics or standard"; the unbranded factory system is called Base in our records
const audioText = (it: Listing) =>
  it.fit?.audio.length ? it.fit.audio.map((a) => (a === 'Base' ? 'standard' : a)).join(' or ') : null

const DEAL_RANK: Record<string, number> = { 'Great Deal': 0, 'Good Deal': 1, 'Fair Deal': 2, 'High Price': 3, Overpriced: 4 }

const SORTS = {
  match: 'Best match',
  priceUp: 'Price: low to high',
  priceDown: 'Price: high to low',
  totalUp: 'Total with system: lowest first',
  milesUp: 'Odometer: lowest first',
  near: 'Distance: nearest first',
  newest: 'Newest listed',
  deal: 'Price rating: best first',
  owners: 'Fewest owners',
  ending: 'Ending soonest',
} as const
type Sort = keyof typeof SORTS

const OWNERS = [
  ['any', 'Any'],
  ['1', 'One owner'],
  ['2', 'Up to 2'],
  ['3', 'Up to 3'],
] as const
const ACCIDENTS = [
  ['any', 'Any'],
  ['0', 'None reported'],
  ['1', 'Up to 1'],
] as const
const LISTED = [
  ['any', 'Any time'],
  ['3', 'Last 3 days'],
  ['7', 'Last 7 days'],
  ['30', 'Last 30 days'],
] as const

// "ends in 2d 4h" for an auction
const endsIn = (end: number) => {
  const s = end - Date.now() / 1000
  if (s <= 0) return 'ended'
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  return `ends in ${d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`}`
}

const span = (lo: number, hi: number, step: number) => [Math.floor(lo / step) * step, Math.ceil(hi / step) * step] as const

export function ListingCards({
  items,
  systems,
  heading,
}: {
  items: Listing[]
  systems: SystemChoice[]
  heading: string
  trim?: string | null
}) {
  const carPrice = (it: Listing) => (it.auction && it.bid != null ? it.bid : it.price)
  const prices = items.map(carPrice).filter((n): n is number => n != null)
  const [pLo, pHi] = prices.length ? span(Math.min(...prices), Math.max(...prices), 500) : [0, 0]
  const odo = items.map((i) => i.facts?.mileage).filter((n): n is number => n != null)
  const [mLo, mHi] = odo.length ? span(Math.min(...odo), Math.max(...odo), 1000) : [0, 0]

  const [view, setView] = useState<View>('table')
  const [open, setOpen] = useState(true)
  const [sort, setSort] = useState<Sort>('match')
  // null = the full span of whatever cars are listed now (the list changes as sources answer)
  const [priceSel, setPrice] = useState<[number, number] | null>(null)
  const [odoSel, setOdo] = useState<[number, number] | null>(null)
  const priceRange: [number, number] = priceSel ? [Math.max(priceSel[0], pLo), Math.min(priceSel[1], pHi)] : [pLo, pHi]
  const odoRange: [number, number] = odoSel ? [Math.max(odoSel[0], mLo), Math.min(odoSel[1], mHi)] : [mLo, mHi]
  const [picked, setPicked] = useState<Record<string, string[]>>({})
  const [owners, setOwners] = useState('any')
  const [accidents, setAccidents] = useState('any')
  const [listed, setListed] = useState('any')
  const [clean, setClean] = useState({ frame: false, salvage: false, drop: false })
  const [mustHave, setMustHave] = useState<string[]>([])
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  const sysPrices = systems.map((s) => s.price)
  const sysLo = sysPrices.length ? Math.min(...sysPrices) : null
  const sysHi = sysPrices.length ? Math.max(...sysPrices) : null
  const range = (a: number, b: number) => (a === b ? usd(a) : `${usd(a)}–${usd(b)}`)
  // A car matched to our record for its trim gets our prices for that exact car;
  // otherwise the range across every version of this model year
  const sysOf = (it: Listing): [number, number] | null =>
    it.fit?.sysLo != null && it.fit.sysHi != null ? [it.fit.sysLo, it.fit.sysHi] : sysLo != null && sysHi != null ? [sysLo, sysHi] : null
  const sysRange = (it: Listing) => {
    const s = sysOf(it)
    return s ? range(s[0], s[1]) : 'n/a'
  }
  const total = (it: Listing) => {
    const p = carPrice(it)
    const s = sysOf(it)
    return p != null && s ? range(p + s[0], p + s[1]) : 'n/a'
  }

  // The values each group can take among the cars listed now, most common first
  const options = useMemo(
    () =>
      GROUPS.map((g) => {
        const counts = new Map<string, number>()
        for (const it of items) {
          const v = g.get(it)
          if (v) counts.set(v, (counts.get(v) ?? 0) + 1)
        }
        return { ...g, values: [...counts.entries()].sort((a, b) => b[1] - a[1]) }
      }).filter((g) => g.values.length > 1),
    [items],
  )
  const features = useMemo(() => {
    const counts = new Map<string, number>()
    for (const it of items) for (const f of it.facts?.features ?? []) counts.set(f, (counts.get(f) ?? 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [items])
  const has = {
    owners: items.some((i) => i.facts?.owners != null),
    accidents: items.some((i) => i.facts?.accidents != null),
    listed: items.some((i) => i.facts?.listedAt != null),
    frame: items.some((i) => i.facts?.frameDamage),
    salvage: items.some((i) => i.facts?.salvage),
    drop: items.some((i) => i.facts?.priceDrop),
    near: items.some((i) => i.miles != null),
    ending: items.some((i) => i.endsAt != null),
  }

  const shown = useMemo(() => {
    const now = Date.now()
    const list = items.filter((it) => {
      const f = it.facts ?? {}
      const p = carPrice(it)
      if (p != null && (p < priceRange[0] || p > priceRange[1])) return false
      if (odoSel && f.mileage != null && (f.mileage < odoRange[0] || f.mileage > odoRange[1])) return false
      for (const g of GROUPS) {
        const want = picked[g.key]
        if (want?.length && !want.includes(g.get(it) ?? '')) return false
      }
      if (owners !== 'any' && (f.owners == null || f.owners > Number(owners))) return false
      if (accidents !== 'any' && (f.accidents == null || f.accidents > Number(accidents))) return false
      if (listed !== 'any' && (f.listedAt == null || now - f.listedAt > Number(listed) * 86400000)) return false
      if (clean.frame && f.frameDamage) return false
      if (clean.salvage && f.salvage) return false
      if (clean.drop && !f.priceDrop) return false
      if (mustHave.some((m) => !f.features?.includes(m))) return false
      return true
    })
    const by = (get: (it: Listing) => number | null | undefined, dir = 1) =>
      list.sort((a, b) => {
        const x = get(a)
        const y = get(b)
        if (x == null) return y == null ? 0 : 1
        if (y == null) return -1
        return (x - y) * dir
      })
    if (sort === 'priceUp') by(carPrice)
    if (sort === 'priceDown') by(carPrice, -1)
    if (sort === 'totalUp') by((it) => { const p = carPrice(it); const s = sysOf(it); return p != null && s ? p + s[0] : null })
    if (sort === 'milesUp') by((it) => it.facts?.mileage)
    if (sort === 'near') by((it) => it.miles)
    if (sort === 'newest') by((it) => it.facts?.listedAt, -1)
    if (sort === 'deal') by((it) => (it.facts?.deal ? (DEAL_RANK[it.facts.deal] ?? 5) : null))
    if (sort === 'owners') by((it) => it.facts?.owners)
    if (sort === 'ending') by((it) => it.endsAt)
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, priceSel, odoSel, pLo, pHi, mLo, mHi, picked, owners, accidents, listed, clean, mustHave, sort])

  const toggle = (key: string, v: string, on: boolean) =>
    setPicked((p) => ({ ...p, [key]: on ? [...(p[key] ?? []), v] : (p[key] ?? []).filter((x) => x !== v) }))
  const active =
    Object.values(picked).some((v) => v.length) ||
    priceSel != null ||
    odoSel != null ||
    owners !== 'any' ||
    accidents !== 'any' ||
    listed !== 'any' ||
    clean.frame ||
    clean.salvage ||
    clean.drop ||
    mustHave.length > 0
  const reset = () => {
    setPrice(null)
    setOdo(null)
    setPicked({})
    setOwners('any')
    setAccidents('any')
    setListed('any')
    setClean({ frame: false, salvage: false, drop: false })
    setMustHave([])
  }

  // Trim · odometer · where it is · where it's listed
  const details = (it: Listing) =>
    [
      it.fit?.variant ?? it.facts?.trim,
      it.facts?.mileage != null ? `${num(it.facts.mileage)} mi` : null,
      it.endsAt ? endsIn(it.endsAt) : null,
      it.miles != null ? `${it.miles} mi away` : it.location,
      SOURCE_NAMES[it.source],
    ]
      .filter(Boolean)
      .join(' · ')

  const section = 'border-b border-border px-4 py-4'
  const legend = 'mb-3 text-label text-muted-foreground'
  const row = 'flex cursor-pointer items-center gap-2'
  const rowText = 'flex-1 text-reason text-foreground'
  const countText = 'font-mono text-data text-muted-foreground'

  const radios = (label: string, value: string, set: (v: string) => void, opts: readonly (readonly [string, string])[]) => (
    <fieldset className={section}>
      <legend className={legend}>{label}</legend>
      <RadioGroup value={value} onValueChange={set} className="gap-2">
        {opts.map(([k, l]) => (
          <label key={k} className={row}>
            <RadioGroupItem value={k} />
            <span className={rowText}>{l}</span>
          </label>
        ))}
      </RadioGroup>
    </fieldset>
  )

  return (
    <div>
      {/* Toolbar: the filter icon, how many cars show, the sort, the view switch */}
      <div className="flex flex-wrap items-center gap-x-gutter gap-y-2 border-y border-border py-2">
        <Button
          variant={open ? 'default' : 'outline'}
          size="icon"
          aria-label={open ? 'Hide filters' : 'Show filters'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="border-[1.5px] border-foreground"
        >
          <SlidersHorizontal />
        </Button>
        <p className="mr-auto font-mono text-data text-foreground">
          {shown.length} of {items.length} cars
        </p>
        <label className="flex items-center gap-2 text-label text-muted-foreground">
          Sort
          <NativeSelect
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="rounded-none border-[1.5px] border-foreground text-reason text-foreground"
          >
            {(Object.keys(SORTS) as Sort[])
              .filter((k) => (k !== 'near' || has.near) && (k !== 'ending' || has.ending))
              .map((k) => (
                <NativeSelectOption key={k} value={k}>
                  {SORTS[k]}
                </NativeSelectOption>
              ))}
          </NativeSelect>
        </label>
        <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as View)} aria-label="View" className="gap-0">
          <ToggleGroupItem
            value="table"
            aria-label="Table view"
            className="border-[1.5px] border-foreground data-[state=on]:bg-foreground data-[state=on]:text-background"
          >
            <List />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="grid"
            aria-label="Grid view"
            className="-ml-[1.5px] border-[1.5px] border-foreground data-[state=on]:bg-foreground data-[state=on]:text-background"
          >
            <LayoutGrid />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="mt-6 flex flex-col gap-gutter md:flex-row md:items-start">
        {open && (
          <aside aria-label="Filters" className="border-[1.5px] border-foreground md:sticky md:top-4 md:max-h-[calc(100vh-2rem)] md:w-72 md:shrink-0 md:overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="text-label text-foreground">Filters</p>
              <div className="flex items-center gap-3">
                {active && (
                  <button onClick={reset} className="text-link underline decoration-dotted">
                    Clear all
                  </button>
                )}
                <button aria-label="Hide filters" onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {pHi > pLo && (
              <div className={section}>
                <p className={legend}>Car price</p>
                <div className="mb-3 flex justify-between font-mono text-data text-foreground">
                  <span>{usd(priceRange[0])}</span>
                  <span>{usd(priceRange[1])}</span>
                </div>
                <Slider min={pLo} max={pHi} step={500} value={priceRange} onValueChange={(v) => setPrice([v[0], v[1]])} aria-label="Car price range" />
              </div>
            )}

            {mHi > mLo && (
              <div className={section}>
                <p className={legend}>Odometer</p>
                <div className="mb-3 flex justify-between font-mono text-data text-foreground">
                  <span>{num(odoRange[0])} mi</span>
                  <span>{num(odoRange[1])} mi</span>
                </div>
                <Slider min={mLo} max={mHi} step={1000} value={odoRange} onValueChange={(v) => setOdo([v[0], v[1]])} aria-label="Odometer range" />
              </div>
            )}

            {options.map((g) => {
              const all = expanded[g.key] || g.values.length <= 8
              return (
                <fieldset key={g.key} className={section}>
                  <legend className={legend}>{g.label}</legend>
                  <div className="flex flex-col gap-2">
                    {(all ? g.values : g.values.slice(0, 6)).map(([v, n]) => (
                      <label key={v} className={row}>
                        <Checkbox checked={picked[g.key]?.includes(v) ?? false} onCheckedChange={(c) => toggle(g.key, v, c === true)} />
                        <span className={rowText}>{v}</span>
                        <span className={countText}>{n}</span>
                      </label>
                    ))}
                  </div>
                  {g.values.length > 8 && (
                    <button onClick={() => setExpanded((e) => ({ ...e, [g.key]: !all }))} className="mt-3 text-link underline decoration-dotted">
                      {all ? 'Show fewer' : `Show all ${g.values.length}`}
                    </button>
                  )}
                </fieldset>
              )
            })}

            {has.owners && radios('Owners', owners, setOwners, OWNERS)}
            {has.accidents && radios('Accidents', accidents, setAccidents, ACCIDENTS)}
            {has.listed && radios('Listed', listed, setListed, LISTED)}

            {(has.frame || has.salvage || has.drop) && (
              <fieldset className={section}>
                <legend className={legend}>History and price</legend>
                <div className="flex flex-col gap-2">
                  {(
                    [
                      ['frame', 'No frame damage reported', has.frame],
                      ['salvage', 'No salvage title', has.salvage],
                      ['drop', 'Price just dropped', has.drop],
                    ] as const
                  )
                    .filter(([, , show]) => show)
                    .map(([k, l]) => (
                      <label key={k} className={row}>
                        <Checkbox checked={clean[k]} onCheckedChange={(c) => setClean((s) => ({ ...s, [k]: c === true }))} />
                        <span className={rowText}>{l}</span>
                      </label>
                    ))}
                </div>
              </fieldset>
            )}

            {features.length > 0 && (
              <fieldset className={section}>
                <legend className={legend}>Has</legend>
                <div className="flex flex-col gap-2">
                  {features.map(([f, n]) => (
                    <label key={f} className={row}>
                      <Checkbox
                        checked={mustHave.includes(f)}
                        onCheckedChange={(c) => setMustHave((m) => (c === true ? [...m, f] : m.filter((x) => x !== f)))}
                      />
                      <span className={rowText}>{f}</span>
                      <span className={countText}>{n}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="p-4">
              <Button variant="outline" className="w-full border-[1.5px] border-foreground" onClick={reset} disabled={!active}>
                Reset
              </Button>
            </div>
          </aside>
        )}

        <div className="min-w-0 flex-1">
          {shown.length === 0 ? (
            <p className="text-reason text-muted-foreground">No cars match these filters.</p>
          ) : view === 'table' ? (
            <Table>
              <TableHeader>
                <TableRow className="border-border">
                  <TableHead className="w-28 text-label text-muted-foreground">Photo</TableHead>
                  <TableHead className="text-label text-muted-foreground">Car</TableHead>
                  <TableHead className="text-right text-label text-muted-foreground">Odometer</TableHead>
                  <TableHead className="text-right text-label text-muted-foreground">Car price</TableHead>
                  <TableHead className="text-right text-label text-muted-foreground">System</TableHead>
                  <TableHead className="text-right text-label text-muted-foreground">Total</TableHead>
                  <TableHead className="w-24" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map((it) => {
                  const p = carPrice(it)
                  return (
                    <TableRow key={it.id} className="border-border">
                      <TableCell className="py-row-pad">
                        {it.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={it.image} alt={it.title} loading="lazy" className="aspect-[4/3] w-24 border-[1.5px] border-foreground object-cover" />
                        ) : (
                          <div className="aspect-[4/3] w-24 border-[1.5px] border-foreground bg-muted" />
                        )}
                      </TableCell>
                      <TableCell className="whitespace-normal text-row-head text-foreground">
                        {heading}
                        <span className="mt-1 block font-mono text-caption text-muted-foreground">{details(it)}</span>
                        {audioText(it) && <span className="mt-1 block text-caption text-muted-foreground">Factory audio: {audioText(it)}</span>}
                        {it.facts?.deal && <span className="mt-1 block text-caption text-muted-foreground">{it.facts.deal}</span>}
                      </TableCell>
                      <TableCell className="text-right font-mono text-data text-foreground">
                        {it.facts?.mileage != null ? num(it.facts.mileage) : 'n/a'}
                      </TableCell>
                      <TableCell className="text-right font-mono text-data text-foreground">
                        {p != null ? usd(p) : 'n/a'}
                        <span className="block text-caption text-muted-foreground">{it.auction ? 'current bid' : 'buy it now'}</span>
                      </TableCell>
                      <TableCell className="text-right font-mono text-data text-foreground">
                        {sysRange(it)}
                        {it.fit && (
                          <Link href={`/vehicles/${it.fit.vehicleId}`} className="block text-caption text-muted-foreground underline decoration-dotted">
                            for this {it.fit.variant}
                          </Link>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-mono text-data text-foreground">
                        {total(it)}
                        {it.auction && <span className="block text-caption text-muted-foreground">at current bid</span>}
                      </TableCell>
                      <TableCell className="text-right text-link">
                        <a href={it.url} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted">
                          Open listing ↗
                        </a>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          ) : (
            <ul className={`grid grid-cols-1 gap-x-gutter gap-y-12 sm:grid-cols-2 ${open ? 'xl:grid-cols-3' : 'lg:grid-cols-3'}`}>
              {shown.map((it) => {
                const p = carPrice(it)
                return (
                  <li key={it.id}>
                    <a href={it.url} target="_blank" rel="noopener noreferrer" className="group block">
                      {it.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={it.image} alt={it.title} loading="lazy" className="aspect-[4/3] w-full border-[1.5px] border-foreground object-cover" />
                      ) : (
                        <div className="aspect-[4/3] w-full border-[1.5px] border-foreground bg-muted" />
                      )}
                      <p className="mt-3 text-row-head text-foreground group-hover:underline">{heading}</p>
                      <p className="mt-1 font-mono text-caption text-muted-foreground">{details(it)}</p>
                      {audioText(it) && <p className="mt-1 text-caption text-muted-foreground">Factory audio: {audioText(it)}</p>}
                    </a>
                    <dl className="mt-3 grid grid-cols-3 gap-x-gutter border-t border-border pt-2">
                      <div>
                        <dt className="text-label text-muted-foreground">{it.auction ? 'Current bid' : 'Car'}</dt>
                        <dd className="font-mono text-data text-foreground">{p != null ? usd(p) : 'n/a'}</dd>
                      </div>
                      <div>
                        <dt className="text-label text-muted-foreground">System</dt>
                        <dd className="font-mono text-data text-foreground">{sysRange(it)}</dd>
                      </div>
                      <div>
                        <dt className="text-label text-muted-foreground">Total</dt>
                        <dd className="font-mono text-data text-foreground">{total(it)}</dd>
                      </div>
                    </dl>
                    <p className="mt-2 flex flex-wrap gap-x-4 text-link">
                      <a href={it.url} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted">
                        Open listing ↗
                      </a>
                      {it.fit && (
                        <Link href={`/vehicles/${it.fit.vehicleId}`} className="underline decoration-dotted">
                          Our systems for it
                        </Link>
                      )}
                    </p>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
