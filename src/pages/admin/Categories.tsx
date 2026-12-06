import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../../lib/api'
import { TEAMS, TEAM_LABEL, type Athlete, type Category, type Nomination, type Team } from '../../lib/types'
import { Button } from '../../components/Button'
import { Sheet } from '../../components/Sheet'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { ErrorNote } from '../../components/ErrorNote'

type Filter = 'todas' | Team
type Draft = { id?: string; name: string; team: Team; sort_order: number; description: string }

export function Categories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [athletes, setAthletes] = useState<Athlete[]>([])
  const [nominations, setNominations] = useState<Nomination[]>([])
  const [filter, setFilter] = useState<Filter>('todas')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const [draft, setDraft] = useState<Draft | null>(null)
  const [draftError, setDraftError] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<Category | null>(null)
  const [nomFor, setNomFor] = useState<Category | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    try {
      const [c, a, n] = await Promise.all([api.listCategories(), api.listAthletes(), api.listNominations()])
      setCategories(c)
      setAthletes(a)
      setNominations(n)
      setError(null)
    } catch {
      setError('No pudimos cargar las categorías.')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const countFor = useMemo(() => {
    const m = new Map<string, number>()
    for (const n of nominations) m.set(n.category_id, (m.get(n.category_id) ?? 0) + 1)
    return m
  }, [nominations])

  const visible = categories.filter((c) => filter === 'todas' || c.team === filter)

  function newCategory() {
    const team: Team = filter === 'todas' ? 'masculino' : filter
    const max = Math.max(0, ...categories.filter((c) => c.team === team).map((c) => c.sort_order))
    setDraftError(null)
    setDraft({ name: '', team, sort_order: max + 1, description: '' })
  }

  async function saveDraft() {
    if (!draft) return
    if (!draft.name.trim()) return setDraftError('Ponle nombre a la categoría')
    setBusy(true)
    try {
      await api.saveCategory(draft)
      setDraft(null)
      await load()
    } catch {
      setDraftError('No se pudo guardar. Intenta otra vez.')
    } finally {
      setBusy(false)
    }
  }

  async function confirmDelete() {
    if (!toDelete) return
    setBusy(true)
    try {
      await api.deleteCategory(toDelete.id)
      setToDelete(null)
      await load()
    } catch {
      setError('No se pudo borrar la categoría.')
    } finally {
      setBusy(false)
    }
  }

  function openNominees(c: Category) {
    setPicked(nominations.filter((n) => n.category_id === c.id).map((n) => n.athlete_id))
    setSearch('')
    setNomFor(c)
  }

  async function saveNominees() {
    if (!nomFor) return
    setBusy(true)
    try {
      const ordered = athletes.filter((a) => picked.includes(a.id)).map((a) => a.id)
      await api.setNominees(nomFor.id, ordered)
      setNomFor(null)
      await load()
    } catch {
      setError('No se pudieron guardar los nominados.')
    } finally {
      setBusy(false)
    }
  }

  const filteredAthletes = athletes.filter((a) => a.name.toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-black">Categorías</h2>
        <Button variant="gold" className="!w-auto" onClick={newCategory}>
          + Nueva categoría
        </Button>
      </div>
      <ErrorNote>{error}</ErrorNote>

      <div className="grid grid-cols-3 gap-1 rounded-full bg-black/25 p-1" role="tablist" aria-label="Filtrar por equipo">
        {(['todas', ...TEAMS] as Filter[]).map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={`min-h-10 rounded-full text-xs font-bold ${filter === f ? 'bg-white text-verde-700' : 'text-white/80'}`}
          >
            {f === 'todas' ? 'Todas' : TEAM_LABEL[f]}
          </button>
        ))}
      </div>

      {visible.length === 0 && (
        <p className="rounded-xl bg-white/[.06] px-4 py-6 text-center text-sm text-white/70">Aún no hay categorías. Crea la primera 🎬</p>
      )}

      <ul className="flex flex-col gap-2">
        {visible.map((c) => {
          const count = countFor.get(c.id) ?? 0
          return (
            <li key={c.id} className="gala-card p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 font-semibold leading-snug break-words">{c.name}</p>
                <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[11px]">{TEAM_LABEL[c.team]}</span>
              </div>
              {c.description && <p className="mt-1 text-xs leading-relaxed text-white/65 break-words">{c.description}</p>}
              {count === 0 && <p className="mt-1 text-xs text-dorado">Sin nominados: los votantes no la verán.</p>}
              <div className="mt-3 grid grid-cols-3 gap-2">
                <button type="button" onClick={() => openNominees(c)} className="min-h-10 rounded-full bg-dorado text-xs font-bold text-verde-900">
                  Nominados ({count})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftError(null)
                    setDraft({ id: c.id, name: c.name, team: c.team, sort_order: c.sort_order, description: c.description ?? '' })
                  }}
                  className="min-h-10 rounded-full border border-white/30 text-xs font-bold"
                >
                  Editar
                </button>
                <button type="button" onClick={() => setToDelete(c)} className="min-h-10 rounded-full border border-red-300/40 text-xs font-bold text-red-100">
                  Borrar
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      <Sheet open={draft !== null} title={draft?.id ? 'Editar categoría' : 'Nueva categoría'} onClose={() => setDraft(null)}>
        {draft && (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              void saveDraft()
            }}
          >
            <div>
              <label htmlFor="cat-name" className="mb-1.5 block text-xs font-semibold text-white/80">Nombre</label>
              <input
                id="cat-name"
                className="gala-input"
                placeholder="Ej: El que más alega con el árbitro"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </div>
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-white/80">Equipo</span>
              <div className="grid grid-cols-2 gap-1 rounded-full bg-black/25 p-1">
                {TEAMS.map((t) => (
                  <button
                    type="button"
                    key={t}
                    aria-pressed={draft.team === t}
                    onClick={() => setDraft({ ...draft, team: t })}
                    className={`min-h-10 rounded-full text-sm font-bold ${draft.team === t ? 'bg-white text-verde-700' : 'text-white/80'}`}
                  >
                    {TEAM_LABEL[t]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="cat-desc" className="mb-1.5 block text-xs font-semibold text-white/80">
                Descripción <span className="font-normal text-white/50">(opcional, sale al votar)</span>
              </label>
              <textarea
                id="cat-desc"
                rows={3}
                maxLength={300}
                className="gala-input resize-none py-3 leading-relaxed"
                placeholder="Ej: Para el que reclama cada pitazo, aunque el árbitro tenga razón."
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
              <p className="mt-1 text-right text-[11px] text-white/45">{draft.description.length}/300</p>
            </div>
            <ErrorNote>{draftError}</ErrorNote>
            <Button type="submit" variant="gold" disabled={busy}>Guardar categoría</Button>
          </form>
        )}
      </Sheet>

      <Sheet open={nomFor !== null} title={nomFor ? `Nominados · ${nomFor.name}` : ''} onClose={() => setNomFor(null)}>
        {athletes.length === 0 ? (
          <p className="text-sm text-white/70">Primero crea jugadores en la pestaña “Jugadores”.</p>
        ) : (
          <div className="flex flex-col gap-3">
            <input className="gala-input" placeholder="Buscar jugador…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Buscar jugador" />
            <ul className="flex flex-col gap-1.5">
              {filteredAthletes.map((a) => {
                const on = picked.includes(a.id)
                return (
                  <li key={a.id}>
                    <label className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 ${on ? 'bg-dorado/20' : 'bg-white/[.06]'}`}>
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => setPicked((p) => (on ? p.filter((x) => x !== a.id) : [...p, a.id]))}
                        className="h-5 w-5 accent-[#e8c46a]"
                        aria-label={a.name}
                      />
                      <span className="min-w-0 break-words text-sm">{a.name}</span>
                    </label>
                  </li>
                )
              })}
            </ul>
            <p className="text-xs text-white/60">Quitar un nominado borra los votos que tenía en esta categoría.</p>
            <Button variant="gold" onClick={saveNominees} disabled={busy}>Guardar nominados</Button>
          </div>
        )}
      </Sheet>

      <ConfirmDialog
        open={toDelete !== null}
        title="¿Borrar categoría?"
        message={`“${toDelete?.name ?? ''}”. Se borrarán también sus nominaciones y votos.`}
        busy={busy}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}
