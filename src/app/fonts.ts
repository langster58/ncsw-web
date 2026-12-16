import localFont from 'next/font/local'

// Creato Display is the only embedded face: page titles and list headings only.
// SF Pro and SF Mono are called by system name (see globals.css) and never embedded:
// Apple's licence covers Apple platforms; elsewhere the system's own sans and mono stand in.
export const creato = localFont({
  variable: '--font-creato',
  display: 'swap',
  src: [
    { path: '../fonts/CreatoDisplay-Bold.woff2', weight: '700' },
    { path: '../fonts/CreatoDisplay-ExtraBold.woff2', weight: '800' },
  ],
})
