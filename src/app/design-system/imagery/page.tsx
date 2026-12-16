import fs from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import { Separator } from '@/components/ui/separator'

// Imagery: every picture in public/brand, so Claude Design can see what we have. Not indexed.
export const metadata: Metadata = { title: 'Imagery · NCSW design system', robots: { index: false, follow: false } }

// Files in a brand folder, including one level of sub-folders (demo-cars/<car>/...).
const list = (dir: string): string[] =>
  fs.readdirSync(path.join(process.cwd(), 'public/brand', dir), { withFileTypes: true })
    .filter((e) => !e.name.startsWith('.'))
    .flatMap((e) => (e.isDirectory() ? list(`${dir}/${e.name}`).map((f) => `${e.name}/${f}`) : [e.name]))
    .sort()

function Gallery({ title, note, dir, square, contain }: { title: string; note: string; dir: string; square?: boolean; contain?: boolean }) {
  const files = list(dir)
  return (
    <section className="py-10">
      <h2 className="text-h4 font-semibold">{title} <span className="text-sm font-normal text-muted-foreground">({files.length})</span></h2>
      <p className="mt-1 max-w-prose text-sm text-muted-foreground">{note}</p>
      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {files.map((f) => (
          <li key={f}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/brand/${dir}/${f}`} alt={f} loading="lazy"
              className={`w-full rounded-md border ${contain ? 'aspect-[3/1] bg-white object-contain p-4' : 'object-cover'} ${square ? 'aspect-square bg-media' : contain ? '' : 'aspect-[4/3] bg-white'}`} />
            <p className="mt-1 font-mono text-xs text-muted-foreground">{f}</p>
          </li>
        ))}
      </ul>
      <Separator className="mt-10" />
    </section>
  )
}

export default function Imagery() {
  return (
    <div>
      <h1 className="font-display text-h2 font-bold tracking-tight">Imagery</h1>
      <p className="mt-3 max-w-prose text-lead">Every picture in the brand kit, at /brand. The folder guide is /brand/README.md.</p>
      <section className="py-10">
        <h2 className="text-h4 font-semibold">Logo</h2>
        <div className="mt-6 flex flex-wrap items-center gap-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo/ncsw-wordmark.svg" alt="NCSW wordmark" className="h-12" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo/ncsw-hero.svg" alt="NCSW hero logo" className="h-24" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo/mecp-certified-professional.png" alt="MECP Certified Professional" className="h-24" />
        </div>
        <Separator className="mt-10" />
      </section>
      <Gallery title="Installation pictures" dir="installations" note="One picked illustration per installation the site offers, named by its slug." />
      <Gallery title="Installed-system illustrations" dir="illustrations" note="Black-and-white line drawings, named by installation type. Use them to explain an installation." />
      <Gallery title="Product photos" dir="photos" square note="Generated studio photos on matte black, for parts, systems and hero images." />
      <Gallery title="Demo cars" dir="demo-cars" note="Real photos of the demo cars and their builds, one folder per car." />
      <Gallery title="Editorial images" dir="editorial" note="Generated and free-licence pictures of tuning, the shop, drivers and the work, for articles and page sections." />
      <Gallery title="People" dir="people" note="Brett, for the about section." />
      <Gallery title="Maker logos" dir="maker-logos" contain note="Logos of the makers whose parts we use. Each links to the maker's own site, never a seller." />
    </div>
  )
}
