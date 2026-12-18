import { NextResponse, type NextRequest } from 'next/server'
import { login, setTokens } from '@/lib/shop/directus'

export async function POST(req: NextRequest) {
  const { email, password } = await req.json().catch(() => ({}))
  if (!email || !password) return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
  const t = await login(String(email), String(password))
  if (!t) return NextResponse.json({ error: 'That email and password did not work' }, { status: 401 })
  const res = NextResponse.json({ ok: true })
  setTokens(res, t)
  return res
}
