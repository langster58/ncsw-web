import type { Metadata } from 'next'
import Link from 'next/link'
import { Separator } from '@/components/ui/separator'
import { exampleNames } from '@/components/examples/registry'

// Foundations: the NCSW theme every shadcn/ui component picks up. Not indexed.
export const metadata: Metadata = { title: 'NCSW design system', robots: { index: false, follow: false } }

const colors: [string, string][] = [
  ['background', 'Page'], ['foreground', 'Ink: headings'], ['body', 'Body copy'], ['muted-foreground', 'Labels, meta'],
  ['faint', 'Placeholders'], ['border', 'Hairlines'], ['input', 'Control borders'], ['muted', 'Light fills'],
  ['primary', 'The one action color'], ['accent', 'Hover and selected tint'], ['sky', 'Secondary blue'],
  ['destructive', 'Errors'], ['ok', 'Report: OK'], ['note', 'Report: Note'], ['stop', 'Report: Stop'],
  ['media', 'Behind photos and video'], ['chart-1', 'Chart: 10 in subs'], ['chart-2', 'Chart: 12 in'],
  ['chart-3', 'Chart: 15 in'], ['chart-4', 'Chart: 18 in'],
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
        <div className="space-y-5">
          <div><p className="font-display text-display font-bold tracking-tight text-foreground">2014 Chevrolet Camaro sound systems</p><p className="text-xs text-muted-foreground">Display · Creato Display Bold · page H1</p></div>
          <div><p className="font-display text-h2 font-bold tracking-tight text-foreground">Demo cars</p><p className="text-xs text-muted-foreground">H2 · Creato Display Bold · section headings</p></div>
          <div><p className="text-h3 font-semibold text-foreground">How it works</p><p className="text-xs text-muted-foreground">H3 · Inter Semibold</p></div>
          <div><p className="text-h4 font-semibold text-foreground">Wideband two-way</p><p className="text-xs text-muted-foreground">H4 · Inter Semibold · card titles</p></div>
          <div><p className="text-lead">Each step up the list removes a limit of the one below it.</p><p className="text-xs text-muted-foreground">Lead · Inter · intro lines</p></div>
          <div><p className="max-w-prose">Body text in Inter at 16 px, kept to a readable line length.</p><p className="text-xs text-muted-foreground">Body · Inter Regular</p></div>
          <div><p className="font-mono text-sm text-foreground">89.2 dB at 1 m · 4.2 mm travel at 30 Hz</p><p className="text-xs text-muted-foreground">Data · IBM Plex Mono · measured numbers only</p></div>
        </div>
      </Block>

      <Block title="Corners">
        <div className="flex flex-wrap gap-6">
          {radii.map(([n, cls]) => (
            <div key={n}><div className={`size-20 border bg-muted ${cls}`} /><p className="mt-2 font-mono text-xs">{n}</p></div>
          ))}
        </div>
      </Block>
    </div>
  )
}
