import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

// One tile per Car Report section: OK, Note or Stop (site spec, 2026-12-15).
const tone = { OK: 'bg-ok-soft text-ok', Note: 'bg-note-soft text-note', Stop: 'bg-stop-soft text-stop' }

export function StatusTile({ label, status }: { label: string; status: keyof typeof tone }) {
  return (
    <Card size="sm">
      <CardContent>
        <p className="text-sm text-muted-foreground">{label}</p>
        <Badge className={cn('mt-2', tone[status])}>{status}</Badge>
      </CardContent>
    </Card>
  )
}
