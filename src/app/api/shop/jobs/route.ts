import { NextResponse, type NextRequest } from 'next/server'
import { ShopSession, fail } from '@/lib/shop/directus'
import type { Job } from '@/lib/shop/types'

// Jobs = orders. The list shows the newest first; POST starts a check-in on a new order.
export async function GET(req: NextRequest) {
  const s = new ShopSession(req)
  try {
    const fields = 'id,status,notes,date_created,garage_car.id,garage_car.mileage,garage_car.vehicle.year,garage_car.vehicle.make,garage_car.vehicle.model,garage_car.vehicle.trim'
    const jobs = await s.json<Job[]>('/items/orders?fields=' + fields + '&sort=-id&limit=50')
    const selected = Number(req.nextUrl.searchParams.get('order'))
    if (Number.isSafeInteger(selected) && selected > 0 && !jobs.some(j => j.id === selected)) {
      const match = await s.json<Job[]>('/items/orders?fields=' + fields + '&filter[id][_eq]=' + selected)
      jobs.unshift(...match)
    }
    const me = await s.json<{ first_name: string | null; email: string }>('/users/me?fields=first_name,email')
    return s.finish(NextResponse.json({ jobs, me }))
  } catch (e) {
    return fail(s, e)
  }
}

export async function POST(req: NextRequest) {
  const s = new ShopSession(req)
  const { label } = await req.json().catch(() => ({}))
  try {
    const job = await s.json<Job>('/items/orders', {
      method: 'POST',
      body: JSON.stringify({ status: 'check-in', notes: String(label || 'New check-in').slice(0, 200) }),
    })
    return s.finish(NextResponse.json({ job }))
  } catch (e) {
    return fail(s, e)
  }
}
