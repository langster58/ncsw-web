import localFont from 'next/font/local'

// Self-hosted, so pages never wait on a font service. Creato Display is for display
// headings only; Inter carries all text and UI; IBM Plex Mono carries measured numbers.
export const creato = localFont({
  variable: '--font-creato',
  display: 'swap',
  src: [
    { path: '../fonts/CreatoDisplay-Regular.woff2', weight: '400' },
    { path: '../fonts/CreatoDisplay-Medium.woff2', weight: '500' },
    { path: '../fonts/CreatoDisplay-Bold.woff2', weight: '700' },
    { path: '../fonts/CreatoDisplay-ExtraBold.woff2', weight: '800' },
  ],
})

export const inter = localFont({
  variable: '--font-inter',
  display: 'swap',
  src: [{ path: '../fonts/Inter-Variable.woff2', weight: '100 900' }],
})

export const plexMono = localFont({
  variable: '--font-plex-mono',
  display: 'swap',
  src: [
    { path: '../fonts/IBMPlexMono-Regular.woff2', weight: '400' },
    { path: '../fonts/IBMPlexMono-Medium.woff2', weight: '500' },
  ],
})
