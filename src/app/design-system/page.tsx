import type { Metadata } from 'next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { FactTiles, PriceFrom, StatusTile, SystemCard, Term } from '@/components/ncsw'

// Every token and component on one page, for Claude Design and for review.
// Not linked from the menu and not indexed.
export const metadata: Metadata = { title: 'NCSW design system', robots: { index: false, follow: false } }

const colors: [string, string][] = [
  ['foreground', 'Ink: headings'], ['body', 'Body copy'], ['muted-foreground', 'Labels, meta'],
  ['faint', 'Placeholders'], ['border', 'Hairlines'], ['input', 'Control borders'], ['muted', 'Light fills'],
  ['primary', 'The one action color'], ['accent', 'Hover and selected tint'], ['sky', 'Secondary blue'],
  ['ok', 'Report: OK'], ['note', 'Report: Note'], ['stop', 'Report: Stop'], ['media', 'Photo and video backgrounds'],
]

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="py-10">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</p>
      <div className="mt-6">{children}</div>
      <Separator className="mt-10" />
    </section>
  )
}

export default function DesignSystem() {
  return (
    <div className="mx-auto w-full max-w-page px-[max(22px,2.083vw)] py-14">
      <h1 className="font-display text-display font-bold tracking-tight">NCSW design system</h1>
      <p className="mt-4 max-w-prose text-lead">
        Components come from shadcn/ui, themed with NCSW colors and fonts. The rules are in DESIGN-SYSTEM.md.
      </p>
      <Separator className="mt-10" />

      <Block title="Colors">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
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
        <div className="space-y-4">
          <p className="font-display text-display font-bold tracking-tight text-foreground">2014 Chevrolet Camaro sound systems</p>
          <p className="font-display text-h2 font-bold tracking-tight text-foreground">Demo cars</p>
          <p className="text-h3 font-semibold text-foreground">How it works</p>
          <p className="text-h4 font-semibold text-foreground">Wideband two-way</p>
          <p className="text-lead">Hero statement, set larger than body text.</p>
          <p className="max-w-prose">Body text in Inter at 16 px, kept to a readable line length.</p>
          <p className="font-mono text-sm text-foreground">Measured: 89.2 dB at 1 m, 4.2 mm travel at 30 Hz</p>
          <p className="text-xs text-muted-foreground">Creato Display for the H1 and section headings, Inter for text and UI, IBM Plex Mono for measured numbers.</p>
        </div>
      </Block>

      <Block title="Button, Badge, Toggle group (shadcn/ui)">
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg">Request my quote</Button>
          <Button size="lg" variant="outline">Book a ride-along</Button>
          <Button size="lg" disabled>Request my quote</Button>
          <Button variant="link">See this system</Button>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Badge>Measured</Badge><Badge variant="secondary">Factory amp</Badge><Badge variant="outline">Untested</Badge>
        </div>
        <ToggleGroup type="single" defaultValue="sq" variant="outline" className="mt-6">
          <ToggleGroupItem value="sq">SQ</ToggleGroupItem>
          <ToggleGroupItem value="laid-back">Laid Back</ToggleGroupItem>
          <ToggleGroupItem value="bass">Bass-heavy</ToggleGroupItem>
        </ToggleGroup>
      </Block>

      <Block title="Blue term with preview card (Popover)">
        <p className="max-w-prose">
          The subwoofers play from an{' '}
          <Term
            title="Infinite baffle"
            text="The subs mount in a panel with the trunk behind them as their box, so they play deep on less power than a sealed box of the same size. We use it where the trunk seals well from the cabin."
            href="/articles/infinite-baffle"
          >
            infinite baffle
          </Term>{' '}
          in the trunk, and a{' '}
          <Term
            title="Wideband"
            text="One speaker plays nearly the whole voice range, so the crossover sits below the voice instead of in the middle of it. That keeps a singer in one place on the dash."
            href="/articles/two-way-or-wideband"
          >
            wideband
          </Term>{' '}
          speaker on each pillar carries the voice.
        </p>
      </Block>

      <Block title="Price">
        <PriceFrom amount={2053.04} />
      </Block>

      <Block title="System card (Card)">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <SystemCard name="Two-way" price={1678.89} href="#">
            <p>Woofers in the doors, tweeters up high and a sub stage in the trunk, each speaker on its own amplifier channel and tuned by a processor.</p>
          </SystemCard>
          <SystemCard name="Wideband two-way" price={2053.04} href="#">
            <p>
              A <Term title="Wideband" text="One speaker plays nearly the whole voice range, so the crossover sits below the voice instead of in the middle of it." href="/articles/two-way-or-wideband">wideband</Term> on each pillar carries the voice, with the doors handling the bass below it.
            </p>
          </SystemCard>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Example prices for layout only.</p>
      </Block>

      <Block title="Factory audio overview (Badge)">
        <FactTiles
          sentence="Your Camaro has the Boston Acoustics system, with its own amplifier sending a clean signal."
          facts={['Factory amp', 'Clean signal', 'Keeps your head unit']}
        />
      </Block>

      <Block title="Car Report tiles (Card, Badge)">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatusTile label="How it sounds" status="OK" />
          <StatusTile label="Factory features" status="OK" />
          <StatusTile label="Electrical health" status="Note" />
          <StatusTile label="Trouble codes" status="Stop" />
        </div>
      </Block>
    </div>
  )
}
