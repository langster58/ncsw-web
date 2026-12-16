// "From $X": a small label over a larger number, always at the foot of a system card
// (decided 2026-12-15). Whole dollars on cards; cents only on the system page total.
export function PriceFrom({ amount, label = 'From' }: { amount: number | null; label?: string }) {
  return (
    <div className="leading-none">
      <div className="text-meta text-gray">{label}</div>
      <div className="mt-1 font-display text-h3 font-bold text-ink">
        {amount == null ? 'Ask us' : `$${Math.round(amount).toLocaleString('en-US')}`}
      </div>
    </div>
  )
}
