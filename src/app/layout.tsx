import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import Image from 'next/image'
import Link from 'next/link'
import { SITE } from '@/lib/site'
import './globals.css'

const geist = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })

export const metadata: Metadata = {
  title: `${SITE.name} | Car audio systems built for your vehicle`,
  description: 'Engineered car audio systems, designed for your exact vehicle and installed by NCSW.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-neutral-50 text-neutral-900">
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
