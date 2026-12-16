// One car for sale, from any source. We keep only what a card needs: the photo, the
// link back to the listing, the price and where it is. The listing itself stays on the
// seller's site; every card links there.

export type Source = 'ebay' | 'bat' | 'dealer'

export const SOURCE_NAMES: Record<Source, string> = {
  ebay: 'eBay Motors',
  bat: 'Bring a Trailer',
  dealer: 'Dealer sites',
}

export type Listing = {
  id: string
  source: Source
  title: string
  price: number | null
  bid: number | null
  auction: boolean
  image: string | null
  url: string
  /** "Cleveland, OH" or "OH 441**"; null when the source does not say */
  location?: string | null
  /** distance from the visitor's ZIP, when they gave one and the source says where */
  miles?: number | null
  /** auction end, epoch seconds */
  endsAt?: number | null
}

/** null = nationwide */
export type Area = { zip: string; radius: number } | null

export type CarQuery = { year: number; make: string; model: string; trim?: string | null }
