import type { ShopSession } from './directus'
import type { CheckItem } from './types'

const FIELDS = 'id,order,question,stage,step,sort,text,kind,status,answer,reading,frame,overrule_reason,resolved_by,resolved_at,question.stop_rule'

type Row = Omit<CheckItem, 'question'> & { question: { stop_rule: string | null } | null }

export async function loadItems(s: ShopSession, order: number): Promise<CheckItem[]> {
  const rows = await s.json<Row[]>(
    `/items/check_items?filter[order][_eq]=${order}&fields=${FIELDS}&sort=sort&limit=-1`,
  )
  return rows.map((r) => ({ ...r, question: null, stop_rule: r.question?.stop_rule ?? null }))
}

