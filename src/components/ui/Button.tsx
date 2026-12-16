import Link from 'next/link'
import type { ReactNode } from 'react'
import { cx } from './cx'

// One size, two variants. Primary = the one action on a screen (filled accent).
// Secondary = everything else (accent outline, so it never reads as disabled).
// Labels say exactly what happens next ("Request my quote", never "Submit").
type Props = {
  children: ReactNode
  variant?: 'primary' | 'secondary'
  href?: string
  type?: 'button' | 'submit'
  disabled?: boolean
  className?: string
}

const base =
  'inline-flex min-h-11 items-center justify-center rounded-sm px-5 text-small font-semibold transition-colors disabled:cursor-not-allowed'
const variants = {
  primary:
    'bg-accent text-white hover:bg-accent-hover active:bg-accent-pressed disabled:bg-surface disabled:text-faint',
  secondary:
    'border border-accent text-accent hover:bg-accent-soft active:bg-accent-soft disabled:border-line-strong disabled:text-faint',
}

export function Button({ children, variant = 'secondary', href, type = 'button', disabled, className }: Props) {
  const cls = cx(base, variants[variant], className)
  if (href && !disabled) return <Link href={href} className={cls}>{children}</Link>
  return <button type={type} disabled={disabled} className={cls}>{children}</button>
}
