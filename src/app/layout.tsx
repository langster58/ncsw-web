import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { SITE } from '@/lib/site'
import { creato } from './fonts'
import './globals.css'
import { cn } from "@/lib/utils";


export const metadata: Metadata = {
  title: `${SITE.name} | Car audio systems built for your vehicle`,
  description: 'Engineered car audio systems, designed for your exact vehicle and installed by NCSW.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn("h-full", "antialiased", creato.variable)}>
      <body className="min-h-full flex flex-col bg-background font-sans text-foreground">
        <header className="border-b border-border bg-white">
          <div className="mx-auto flex max-w-page items-center justify-between px-5 py-4 md:px-page-margin">
            <Link href="/" aria-label={`${SITE.name} home`}>
              <Image src="/ncsw-logo.svg" alt={SITE.name} width={2396} height={550} priority unoptimized className="h-10 w-auto" />
            </Link>
            <Link href="#contact" className="bg-foreground px-4 py-2 text-sm font-medium text-white">
              Contact
            </Link>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer id="contact" className="border-t border-border bg-white">
          <div className="mx-auto max-w-page px-5 py-8 text-sm md:px-page-margin text-muted-foreground">
            {SITE.name}. Phone and address coming soon.
          </div>
        </footer>
      </body>
    </html>
  )
}
