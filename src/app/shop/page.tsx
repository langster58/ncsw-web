import type { Metadata } from 'next'
import { ShopApp } from '@/components/shop/ShopApp'

export const metadata: Metadata = { title: 'Shop | NCSW', robots: { index: false, follow: false } }

// The shop side: sign in, pick a job, and let the cameras resolve its checklist.
export default function ShopPage() {
  return <ShopApp />
}
