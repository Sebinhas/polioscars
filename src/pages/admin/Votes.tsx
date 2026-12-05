import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, type AdminVote } from '../../lib/api'
import { TEAM_LABEL } from '../../lib/types'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { ErrorNote } from '../../components/ErrorNote'

type Pending = { kind: 'vote'; vote: AdminVote } | { kind: 'user'; vote: AdminVote }

const fmt = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export function Votes() {
  const [votes, setVotes] = useState<AdminVote[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [pending, setPending] = useState<Pending | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      setVotes(await api.getAllVotes())
      setError(null)
    } catch {
      setError('No pudimos cargar los votos.')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const categories = useMemo(() => [...new Set(votes.map((v) => v.category_name))].sort((a, b) => a.localeCompare(b, 'es')), [votes])
  const voters = useMemo(() => new Set(votes.map((v) => v.voter_id)).size, [votes])

  const q = search.trim().toLowerCase()
  const visible = votes.filter(
    (v) =>
      (!q || v.voter_name.toLowerCase().includes(q) || v.voter_email.toLowerCase().includes(q)) &&
      (!category || v.category_name === category),
  )

  async function confirm() {
    if (!pending) return
    setBusy(true)
    try {
      if (pending.kind === 'vote') await api.deleteVote(pending.vote.vote_id)
      else await api.deleteUser(pending.vote.voter_id)
      setPending(null)
      await load()
    } catch {
      setError('No se pudo borrar.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-display text-2xl font-black">Votos</h2>
        <p className="text-xs text-white/60">
          {votes.length} votos de {voters} personas
        </p>
      </div>
      <ErrorNote>{error}</ErrorNote>
      <input className="gala-input" placeholder="Buscar por nombre o correo…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Buscar votante" />
      <select className="gala-input" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filtrar por categoría">
        <option value="" className="text-black">Todas las categorías</option>
        {categories.map((c) => (
          <option key={c} value={c} className="text-black">
            {c}
          </option>
        ))}
      </select>

      {visible.length === 0 && <p className="rounded-xl bg-white/[.06] px-4 py-6 text-center text-sm text-white/70">No hay votos que mostrar.</p>}

      <ul className="flex flex-col gap-2">
        {visible.map((v) => (
          <li key={v.vote_id} className="gala-card p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold break-words">{v.voter_name || '(sin nombre)'}</p>
                <p className="truncate text-xs text-white/60">{v.voter_email}</p>
              </div>
              <span className="shrink-0 text-[11px] text-white/50">{fmt.format(new Date(v.created_at))}</span>
            </div>
            <p className="mt-2 text-sm">
              <span className="text-white/70">
                {v.category_name} · {TEAM_LABEL[v.team]}
              </span>
              <br />
              <span className="font-bold text-dorado">→ {v.athlete_name}</span>
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setPending({ kind: 'vote', vote: v })} className="min-h-10 rounded-full border border-white/30 text-xs font-bold">
                Borrar voto
              </button>
              <button type="button" onClick={() => setPending({ kind: 'user', vote: v })} className="min-h-10 rounded-full border border-red-300/40 text-xs font-bold text-red-100">
                Borrar cuenta
              </button>
            </div>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={pending !== null}
        title={pending?.kind === 'user' ? '¿Borrar cuenta?' : '¿Borrar voto?'}
        message={
          pending?.kind === 'user'
            ? `Se borrará la cuenta de ${pending.vote.voter_name || pending.vote.voter_email} y todos sus votos.`
            : `El voto de ${pending?.vote.voter_name ?? ''} en “${pending?.vote.category_name ?? ''}”. Esa persona podrá votar de nuevo en esa categoría.`
        }
        busy={busy}
        onConfirm={confirm}
        onCancel={() => setPending(null)}
      />
    </div>
  )
}
