import { cx } from './cx'

// One tile per Car Report section: OK, Note or Stop (decided 2026-12-15).
const tone = {
  OK: 'bg-ok-soft text-ok',
  Note: 'bg-note-soft text-note',
  Stop: 'bg-stop-soft text-stop',
}

export function StatusTile({ label, status }: { label: string; status: keyof typeof tone }) {
  return (
    <div className="rounded-md border border-line p-4">
      <div className="text-small text-gray">{label}</div>
      <div className={cx('mt-2 inline-block rounded-full px-3 py-1 text-meta font-semibold', tone[status])}>{status}</div>
    </div>
  )
}
