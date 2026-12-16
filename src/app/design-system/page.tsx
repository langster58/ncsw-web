import type { Metadata } from 'next'
import {
  Button, Chip, Eyebrow, FactTiles, Heading, PriceFrom, Prose, Section, StatusTile, SystemCard, Term,
} from '@/components/ui'

// Every token and component on one page, for Claude Design and for review.
// Not linked from the menu and not indexed.
export const metadata: Metadata = { title: 'NCSW design system', robots: { index: false, follow: false } }

const colors: [string, string][] = [
  ['ink', 'Headings'], ['body', 'Body copy'], ['gray', 'Labels, meta'], ['faint', 'Placeholders'],
  ['line', 'Hairlines'], ['line-strong', 'Control borders'], ['surface', 'Light fills'],
  ['accent', 'The one action color'], ['accent-soft', 'Selected, term tint'], ['sky', 'Secondary accent'],
  ['ok', 'Report: OK'], ['note', 'Report: Note'], ['stop', 'Report: Stop'], ['media', 'Photo and video backgrounds'],
]

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-line pt-8 pb-12">
      <Eyebrow>{title}</Eyebrow>
      <div className="mt-6">{children}</div>
    </div>
  )
}

export default function DesignSystem() {
  return (
    <Section className="pb-24">
      <Heading level="display">NCSW design system</Heading>
      <p className="mt-4 max-w-prose text-lead text-body">
        The tokens and components every page is built from. The written rules are in DESIGN-SYSTEM.md.
      </p>

      <div className="mt-12">
        <Block title="Colors">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
            {colors.map(([name, use]) => (
              <li key={name}>
                <div className="h-16 rounded-md border border-line" style={{ background: `var(--color-${name})` }} />
                <div className="mt-2 font-mono text-meta text-ink">{name}</div>
                <div className="text-meta text-gray">{use}</div>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Type">
          <div className="space-y-4">
            <Heading level="display" as="p">2014 Chevrolet Camaro sound systems</Heading>
            <Heading level="h2" as="p">Demo cars</Heading>
            <Heading level="h3" as="p">How it works</Heading>
            <Heading level="h4" as="p">Wideband two-way</Heading>
            <p className="text-lead text-body">Hero statement, set larger than body text.</p>
            <p className="max-w-prose text-body">
              Body text in Inter at 16 px with a 1.58 line height, kept to a readable line length.
            </p>
            <p className="font-mono text-small text-ink">Measured: 89.2 dB at 1 m, 4.2 mm travel at 30 Hz</p>
            <p className="text-meta text-gray">Fonts: Creato Display (display headings), Inter (text and UI), IBM Plex Mono (measured numbers).</p>
          </div>
        </Block>

        <Block title="Buttons and chips">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary">Request my quote</Button>
            <Button>Book a ride-along</Button>
            <Button variant="primary" disabled>Request my quote</Button>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Chip selected>SQ</Chip><Chip>Laid Back</Chip><Chip>Bass-heavy</Chip>
          </div>
        </Block>

        <Block title="Blue terms and preview cards">
          <Prose>
            <p>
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
          </Prose>
        </Block>

        <Block title="Price">
          <PriceFrom amount={2053.04} />
        </Block>

        <Block title="System card">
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
          <p className="mt-4 text-meta text-gray">Example prices for layout only.</p>
        </Block>

        <Block title="Factory audio overview">
          <FactTiles
            sentence="Your Camaro has the Boston Acoustics system, with its own amplifier sending a clean signal."
            facts={['Factory amp', 'Clean signal', 'Keeps your head unit']}
          />
        </Block>

        <Block title="Car Report tiles">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatusTile label="How it sounds" status="OK" />
            <StatusTile label="Factory features" status="OK" />
            <StatusTile label="Electrical health" status="Note" />
            <StatusTile label="Trouble codes" status="Stop" />
          </div>
        </Block>
      </div>
    </Section>
  )
}
