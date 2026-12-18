import { NextResponse, type NextRequest } from 'next/server'
import { ShopSession, fail } from '@/lib/shop/directus'

// Answer or overrule one item by hand (typed readings, signatures, an overrule with its reason).
export async function PATCH(req: NextRequest) {
  const s = new ShopSession(req)
  const b = await req.json().catch(() => ({}))
  const id = Number(b.id)
  const status = String(b.status ?? '')
  if (!id || !['open', 'yes', 'no', 'cant_tell', 'overruled'].includes(status)) {
    return NextResponse.json({ error: 'id and a valid status are required' }, { status: 400 })
  }
  if (status === 'overruled' && !String(b.overrule_reason ?? '').trim()) {
    return NextResponse.json({ error: 'An overrule needs a reason' }, { status: 400 })
  }
  try {
    const me = await s.json<{ first_name: string | null; email: string }>('/users/me?fields=first_name,email')
    const patch: Record<string, unknown> = {
      status,
      resolved_by: status === 'open' ? null : me.first_name || me.email,
      resolved_at: status === 'open' ? null : new Date().toISOString(),
    }
    for (const k of ['answer', 'reading', 'overrule_reason'] as const) if (k in b) patch[k] = b[k] === '' ? null : b[k]
    const item = await s.json(`/items/check_items/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
    return s.finish(NextResponse.json({ item }))
  } catch (e) {
    return fail(s, e)
  }
}
