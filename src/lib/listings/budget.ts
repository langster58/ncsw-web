// Daily spending cap for the paid listing sources (Cars & Bids through Apify, Facebook
// Marketplace through ScrapeCreators). Brett set it at $5 a day (2026-12-17). Spending is
// read from the services' own accounts, so nothing has to be counted here: Apify reports
// each day's usage in dollars; ScrapeCreators reports credits left, compared with the
// first reading of the day. If spending can't be read, paid searches stop (fail closed).

import { cacheLife } from 'next/cache'

export const DAILY_CAP_USD = 5
// ScrapeCreators: $47 buys 25,000 credits, one credit per Marketplace search
const USD_PER_CREDIT = 47 / 25000

const today = () => new Date().toISOString().slice(0, 10)

const firstNumber = (o: unknown, keys: string[]): number | null => {
  if (!o || typeof o !== 'object') return null
  for (const k of keys) {
    const v = (o as Record<string, unknown>)[k]
    if (typeof v === 'number' && Number.isFinite(v)) return v
  }
  return null
}

const apifyToken = () =>
  process.env.APIFY_TOKEN ?? Object.keys(process.env).filter((k) => /^apify_api_[A-Za-z0-9]+$/.test(k)).pop() ?? null

async function apifyToday(): Promise<number | null> {
  const token = apifyToken()
  if (!token) return 0
  const res = await fetch('https://api.apify.com/v2/users/me/usage/monthly', {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) return null
  const body = (await res.json()) as { data?: { dailyServiceUsages?: Record<string, unknown>[] } }
  const days = body.data?.dailyServiceUsages
  if (!Array.isArray(days)) return null
  const day = days.find((d) => typeof d.date === 'string' && d.date.startsWith(today()))
  if (!day) return 0
  return firstNumber(day, ['totalUsageCreditsUsd', 'totalUsageCreditsUsdAfterVolumeDiscount', 'totalUsageCreditsUsdBeforeVolumeDiscount'])
}

async function scrapeCreatorsCredits(): Promise<number | null> {
  const key = process.env.SCRAPECREATORS_API_KEY
  if (!key) return null
  const res = await fetch('https://api.scrapecreators.com/v1/account/credit-balance', {
    headers: { 'x-api-key': key },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) return null
  const body = await res.json()
  const n = firstNumber(body, ['creditCount', 'credits', 'credit_balance', 'creditBalance', 'balance', 'remaining'])
  if (n == null) console.warn('[budget] credit balance shape', Object.keys(body ?? {}))
  return n
}

// The first credit reading of each day, kept for that day
async function creditsAtStartOf(day: string): Promise<number | null> {
  'use cache: remote'
  cacheLife({ stale: 86400, revalidate: 172800, expire: 172800 })
  void day
  const n = await scrapeCreatorsCredits()
  if (n == null) throw new Error('no credit reading') // not saved; tried again next time
  return n
}

export async function spentTodayUsd(): Promise<number | null> {
  try {
    const [apify, creditsNow, creditsStart] = await Promise.all([
      apifyToday(),
      process.env.SCRAPECREATORS_API_KEY ? scrapeCreatorsCredits() : Promise.resolve(0),
      process.env.SCRAPECREATORS_API_KEY ? creditsAtStartOf(today()).catch(() => null) : Promise.resolve(0),
    ])
    if (apify == null || creditsNow == null || creditsStart == null) return null
    // a top-up during the day makes the difference negative: count it as nothing spent
    return apify + Math.max(0, creditsStart - creditsNow) * USD_PER_CREDIT
  } catch (e) {
    console.warn('[budget] could not read spending', e instanceof Error ? e.message : e)
    return null
  }
}

export async function underCap(): Promise<boolean> {
  const spent = await spentTodayUsd()
  if (spent == null) return false
  if (spent >= DAILY_CAP_USD) console.info('[budget] daily cap reached', spent.toFixed(2))
  return spent < DAILY_CAP_USD
}
