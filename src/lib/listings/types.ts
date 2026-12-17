// One car for sale, from any source. We keep only what a card needs: the photo, the
// link back to the listing, the price and where it is. The listing itself stays on the
// seller's site; every card links there.

export type Source = 'autolist' | 'bat' | 'craigslist' | 'facebook' | 'carsandbids'

export const SOURCE_NAMES: Record<Source, string> = {
  autolist: 'Autolist',
  bat: 'Bring a Trailer',
  craigslist: 'Craigslist',
  facebook: 'Facebook Marketplace',
  carsandbids: 'Cars & Bids',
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
  /** what the source says about the car itself; any of these may be missing */
  facts?: Facts
  vin?: string | null
  /** this car matched to our vehicle record: its trim row, our system prices for it, its factory audio */
  fit?: Fit | null
}

export type Fit = {
  vehicleId: string
  /** "SS Coupe" */
  variant: string
  /** cheapest and dearest of our systems for this exact car */
  sysLo: number | null
  sysHi: number | null
  /** the factory systems this car could have; one = settled, more = the owner checks */
  audio: string[]
  /** how the match was made */
  by: 'listing' | 'vin'
}

export type Facts = {
  trim?: string | null
  /** odometer miles */
  mileage?: number | null
  body?: string | null
  /** trucks: crew, extended or regular */
  cab?: string | null
  drive?: string | null
  transmission?: string | null
  engine?: string | null
  fuel?: string | null
  exterior?: string | null
  interior?: string | null
  owners?: number | null
  accidents?: number | null
  frameDamage?: boolean | null
  salvage?: boolean | null
  /** the source's price rating, e.g. "Good Deal" */
  deal?: string | null
  dealer?: string | null
  state?: string | null
  /** when the listing went up, epoch ms */
  listedAt?: number | null
  priceDrop?: boolean | null
  mpg?: number | null
  /** equipment named by the source: Navigation, Backup camera, … */
  features?: string[]
}

/** null = nationwide */
export type Area = { zip: string; radius: number } | null

export type CarQuery = { year: number; make: string; model: string; trim?: string | null }
