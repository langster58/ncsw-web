import type { ReactNode } from 'react'
import { cx } from './cx'

// Page width and gutters, shared by every page.
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('mx-auto w-full max-w-page px-[max(22px,2.083vw)]', className)}>{children}</div>
}

// A page section with the standard top spacing and an optional intro.
export function Section({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cx('pt-[max(56px,5vw)]', className)}>
      <Container>{children}</Container>
    </section>
  )
}

// Reading text at a comfortable line length.
export function Prose({ children }: { children: ReactNode }) {
  return <div className="max-w-prose text-body text-body [&_p+p]:mt-4">{children}</div>
}
