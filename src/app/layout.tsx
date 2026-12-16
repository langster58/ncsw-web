import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { SITE } from '@/lib/site'
import { creato, inter, plexMono } from './fonts'
import './globals.css'
import { cn } from "@/lib/utils";


export const metadata: Metadata = {
  title: `${SITE.name} | Car audio systems built for your vehicle`,
  description: 'Engineered car audio systems, designed for your exact vehicle and installed by NCSW.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn("h-full", "antialiased", creato.variable, inter.variable, plexMono.variable)}>
      <body className="min-h-full flex flex-col bg-white font-sans text-body">
        <header className="border-b border-neutral-200 bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
            <Link href="/" aria-label={`${SITE.name} home`}>
              <Image src="/ncsw-logo.svg" alt={SITE.name} width={2396} height={550} priority unoptimized className="h-10 w-auto" />
            </Link>
            <Link href="#contact" className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white">
              Contact
            </Link>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer id="contact" className="border-t border-neutral-200 bg-white">
          <div className="mx-auto max-w-5xl px-5 py-8 text-sm text-neutral-600">
            {SITE.name}. Phone and address coming soon.
          </div>
        </footer>
      </body>
    </html>
  )
}
