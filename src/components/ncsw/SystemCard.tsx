import Link from 'next/link'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { PriceFrom } from './PriceFrom'

// One system on the vehicle page (site spec): an image of the integration (not a
// specific car), a paragraph or two with blue terms, and the "From" price at the foot
// beside "See this system". Listed lowest price first. Built on the shadcn/ui Card.
export function SystemCard({ name, image, children, price, href }: {
  name: string
  image?: { src: string; alt: string }
  children: ReactNode
  price: number | null
  href: string
}) {
  return (
    <Card className="rounded-lg">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image.src} alt={image.alt} className="aspect-[16/9] w-full bg-media object-cover" />
      ) : (
        <div className="flex aspect-[16/9] w-full items-center justify-center bg-muted text-xs text-faint">Image to come</div>
      )}
      <CardHeader>
        <CardTitle className="font-sans text-h4 font-semibold">{name}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 text-base text-body">{children}</CardContent>
      <CardFooter className="items-end justify-between gap-4">
        <PriceFrom amount={price} />
        <Button asChild variant="link" className="px-0">
          <Link href={href}>See this system</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
