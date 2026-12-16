import type { Metadata } from 'next'
import Link from 'next/link'
import { Separator } from '@/components/ui/separator'
import { exampleNames } from '@/components/examples/registry'

// Foundations: the NCSW theme every shadcn/ui component picks up. Not indexed.
export const metadata: Metadata = { title: 'NCSW design system', robots: { index: false, follow: false } }

const colors: [string, string][] = [
  ['ink', 'Ink: all text and actions'], ['paper', 'Paper'],
  ['grey-50', 'Light fill'], ['grey-100', 'Hover fill'], ['grey-300', 'THE rule colour'], ['grey-400', 'Placeholders'],
  ['grey-600', 'Secondary text'], ['grey-800', 'Darkest grey'],
  ['cat-source', 'Source (red)'], ['cat-signal', 'Signal (orange)'], ['cat-front', 'Front stage (ochre)'],
  ['cat-subs', 'Subwoofers (green)'], ['cat-enclosure', 'Enclosure (blue)'], ['cat-amp', 'Amplification (violet)'],
  ['cat-spare', 'Held for a seventh category'],
]

const radii: [string, string][] = [['sm', 'rounded-sm'], ['md', 'rounded-md'], ['lg', 'rounded-lg'], ['xl', 'rounded-xl']]

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="py-10">
      <h2 className="text-h4 font-semibold">{title}</h2>
      <div className="mt-6">{children}</div>
      <Separator className="mt-10" />
    </section>
  )
}

export default function Foundations() {
  return (
    <div>
      <h1 className="font-display text-h2 font-bold tracking-tight">NCSW design system</h1>
      <p className="mt-3 max-w-prose text-lead">
        Every component comes from shadcn/ui. These foundations are the NCSW theme they all pick up:
        our colors, fonts, type sizes and corners. The written rules are in DESIGN-SYSTEM.md.
      </p>
      <Separator className="mt-10" />

      {/* Phones only: on wider screens the side menu already lists these. */}
      <div className="md:hidden">
      <Block title={`Components (${exampleNames.length}, from shadcn/ui)`}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <li><Link href="/design-system/ncsw" className="block rounded-lg border bg-accent p-4 font-semibold text-accent-foreground hover:border-primary">NCSW pieces</Link></li>
          <li><Link href="/design-system/imagery" className="block rounded-lg border bg-accent p-4 font-semibold text-accent-foreground hover:border-primary">Imagery</Link></li>
          {exampleNames.map((n) => (
            <li key={n}>
              <Link href={`/design-system/${n}`} className="block rounded-lg border p-4 font-medium text-foreground hover:border-primary hover:text-primary">
                {n.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())}
              </Link>
            </li>
          ))}
        </ul>
      </Block>
      </div>

      <Block title="Color">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
          {colors.map(([name, use]) => (
            <li key={name}>
              <div className="h-16 rounded-md border" style={{ background: `var(--color-${name})` }} />
              <div className="mt-2 font-mono text-xs text-foreground">{name}</div>
              <div className="text-xs text-muted-foreground">{use}</div>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Type">
        <div className="space-y-6">
          <div><p className="font-display text-page-title text-foreground">Camaro</p><p className="text-label text-muted-foreground">page-title · Creato Display ExtraBold · the largest thing on any page</p></div>
          <div><p className="font-display text-list-heading text-foreground">Subwoofers</p><p className="text-label text-muted-foreground">list-heading · Creato Display Bold</p></div>
          <div><p className="text-row-head text-foreground">Wideband two-way</p><p className="text-label text-muted-foreground">row-head · SF Pro Semibold · names, row heads</p></div>
          <div><p className="text-link"><a href="#" className="underline decoration-dotted text-cat-front">Front stage</a></p><p className="text-label text-muted-foreground">link · SF Pro · dotted underline in its category colour</p></div>
          <div><p className="text-lead text-foreground max-w-prose">Above 80 Hz this is a sound-quality system, tuned from the driver&apos;s seat.</p><p className="text-label text-muted-foreground">lead · SF Pro Light</p></div>
          <div><p className="text-reason text-foreground max-w-prose">Two 12 in subs on one amplifier wired to 1 ohm.</p><p className="text-label text-muted-foreground">reason · SF Pro Light</p></div>
          <div><p className="font-mono text-figure text-foreground">$4,890</p><p className="text-label text-muted-foreground">figure · SF Mono Light</p></div>
          <div><p className="font-mono text-size-letter text-cat-subs">XXL</p><p className="text-label text-muted-foreground">size-letter · SF Mono in the category colour</p></div>
          <div><p className="font-mono text-data text-foreground">89.2 dB · 4.2 mm at 30 Hz · 2 × 600 W</p><p className="text-label text-muted-foreground">data · SF Mono · every number</p></div>
          <div><p className="font-mono text-caption text-muted-foreground">Fig. 1 — Trunk baffle, two 12 in subs</p><p className="text-label text-muted-foreground">caption · SF Mono Light, grey</p></div>
        </div>
      </Block>

      <Block title="Corners: square everything">
        <div className="flex flex-wrap gap-6">
          {radii.map(([n, cls]) => (
            <div key={n}><div className={`size-20 border bg-muted ${cls}`} /><p className="mt-2 font-mono text-xs">{n}</p></div>
          ))}
        </div>
      </Block>
    </div>
  )
}
