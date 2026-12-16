import type { ReactNode } from 'react'
import { cx } from './cx'

// display = hero and page H1 (Creato Display). h2 = section (Creato Display).
// h3 and h4 = sub-headings and card titles (Inter, semibold).
const styles = {
  display: 'font-display text-display font-bold tracking-[-0.02em]',
  h2: 'font-display text-h2 font-bold tracking-[-0.02em]',
  h3: 'font-sans text-h3 font-semibold',
  h4: 'font-sans text-h4 font-semibold',
}
const tags = { display: 'h1', h2: 'h2', h3: 'h3', h4: 'h4' } as const

export function Heading({ level, children, as, className }: {
  level: keyof typeof styles
  children: ReactNode
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p'
  className?: string
}) {
  const Tag = as ?? tags[level]
  return <Tag className={cx('text-ink', styles[level], className)}>{children}</Tag>
}
