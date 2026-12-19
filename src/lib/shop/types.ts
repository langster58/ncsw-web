export type CheckStatus = 'open' | 'yes' | 'no' | 'cant_tell' | 'overruled'

export type CheckItem = {
  id: number
  order: number
  question: number | null
  stage: string
  step: string
  sort: number
  text: string
  kind: string
  status: CheckStatus
  answer: string | null
  reading: string | null
  frame: string | null
  overrule_reason: string | null
  resolved_by: string | null
  resolved_at: string | null
  stop_rule?: string | null
}

export type Job = { garage_car?: { id: number; mileage: number | null; vehicle: {year: number; make: string; model: string; trim: string} | null } | null; id: number; status: string | null; notes: string | null; date_created: string | null }
