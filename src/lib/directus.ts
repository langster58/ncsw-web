// Directus data access for the Next.js site. Runs on the server (Server
// Components), so it calls Directus directly: no CORS proxy needed.
// Read-only, anonymous public role. Never put a token in this file.

const BASE = (process.env.DIRECTUS_URL ?? 'https://directus-latest-g9tm.onrender.com').replace(/\/$/, '')

export type ItemsQuery = {
  fields?: string[]
  filter?: Record<string, unknown>
  search?: string
  sort?: string[]
  limit?: number
  offset?: number
  page?: number
  groupBy?: string[]
  aggregate?: Record<string, string>
}

function buildParams(q: ItemsQuery): string {
  const p = new URLSearchParams()
  if (q.fields?.length) p.set('fields', q.fields.join(','))
  if (q.filter) p.set('filter', JSON.stringify(q.filter))
  if (q.search) p.set('search', q.search)
  if (q.sort?.length) p.set('sort', q.sort.join(','))
  if (q.limit !== undefined) p.set('limit', String(q.limit))
  if (q.offset !== undefined) p.set('offset', String(q.offset))
  if (q.page !== undefined) p.set('page', String(q.page))
  if (q.groupBy?.length) p.set('groupBy', q.groupBy.join(','))
  if (q.aggregate) for (const [fn, field] of Object.entries(q.aggregate)) p.set(`aggregate[${fn}]`, field)
  const s = p.toString()
  return s ? `?${s}` : ''
}

export class DirectusError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string): Promise<T> {
  // Cache each read for 5 minutes so price changes show up quickly.
  const res = await fetch(`${BASE}${path}`, { headers: { Accept: 'application/json' }, next: { revalidate: 300 } })
  if (!res.ok) {
    let detail = res.statusText
    try {
      const body = await res.json()
      detail = body?.errors?.[0]?.message ?? detail
    } catch {}
    throw new DirectusError(res.status, `Directus ${res.status}: ${detail}`)
  }
  const body = await res.json()
  return body.data as T
}

export function getItems<T>(collection: string, query: ItemsQuery = {}): Promise<T[]> {
  return request<T[]>(`/items/${collection}${buildParams(query)}`)
}
