'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import type { CheckItem, Job } from '@/lib/shop/types'
import { imageFrame, videoFrames, videoStill } from './frames'

type Me = { first_name: string | null; email: string }

const STEP_NAMES: Record<string, string> = {
  '2.1': 'Paperwork and identity',
  '2.2': 'Condition record',
  '2.3': 'Warning lights and scan',
  '2.4': 'Electrical baseline',
  '2.5': 'Factory system',
  '2.6': 'Space check',
  '2.7': 'Customer acknowledgment',
}

const STATUS: Record<CheckItem['status'], { label: string; tone: string }> = {
  open: { label: 'Open', tone: 'border-border text-muted-foreground' },
  yes: { label: 'Resolved', tone: 'border-foreground bg-foreground text-white' },
  no: { label: 'Flagged', tone: 'border-destructive bg-destructive text-white' },
  cant_tell: { label: "Can't tell", tone: 'border-amber-500 bg-amber-100 text-amber-900' },
  overruled: { label: 'Overruled', tone: 'border-foreground text-foreground' },
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(path, init)
  const body = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(body.error || `Request failed (${r.status})`), { status: r.status })
  return body as T
}

function carLabel(job: Job) {
  const car = job.garage_car?.vehicle
  return car ? [car.year, car.make, car.model, car.trim].filter(Boolean).join(' ') : ''
}

export function ShopApp() {
  const [state, setState] = useState<'loading' | 'signedOut' | 'ready'>('loading')
  const [me, setMe] = useState<Me | null>(null)
  const [jobs, setJobs] = useState<Job[]>([])
  const [job, setJob] = useState<Job | null>(null)

  const loadJobs = useCallback(async () => {
    try {
      const order = Number(new URLSearchParams(window.location.search).get('order'))
      const d = await api<{ jobs: Job[]; me: Me }>('/api/shop/jobs' + (order > 0 ? '?order=' + order : ''))
      if (order) setJob(d.jobs.find(j => j.id === order) ?? null)
      setJobs(d.jobs)
      setMe(d.me)
      setState('ready')
    } catch (e) {
      if ((e as { status?: number }).status === 401) setState('signedOut')
      else throw e
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(loadJobs)
  }, [loadJobs])

  if (state === 'loading') return <Shell><p className="text-muted-foreground">Loading…</p></Shell>
  if (state === 'signedOut') return <SignIn onDone={loadJobs} />
  if (job) return <JobView job={job} onBack={() => { window.history.replaceState(null, '', '/shop'); setJob(null); loadJobs() }} />
  return (
    <Shell>
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="font-display text-5xl font-extrabold tracking-tight">Shop</h1>
        <div className="text-sm text-muted-foreground">
          {me?.first_name || me?.email}{' '}
          <button className="underline" onClick={async () => { await api('/api/shop/logout', { method: 'POST' }); setState('signedOut') }}>
            Sign out
          </button>
        </div>
      </div>
      <NewJob onCreated={(j) => setJob(j)} />
      <h2 className="mt-10 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Jobs</h2>
      <ul className="mt-2 divide-y divide-border border-y border-border">
        {jobs.length === 0 && <li className="py-4 text-muted-foreground">No jobs yet.</li>}
        {jobs.map((j) => (
          <li key={j.id}>
            <button className="flex w-full items-baseline justify-between gap-4 py-4 text-left hover:bg-muted" onClick={() => setJob(j)}>
              <span className="font-medium">{carLabel(j) || j.notes || `Order ${j.id}`}</span>
              <span className="font-mono text-sm text-muted-foreground">#{j.id} · {j.status ?? '—'}</span>
            </button>
          </li>
        ))}
      </ul>
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-3xl px-5 py-8">{children}</div>
}

function SignIn({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <Shell>
      <h1 className="font-display text-5xl font-extrabold tracking-tight">Shop sign-in</h1>
      <p className="mt-2 text-muted-foreground">Use your NCSW admin account.</p>
      <form
        className="mt-6 flex max-w-sm flex-col gap-3"
        onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true)
          setErr('')
          try {
            await api('/api/shop/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
            onDone()
          } catch (e) {
            setErr((e as Error).message)
          } finally {
            setBusy(false)
          }
        }}
      >
        <Input type="email" autoComplete="username" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input type="password" autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {err && <p className="text-sm text-destructive">{err}</p>}
        <Button type="submit" size="lg" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
      </form>
    </Shell>
  )
}

