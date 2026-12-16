import Link from 'next/link'
import type { ReactNode } from 'react'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { exampleNames } from '@/components/examples/registry'

// The design system, laid out like the library's own docs: our foundations, the NCSW
// pieces built from the library, then every shadcn/ui component by name.
const label = (n: string) => n.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())

export default function DesignSystemLayout({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider>
      <div className="mx-auto flex w-full max-w-page flex-col gap-8 px-[max(22px,2.083vw)] py-10 md:flex-row">
        {/* On a phone the side menu is hidden; the main page lists everything instead. */}
        <Link href="/design-system" className="text-sm font-semibold text-primary md:hidden">All components</Link>
        <nav className="sticky top-6 hidden h-[calc(100vh-3rem)] w-52 shrink-0 overflow-y-auto pr-2 text-sm md:block">
          <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">NCSW</p>
          <ul className="mb-6 space-y-1">
            <li><Link className="hover:text-primary" href="/design-system">Foundations</Link></li>
            <li><Link className="hover:text-primary" href="/design-system/ncsw">NCSW pieces</Link></li>
            <li><Link className="hover:text-primary" href="/design-system/imagery">Imagery</Link></li>
          </ul>
          <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Components (shadcn/ui)</p>
          <ul className="space-y-1">
            {exampleNames.map((n) => (
              <li key={n}><Link className="hover:text-primary" href={`/design-system/${n}`}>{label(n)}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      <Toaster />
    </TooltipProvider>
  )
}
