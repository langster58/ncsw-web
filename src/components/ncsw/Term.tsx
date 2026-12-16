'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

// A blue term and its preview card (site spec, 2026-12-15): two or three sentences (its
// job here, why we chose it, the limit it solves) and a link to the article, review or
// tool. Built on the shadcn/ui Popover so it opens on tap as well as click.
export function Term({ children, title, text, href, linkLabel = 'Read more' }: {
  children: ReactNode
  title: string
  text: string
  href?: string
  linkLabel?: string
}) {
  return (
    <>
    <Popover>
      <PopoverTrigger className="cursor-help font-medium text-primary underline decoration-accent decoration-2 underline-offset-4">
        {children}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="mt-1 text-sm text-body">{text}</p>
        {href && (
          <Link href={href} target="_blank" className="mt-2 inline-block text-sm font-semibold text-primary">
            {linkLabel}
          </Link>
        )}
      </PopoverContent>
    </Popover>
    {/* The definition also goes out in the HTML as sent, because the popover only
        renders in the browser and crawlers and AI tools don't run JavaScript. */}
    <span className="sr-only">{` (${title}: ${text})`}</span>
    </>
  )
}
