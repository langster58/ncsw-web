import { NextResponse, type NextRequest } from 'next/server'
import { ShopSession } from '@/lib/shop/directus'

// Frames are private files; the shop screen shows them through the signed-in session.
export async function GET(req: NextRequest) {
  const s = new ShopSession(req)
  const id = req.nextUrl.searchParams.get('id') ?? ''
  if (!/^[0-9a-f-]{36}$/.test(id)) return NextResponse.json({ error: 'bad id' }, { status: 400 })
  const r = await s.fetch(`/assets/${id}?width=1200&quality=80`)
  if (!r.ok) return s.finish(NextResponse.json({ error: 'not found' }, { status: r.status }))
  const res = new NextResponse(r.body, {
    headers: { 'Content-Type': r.headers.get('content-type') ?? 'image/jpeg', 'Cache-Control': 'private, max-age=3600' },
  })
  return s.finish(res)
}
