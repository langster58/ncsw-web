import Link from 'next/link'
import type { ReactNode } from 'react'
import { PriceFrom } from './PriceFrom'

// One system on the vehicle page (decided 2026-12-13/15): a generated image showing the
// integration (not a specific car), a paragraph or two with blue terms, and the
// "From" price at the foot beside "See this system". Cards are listed lowest price first.
export function SystemCard({ name, image, children, price, href }: {
  name: string
  image?: { src: string; alt: string }
  children: ReactNode
  price: number | null
  href: string
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-line bg-white">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image.src} alt={image.alt} className="aspect-[16/9] w-full bg-media object-cover" />
      ) : (
        <div className="flex aspect-[16/9] w-full items-center justify-center bg-surface text-meta text-faint">Image to come</div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-sans text-h4 font-semibold text-ink">{name}</h3>
        <div className="mt-2 text-body text-body">{children}</div>
        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          <PriceFrom amount={price} />
          <Link href={href} className="text-small font-semibold text-accent">See this system</Link>
        </div>
      </div>
    </article>
  )
}
