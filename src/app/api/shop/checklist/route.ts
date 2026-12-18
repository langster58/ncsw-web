import { NextResponse, type NextRequest } from 'next/server'
import { ShopSession, fail } from '@/lib/shop/directus'
import { loadItems } from '@/lib/shop/items'

// The order's check-in list; the first visit copies the stage's questions onto the order.
export async function GET(req: NextRequest) {
  const s = new ShopSession(req)
  const order = Number(req.nextUrl.searchParams.get('order'))
  const stage = req.nextUrl.searchParams.get('stage') || 'check-in'
  if (!order) return NextResponse.json({ error: 'order is required' }, { status: 400 })
  try {
    let items = await loadItems(s, order)
    if (!items.length) {
      const qs = await s.json<{ id: number; step: string; sort: number; question: string; kind: string }[]>(
        `/items/check_questions?filter[stage][_eq]=${encodeURIComponent(stage)}&filter[active][_eq]=true&sort=sort&limit=-1`,
      )
      if (qs.length) {
        await s.json('/items/check_items', {
          method: 'POST',
          body: JSON.stringify(
            qs.map((q) => ({ order, question: q.id, stage, step: q.step, sort: q.sort, text: q.question, kind: q.kind, status: 'open' })),
          ),
        })
        items = await loadItems(s, order)
      }
    }
    return s.finish(NextResponse.json({ items }))
  } catch (e) {
    return fail(s, e)
  }
}