function NewJob({ onCreated }: { onCreated: (j: Job) => void }) {
  const [label, setLabel] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <form
      className="mt-8 flex gap-2"
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        try {
          const d = await api<{ job: Job }>('/api/shop/jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ label }) })
          onCreated(d.job)
        } finally {
          setBusy(false)
        }
      }}
    >
      <Input placeholder="Car and customer, e.g. 2019 Civic, Dana" value={label} onChange={(e) => setLabel(e.target.value)} />
      <Button type="submit" size="lg" disabled={busy}>Start a check-in</Button>
    </form>
  )
}

function JobView({ job, onBack }: { job: Job; onBack: () => void }) {
  const [items, setItems] = useState<CheckItem[]>([])
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [live, setLive] = useState(false)
  const sending = useRef(false)

  useEffect(() => {
    api<{ items: CheckItem[] }>(`/api/shop/checklist?order=${job.id}`).then((d) => setItems(d.items)).catch((e) => setErr(e.message))
  }, [job.id])

  const send = useCallback(
    async (blobs: Blob[]) => {
      if (!blobs.length || sending.current) return
      sending.current = true
      setBusy(`Checking ${blobs.length} frame${blobs.length > 1 ? 's' : ''}…`)
      setErr('')
      try {
        const form = new FormData()
        form.append('order', String(job.id))
        blobs.slice(0, 8).forEach((b, i) => form.append('frame', b, `frame-${Date.now()}-${i}.jpg`))
        const d = await api<{ items: CheckItem[]; resolved: number }>('/api/shop/frame', { method: 'POST', body: form })
        setItems(d.items)
      } catch (e) {
        setErr((e as Error).message)
      } finally {
        sending.current = false
        setBusy('')
      }
    },
    [job.id],
  )

  async function pick(files: FileList | null) {
    if (!files?.length) return
    setBusy('Preparing frames…')
    const blobs: Blob[] = []
    for (const f of Array.from(files)) {
      if (f.type.startsWith('video/')) blobs.push(...(await videoFrames(f)))
      else blobs.push(await imageFrame(f))
    }
    for (let i = 0; i < blobs.length; i += 8) await send(blobs.slice(i, i + 8))
  }

  async function patch(id: number, body: Record<string, unknown>) {
    try {
      await api('/api/shop/item', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...body }) })
      const d = await api<{ items: CheckItem[] }>(`/api/shop/checklist?order=${job.id}`)
      setItems(d.items)
    } catch (e) {
      setErr((e as Error).message)
    }
  }

  const open = items.filter((i) => i.status === 'open' || i.status === 'cant_tell').length
  const flagged = items.filter((i) => i.status === 'no').length
  const steps = [...new Set(items.map((i) => i.step))]

  return (
    <Shell>
      <button className="text-sm underline" onClick={onBack}>← Jobs</button>
      <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight">{carLabel(job) || job.notes || `Order ${job.id}`}</h1>
      {carLabel(job) && <p className="text-muted-foreground">{job.notes} {job.garage_car?.mileage != null && ` · ${job.garage_car.mileage.toLocaleString()} mi`}</p>}
      <p className="mt-1 font-mono text-sm text-muted-foreground">
        Check-in · #{job.id} · {items.length - open} of {items.length} resolved{flagged ? ` · ${flagged} flagged` : ''}
      </p>
      <div className="mt-3 h-1 w-full bg-muted">
        <div className="h-1 bg-foreground transition-all" style={{ width: `${items.length ? ((items.length - open) / items.length) * 100 : 0}%` }} />
      </div>

      <div className="sticky top-0 z-10 mt-6 flex flex-wrap items-center gap-2 border-b border-border bg-background py-3">
        <label className="cursor-pointer bg-foreground px-4 py-2 text-sm font-medium text-white">
          Add photos or video
          <input type="file" accept="image/*,video/*" capture="environment" multiple className="hidden" onChange={(e) => { pick(e.target.files); e.target.value = '' }} />
        </label>
        <Button variant="outline" onClick={() => setLive((v) => !v)}>{live ? 'Stop live camera' : 'Live camera'}</Button>
        {busy && <span className="text-sm text-muted-foreground">{busy}</span>}
        {!busy && open === 0 && items.length > 0 && <span className="text-sm font-medium">Every check-in item is resolved.</span>}
      </div>
      {live && <LiveCamera onFrame={(b) => send([b])} />}
      {err && <p className="mt-3 text-sm text-destructive">{err}</p>}

      {steps.map((step) => (
        <section key={step} className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{step} {STEP_NAMES[step] ?? ''}</h2>
          <ul className="mt-2 divide-y divide-border border-y border-border">
            {items.filter((i) => i.step === step).map((i) => <ItemRow key={i.id} item={i} onPatch={(b) => patch(i.id, b)} />)}
          </ul>
        </section>
      ))}
    </Shell>
  )
}

