import type { CategoryResult, ResultRow } from './types'

const TEAM_ORDER = { femenino: 0, masculino: 1 } as const

export function rankResults(rows: ResultRow[]): CategoryResult[] {
  const groups = new Map<string, CategoryResult>()
  for (const r of rows) {
    let g = groups.get(r.category_id)
    if (!g) {
      g = { category_id: r.category_id, name: r.category_name, team: r.team, sort_order: r.sort_order, total: 0, nominees: [], winners: [] }
      groups.set(r.category_id, g)
    }
    const votes = Number(r.votes)
    g.nominees.push({ athlete_id: r.athlete_id, name: r.athlete_name, votes })
    g.total += votes
  }
  for (const g of groups.values()) {
    g.nominees.sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name, 'es'))
    const max = g.nominees[0]?.votes ?? 0
    g.winners = max > 0 ? g.nominees.filter((n) => n.votes === max).map((n) => n.athlete_id) : []
  }
  return [...groups.values()].sort(
    (a, b) => TEAM_ORDER[a.team] - TEAM_ORDER[b.team] || a.sort_order - b.sort_order || a.name.localeCompare(b.name, 'es'),
  )
}
