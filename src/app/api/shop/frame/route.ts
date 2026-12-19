import { NextResponse, type NextRequest } from 'next/server'
import { ShopError, ShopSession, fail } from '@/lib/shop/directus'
import { loadItems } from '@/lib/shop/items'
import { checkFrames } from '@/lib/shop/check'

export const maxDuration = 60

// One or more frames (photos, or stills the phone took from a video) for one order:
// each is filed to the order, then the check prompt resolves whatever open items they show.
export async function POST(req: NextRequest) {
  const s = new ShopSession(req)
  try {
    const form = await req.formData()
    const order = Number(form.get('order'))
    const files = form.getAll('frame').filter((f): f is File => f instanceof File).slice(0, 8)
    if (!order || !files.length) return NextResponse.json({ error: 'order and at least one frame are required' }, { status: 400 })

    // file every frame first: the record keeps them whether or not they answer anything
    const ids: string[] = []
    const frames: { data: Uint8Array; mediaType: string }[] = []
    for (const f of files) {
      const up = new FormData()
      // Place check-in evidence in the controlled folder before sending file bytes.
      up.append('folder', '2fc192d6-b6f3-5407-b913-6de30a79564c')
      up.append('title', `Order ${order} check-in frame`)
      up.append('file', f, f.name || 'frame.jpg')
      const r = await s.fetch('/files', { method: 'POST', body: up })
      if (!r.ok) throw new ShopError(r.status, `Saving a frame failed: ${(await r.text()).slice(0, 200)}`)
      ids.push((await r.json()).data.id as string)
      frames.push({ data: new Uint8Array(await f.arrayBuffer()), mediaType: f.type || 'image/jpeg' })
    }

    const items = await loadItems(s, order)
    const open = items.filter((i) => i.status === 'open' || i.status === 'cant_tell')
    let resolved = 0
    if (open.length) {
      const answers = await checkFrames(frames, open, `Order ${order}.`)
      const now = new Date().toISOString()
      for (const a of answers) {
        await s.json(`/items/check_items/${a.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            status: a.verdict === 'ok' ? 'yes' : a.verdict === 'flag' ? 'no' : 'cant_tell',
            answer: a.answer,
            reading: a.reading,
            frame: ids[a.frame],
            resolved_by: 'Claude (frame check)',
            resolved_at: now,
          }),
        })
        if (a.verdict !== 'cant_tell') resolved++
      }
    }
    return s.finish(NextResponse.json({ items: await loadItems(s, order), filed: ids.length, resolved }))
  } catch (e) {
    return fail(s, e)
  }
}