function ItemRow({ item, onPatch }: { item: CheckItem; onPatch: (b: Record<string, unknown>) => void }) {
  const [mode, setMode] = useState<'' | 'answer' | 'overrule'>('')
  const [text, setText] = useState('')
  const [reading, setReading] = useState('')
  const s = STATUS[item.status]
  return (
    <li className="py-4">
      <div className="flex items-start gap-3">
        <Badge className={`shrink-0 rounded-none border ${s.tone}`}>{s.label}</Badge>
        <div className="min-w-0 flex-1">
          <p className="font-medium">{item.text}</p>
          {item.answer && <p className="mt-1 font-light text-muted-foreground">{item.answer}</p>}
          {item.reading && <p className="mt-1 font-mono text-sm">{item.reading}</p>}
          {item.overrule_reason && <p className="mt-1 text-sm">Overruled: {item.overrule_reason}</p>}
          {item.status === 'no' && item.stop_rule && <p className="mt-1 text-sm text-destructive">{item.stop_rule}</p>}
          {item.resolved_by && <p className="mt-1 font-mono text-xs text-muted-foreground">{item.resolved_by}{item.resolved_at ? ` · ${new Date(item.resolved_at).toLocaleString()}` : ''}</p>}
          <div className="mt-2 flex flex-wrap gap-3 text-sm">
            {(item.status === 'open' || item.status === 'cant_tell') && <button className="underline" onClick={() => setMode('answer')}>Answer by hand</button>}
            {(item.status === 'no' || item.status === 'cant_tell') && <button className="underline" onClick={() => setMode('overrule')}>Overrule</button>}
            {item.status !== 'open' && <button className="underline" onClick={() => onPatch({ status: 'open', answer: '', reading: '', overrule_reason: '' })}>Reopen</button>}
          </div>
          {mode && (
            <form
              className="mt-3 flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (mode === 'overrule') onPatch({ status: 'overruled', overrule_reason: text })
                else onPatch({ status: 'yes', answer: text || null, reading: reading || null })
                setMode('')
                setText('')
                setReading('')
              }}
            >
              <Input placeholder={mode === 'overrule' ? 'Reason for the overrule' : 'What you found'} value={text} onChange={(e) => setText(e.target.value)} required={mode === 'overrule'} />
              {mode === 'answer' && <Input placeholder="Reading, with unit (optional)" value={reading} onChange={(e) => setReading(e.target.value)} />}
              <div className="flex gap-2">
                <Button type="submit">{mode === 'overrule' ? 'Overrule' : 'Mark resolved'}</Button>
                {mode === 'answer' && <Button type="button" variant="destructive" onClick={() => { onPatch({ status: 'no', answer: text || null, reading: reading || null }); setMode('') }}>Flag</Button>}
                <Button type="button" variant="ghost" onClick={() => setMode('')}>Cancel</Button>
              </div>
            </form>
          )}
        </div>
        {item.frame && (
          // eslint-disable-next-line @next/next/no-img-element
          <a href={`/api/shop/asset?id=${item.frame}`} target="_blank" rel="noreferrer"><img src={`/api/shop/asset?id=${item.frame}`} alt="Frame that answered this" className="h-20 w-28 shrink-0 object-cover" /></a>
        )}
      </div>
    </li>
  )
}

// The phone or shop camera, checked every few seconds while it is on.
function LiveCamera({ onFrame }: { onFrame: (b: Blob) => void }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    let stream: MediaStream | null = null
    let timer: ReturnType<typeof setInterval> | undefined
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 } }, audio: false })
      .then((s) => {
        stream = s
        if (ref.current) {
          ref.current.srcObject = s
          ref.current.play()
        }
        timer = setInterval(async () => {
          const v = ref.current
          if (v && v.videoWidth) onFrame(await videoStill(v))
        }, 5000)
      })
      .catch(() => setErr('The camera could not be opened. Allow camera access for this site and try again.'))
    return () => {
      if (timer) clearInterval(timer)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [onFrame])
  return (
    <div className="mt-3">
      <video ref={ref} muted playsInline className="w-full bg-black" />
      <p className="mt-1 text-xs text-muted-foreground">A frame is checked every 5 seconds. Point the camera at what the open items ask about.</p>
      {err && <p className="text-sm text-destructive">{err}</p>}
    </div>
  )
}
