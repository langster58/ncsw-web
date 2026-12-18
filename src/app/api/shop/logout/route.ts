import { NextResponse } from 'next/server'
import { clearTokens } from '@/lib/shop/directus'

export async function POST() {
  const res = NextResponse.json({ ok: true })
  clearTokens(res)
  return res
}
