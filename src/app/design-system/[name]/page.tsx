import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ExampleView } from '@/components/examples/ExampleView'
import { exampleNames } from '@/components/examples/registry'

export function generateStaticParams() {
  return exampleNames.map((name) => ({ name }))
}

const label = (n: string) => n.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())

export async function generateMetadata({ params }: { params: Promise<{ name: string }> }): Promise<Metadata> {
  const { name } = await params
  return { title: `${label(name)} · NCSW design system`, robots: { index: false, follow: false } }
}

export default async function ComponentPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  if (!exampleNames.includes(name)) notFound()
  return (
    <div>
      <h1 className="font-display text-h2 font-bold tracking-tight">{label(name)}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        shadcn/ui&apos;s own example, shown in NCSW colors and fonts.{' '}
        <a className="text-primary" href={`https://ui.shadcn.com/docs/components/${name}`} target="_blank" rel="noreferrer">Library docs</a>
      </p>
      <div className="mt-6 overflow-hidden rounded-xl border">
        <ExampleView name={name} />
      </div>
    </div>
  )
}
