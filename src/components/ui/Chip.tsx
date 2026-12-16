import type { ReactNode } from 'react'
import { cx } from './cx'

// Pill for a choice among a few options (tunes, body style, trim settings).
export function Chip({ children, selected = false }: { children: ReactNode; selected?: boolean }) {
  return (
    <span
      className={cx(
        'inline-flex min-h-9 items-center rounded-full border px-4 text-small',
        selected ? 'border-accent bg-accent-soft font-semibold text-accent' : 'border-line-strong text-body',
      )}
    >
      {children}
    </span>
  )
}
