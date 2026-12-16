// The factory audio overview form (decided 2026-12-14): one sentence, then three short
// facts, e.g. "Fender amp · Factory sub · CarPlay built in".
export function FactTiles({ sentence, facts }: { sentence: string; facts: [string, string, string] | string[] }) {
  return (
    <div>
      <p className="text-body text-body">{sentence}</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {facts.map((f) => (
          <li key={f} className="rounded-sm bg-surface px-3 py-2 text-small font-medium text-ink">{f}</li>
        ))}
      </ul>
    </div>
  )
}
