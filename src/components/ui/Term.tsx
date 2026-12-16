'use client'

import Link from 'next/link'
import { useId, useState, type ReactNode } from 'react'

// A blue term with its preview card (decided 2026-12-15). The card is navigation, the
// pattern Wikipedia uses for page previews: two or three sentences (its job here, why
// we chose it, the limit it solves) and a link to the article, review or tool.
// Pointing at, focusing or tapping the term shows the card; leaving it, tapping
// elsewhere or Escape hides it.
// The definition text is rendered in the HTML as sent, so crawlers read it.
export function Term({ children, title, text, href, linkLabel = 'Read more' }: {
  children: ReactNode
  title: string
  text: string
  href?: string
  linkLabel?: string
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <span
      className="relative inline"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-describedby={id}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="cursor-help font-medium text-accent underline decoration-accent-soft decoration-2 underline-offset-4"
      >
        {children}
      </button>
      <span
        id={id}
        role="tooltip"
        className={`absolute top-full left-0 z-20 mt-2 w-80 max-w-[85vw] rounded-md border border-line bg-white p-4 text-left shadow-lg ${open ? 'block' : 'hidden'}`}
      >
        <span className="block text-small font-semibold text-ink">{title}</span>
        <span className="mt-1 block text-small text-body">{text}</span>
        {href && (
          <Link href={href} target="_blank" className="mt-2 inline-block text-small font-semibold text-accent">
            {linkLabel}
          </Link>
        )}
      </span>
    </span>
  )
}
