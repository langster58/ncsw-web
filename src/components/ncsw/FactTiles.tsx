import { Badge } from '@/components/ui/badge'

// The factory audio overview (site spec, 2026-12-14): one sentence, then three short
// facts, e.g. "Fender amp · Factory sub · CarPlay built in". Facts are shadcn/ui Badges.
export function FactTiles({ sentence, facts }: { sentence: string; facts: string[] }) {
  return (
    <div>
      <p className="text-base text-body">{sentence}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {facts.map((f) => <Badge key={f} variant="secondary">{f}</Badge>)}
      </div>
    </div>
  )
}
