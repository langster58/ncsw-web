// Shop side: talks to Directus as the signed-in shop user (their own Directus account).
// The access and refresh tokens live in httpOnly cookies; nothing is stored in code or env.
import { NextResponse, type NextRequest } from 'next/server'

export const BASE = (process.env.DIRECTUS_URL ?? 'https://directus-latest-g9tm.onrender.com').replace(/\/$/, '')
const AT = 'shop_at'
const RT = 'shop_rt'

type Tokens = { access_token: string; refresh_token: string; expires: number }

export function setTokens(res: NextResponse, t: Tokens) {
  const base = { httpOnly: true, secure: true, sameSite: 'lax' as const, path: '/' }
  res.cookies.set(AT, t.access_token, { ...base, maxAge: Math.floor(t.expires / 1000) })
  res.cookies.set(RT, t.refresh_token, { ...base, maxAge: 60 * 60 * 24 * 7 })
}

export function clearTokens(res: NextResponse) {
  res.cookies.delete(AT)
  res.cookies.delete(RT)
}

export async function login(email: string, password: string): Promise<Tokens | null> {
  const r = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, mode: 'json' }),
    cache: 'no-store',
  })
  if (!r.ok) return null
  return (await r.json()).data as Tokens
}

async function refresh(rt: string): Promise<Tokens | null> {
  const r = await fetch(`${BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: rt, mode: 'json' }),
    cache: 'no-store',
  })
  if (!r.ok) return null
  return (await r.json()).data as Tokens
}

// A session for one request: calls Directus with the user's token, refreshing once if it
// has expired; any new tokens are written onto the response by `finish`.
export class ShopSession {
  private at?: string
  private rt?: string
  private fresh?: Tokens
  constructor(req: NextRequest) {
    this.at = req.cookies.get(AT)?.value
    this.rt = req.cookies.get(RT)?.value
  }
  get signedIn() {
    return Boolean(this.at || this.rt)
  }
  async fetch(path: string, init: RequestInit = {}): Promise<Response> {
    const go = (tok?: string) =>
      fetch(`${BASE}${path}`, {
        ...init,
        cache: 'no-store',
        headers: { ...(init.headers ?? {}), ...(tok ? { Authorization: `Bearer ${tok}` } : {}) },
      })
    let r = this.at ? await go(this.at) : new Response(null, { status: 401 })
    if ((r.status === 401 || r.status === 403) && this.rt && !this.fresh) {
      const t = await refresh(this.rt)
      if (t) {
        this.fresh = t
        this.at = t.access_token
        this.rt = t.refresh_token
        r = await go(this.at)
      }
    }
    return r
  }
  async json<T>(path: string, init: RequestInit = {}): Promise<T> {
    const r = await this.fetch(path, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
    })
    if (!r.ok) throw new ShopError(r.status, await r.text())
    if (r.status === 204) return undefined as T
    return (await r.json()).data as T
  }
  finish(res: NextResponse) {
    if (this.fresh) setTokens(res, this.fresh)
    return res
  }
}

export class ShopError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

export function fail(s: ShopSession, e: unknown) {
  const status = e instanceof ShopError ? (e.status === 403 ? 401 : e.status) : 500
  const res = NextResponse.json({ error: e instanceof Error ? e.message.slice(0, 300) : 'error' }, { status })
  return s.finish(res)
}
