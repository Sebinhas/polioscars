import { useCallback, useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { rankResults } from '../../lib/results'
import { TEAMS, TEAM_LABEL, type CategoryResult } from '../../lib/types'
import { ErrorNote } from '../../components/ErrorNote'

function VotingSwitch({ open, busy, onToggle }: { open: boolean; busy: boolean; onToggle: () => void }) {
  const label = open ? 'Votaciones abiertas' : 'Votaciones cerradas'
  return (
    <div className="gala-card flex items-center justify-between gap-3 p-4">
      <div>
        <p className="font-bold">{label}</p>
        <p className="text-xs text-white/65">{open ? 'Todos pueden votar.' : 'Nadie puede votar. Los votantes ven el aviso de cierre.'}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={open}
        aria-label={label}
        disabled={busy}
        onClick={onToggle}
        className={`relative h-8 w-14 shrink-0 rounded-full transition disabled:opacity-60 ${open ? 'bg-dorado' : 'bg-white/20'}`}
      >
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${open ? 'left-7' : 'left-1'}`} />
      </button>
    </div>
  )
}

function CategoryCard({ c }: { c: CategoryResult }) {
  const top = c.nominees[0]?.votes ?? 0
  const tie = c.winners.length > 1
  return (
    <section className="gala-card p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-lg font-bold italic leading-snug">{c.name}</h3>
        <span className="shrink-0 text-xs text-white/60">{c.total} votos</span>
      </div>
      {tie && <span className="mt-1 inline-block rounded-full bg-dorado/20 px-2 py-0.5 text-[11px] font-bold text-dorado">Empate</span>}
      <ul className="mt-3 flex flex-col gap-2.5">
        {c.nominees.map((n) => {
          const win = c.winners.includes(n.athlete_id)
          return (
            <li key={n.athlete_id} className="text-sm">
              <div className="flex justify-between gap-2">
                <span className={`min-w-0 break-words ${win ? 'font-extrabold text-dorado' : ''}`}>{win ? `🏆 ${n.name}` : n.name}</span>
                <span className="shrink-0 tabular-nums">{n.votes}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-dorado" style={{ width: top ? `${(n.votes / top) * 100}%` : '0%' }} />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function Results() {
  const [results, setResults] = useState<CategoryResult[] | null>(null)
  const [open, setOpen] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [rows, isOpen] = await Promise.all([api.getResults(), api.getVotingOpen()])
      setResults(rankResults(rows))
      setOpen(isOpen)
      setError(null)
    } catch {
      setError('No pudimos cargar los resultados.')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function toggle() {
    if (open === null) return
    setBusy(true)
    try {
      await api.setVotingOpen(!open)
      setOpen(!open)
    } catch {
      setError('No se pudo cambiar el estado de las votaciones.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ErrorNote>{error}</ErrorNote>
      {open !== null && <VotingSwitch open={open} busy={busy} onToggle={toggle} />}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-black">Resultados</h2>
        <button type="button" onClick={() => load()} className="min-h-11 px-2 text-xs font-semibold text-dorado">
          Actualizar ↻
        </button>
      </div>
      {results?.length === 0 && <p className="text-sm text-white/70">Aún no hay categorías con nominados.</p>}
      {TEAMS.map((t) => {
        const list = results?.filter((r) => r.team === t) ?? []
        if (!list.length) return null
        return (
          <div key={t} className="flex flex-col gap-3">
            <p className="kicker">{TEAM_LABEL[t]}</p>
            {list.map((c) => (
              <CategoryCard key={c.category_id} c={c} />
            ))}
          </div>
        )
      })}
    </div>
  )
}
