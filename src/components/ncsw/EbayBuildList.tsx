'use client'

import { useMemo, useState } from 'react'
import { LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { SOURCE_NAMES, type Listing, type Source } from '@/lib/listings/types'

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

const where = (it: Listing) =>
  (it.source === 'dealer'
    ? [it.location, it.miles != null ? `${it.miles} mi` : null]
    : [SOURCE_NAMES[it.source], it.miles != null ? `${it.miles} mi` : it.location]
  )
    .filter(Boolean)
    .join(' · ')

export type SystemChoice = { id: string; name: string; price: number }
type Kind = 'all' | 'now' | 'auction'
type View = 'table' | 'grid'

// The cars for sale, two views (table rows or photo cards) and a filter pane that folds
// away to one icon. The system picked in the pane prices every car: car + that system
// installed. Listing photos are the sellers', so they crop to fill their frame (our own
// imagery never crops; these are not ours).
export function EbayBuildList({
  items,
  systems,
  trim,
}: {
  items: Listing[]
  systems: SystemChoice[]
  trim?: string | null
}) {
  const carPrice = (it: Listing) => (it.auction && it.bid != null ? it.bid : it.price)
  const prices = items.map(carPrice).filter((n): n is number => n != null)
  const lo = prices.length ? Math.floor(Math.min(...prices) / 500) * 500 : 0
  const hi = prices.length ? Math.ceil(Math.max(...prices) / 500) * 500 : 0

  const [view, setView] = useState<View>('table')
  const [open, setOpen] = useState(true)
  const [systemId, setSystemId] = useState(systems[0]?.id ?? '')
  // null = the full span of whatever cars are listed now (the list changes as sources answer)
  const [picked, setRange] = useState<[number, number] | null>(null)
  const range: [number, number] = picked ? [Math.max(picked[0], lo), Math.min(picked[1], hi)] : [lo, hi]
  const [source, setSource] = useState<'all' | Source>('all')
  const [kind, setKind] = useState<Kind>('all')
  const [trimOnly, setTrimOnly] = useState(false)

  const sources = [...new Set(items.map((i) => i.source))]
  const system = systems.find((s) => s.id === systemId) ?? systems[0]
  const t = trim?.toLowerCase().trim()
  const namesTrim = (it: Listing) => !!t && it.title.toLowerCase().includes(t)

  const shown = useMemo(
    () =>
      items.filter((it) => {
        const p = carPrice(it)
        if (p != null && (p < range[0] || p > range[1])) return false
        if (kind === 'now' && it.auction) return false
        if (kind === 'auction' && !it.auction) return false
        if (trimOnly && !namesTrim(it)) return false
        if (source !== 'all' && it.source !== source) return false
        return true
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, picked, lo, hi, kind, trimOnly, source],
  )
  const count = (k: Kind) => items.filter((i) => (k === 'all' ? true : k === 'auction' ? i.auction : !i.auction)).length
  const total = (it: Listing) => {
    const p = carPrice(it)
    return !it.auction && p != null && system ? usd(p + system.price) : null
  }
  const reset = () => {
    setRange(null)
    setSource('all')
    setKind('all')
    setTrimOnly(false)
    setSystemId(systems[0]?.id ?? '')
  }

  return (
    <div>
      {/* Toolbar: the filter icon, how many cars show, the view switch */}
      <div className="flex items-center justify-between gap-gutter border-y border-border py-2">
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
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(v) => v && setView(v as View)}
          aria-label="View"
          className="gap-0"
        >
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
          <aside className="border-[1.5px] border-foreground md:w-72 md:shrink-0" aria-label="Filters">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="text-label text-foreground">Filters</p>
              <button aria-label="Hide filters" onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="size-4" />
              </button>
            </div>

            {systems.length > 0 && (
              <fieldset className="border-b border-border px-4 py-4">
                <legend className="mb-3 text-label text-muted-foreground">Price each car with</legend>
                <RadioGroup value={systemId} onValueChange={setSystemId} className="gap-2">
                  {systems.map((s) => (
                    <label key={s.id} className="flex cursor-pointer items-start gap-2">
                      <RadioGroupItem value={s.id} className="mt-0.5" />
                      <span className="flex-1 text-reason text-foreground">{s.name}</span>
                      <span className="font-mono text-data text-muted-foreground">{usd(s.price)}</span>
                    </label>
                  ))}
                </RadioGroup>
              </fieldset>
            )}

            {hi > lo && (
              <div className="border-b border-border px-4 py-4">
                <p className="mb-3 text-label text-muted-foreground">Car price</p>
                <div className="mb-3 flex justify-between font-mono text-data text-foreground">
                  <span>{usd(range[0])}</span>
                  <span>{usd(range[1])}</span>
                </div>
                <Slider
                  min={lo}
                  max={hi}
                  step={500}
                  value={range}
                  onValueChange={(v) => setRange([v[0], v[1]] as [number, number])}
                  aria-label="Car price range"
                />
              </div>
            )}

            {sources.length > 1 && (
              <fieldset className="border-b border-border px-4 py-4">
                <legend className="mb-3 text-label text-muted-foreground">Source</legend>
                <RadioGroup value={source} onValueChange={(v) => setSource(v as 'all' | Source)} className="gap-2">
                  {(['all', ...sources] as ('all' | Source)[]).map((k) => (
                    <label key={k} className="flex cursor-pointer items-center gap-2">
                      <RadioGroupItem value={k} />
                      <span className="flex-1 text-reason text-foreground">{k === 'all' ? 'All' : SOURCE_NAMES[k]}</span>
                      <span className="font-mono text-data text-muted-foreground">
                        {k === 'all' ? items.length : items.filter((i) => i.source === k).length}
                      </span>
                    </label>
                  ))}
                </RadioGroup>
              </fieldset>
            )}

            <fieldset className="border-b border-border px-4 py-4">
              <legend className="mb-3 text-label text-muted-foreground">Listing</legend>
              <RadioGroup value={kind} onValueChange={(v) => setKind(v as Kind)} className="gap-2">
                {(
                  [
                    ['all', 'All'],
                    ['now', 'Buy it now'],
                    ['auction', 'Auction'],
                  ] as [Kind, string][]
                ).map(([k, label]) => (
                  <label key={k} className="flex cursor-pointer items-center gap-2">
                    <RadioGroupItem value={k} />
                    <span className="flex-1 text-reason text-foreground">{label}</span>
                    <span className="font-mono text-data text-muted-foreground">{count(k)}</span>
                  </label>
                ))}
              </RadioGroup>
            </fieldset>

            {t && (
              <fieldset className="border-b border-border px-4 py-4">
                <legend className="mb-3 text-label text-muted-foreground">Trim</legend>
                <RadioGroup value={trimOnly ? 'trim' : 'any'} onValueChange={(v) => setTrimOnly(v === 'trim')} className="gap-2">
                  <label className="flex cursor-pointer items-center gap-2">
                    <RadioGroupItem value="any" />
                    <span className="flex-1 text-reason text-foreground">Any</span>
                    <span className="font-mono text-data text-muted-foreground">{items.length}</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <RadioGroupItem value="trim" />
                    <span className="flex-1 text-reason text-foreground">{trim}</span>
                    <span className="font-mono text-data text-muted-foreground">{items.filter(namesTrim).length}</span>
                  </label>
                </RadioGroup>
              </fieldset>
            )}

            <div className="p-4">
              <Button variant="outline" className="w-full border-[1.5px] border-foreground" onClick={reset}>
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
                  <TableHead className="text-right text-label text-muted-foreground">Car price</TableHead>
                  <TableHead className="text-right text-label text-muted-foreground">With {system?.name ?? 'our system'}</TableHead>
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
                          <img src={it.image} alt="" loading="lazy" className="aspect-[4/3] w-24 border-[1.5px] border-foreground object-cover" />
                        ) : (
                          <div className="aspect-[4/3] w-24 border-[1.5px] border-foreground bg-muted" />
                        )}
                      </TableCell>
                      <TableCell className="whitespace-normal text-row-head text-foreground">
                        {it.title}
                        <span className="mt-1 block font-mono text-caption text-muted-foreground">{where(it)}</span>
                      </TableCell>
                      <TableCell className="text-right font-mono text-data text-foreground">
                        {p != null ? usd(p) : 'n/a'}
                        <span className="block text-caption text-muted-foreground">{it.auction ? 'current bid' : 'buy it now'}</span>
                      </TableCell>
                      <TableCell className="text-right font-mono text-data text-foreground">
                        {total(it) ?? <span className="text-caption text-muted-foreground">bid still rising</span>}
                      </TableCell>
                      <TableCell className="text-right text-link">
                        <a href={it.url} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted">
                          eBay ↗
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
                      <p className="mt-3 text-row-head text-foreground group-hover:underline">{it.title}</p>
                      <p className="mt-1 font-mono text-caption text-muted-foreground">{where(it)}</p>
                    </a>
                    <dl className="mt-3 grid grid-cols-2 gap-x-gutter border-t border-border pt-2">
                      <div>
                        <dt className="text-label text-muted-foreground">{it.auction ? 'Current bid' : 'Car'}</dt>
                        <dd className="font-mono text-data text-foreground">{p != null ? usd(p) : 'n/a'}</dd>
                      </div>
                      <div>
                        <dt className="text-label text-muted-foreground">With {system?.name ?? 'our system'}</dt>
                        <dd className="font-mono text-data text-foreground">{total(it) ?? 'bid still rising'}</dd>
                      </div>
                    </dl>
                    <a href={it.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-link underline decoration-dotted">
                      See it on eBay ↗
                    </a>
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
