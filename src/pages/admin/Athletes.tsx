import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { api } from '../../lib/api'
import type { Athlete } from '../../lib/types'
import { Button } from '../../components/Button'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { ErrorNote } from '../../components/ErrorNote'

export function Athletes() {
  const [athletes, setAthletes] = useState<Athlete[]>([])
  const [name, setName] = useState('')
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null)
  const [toDelete, setToDelete] = useState<Athlete | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      setAthletes(await api.listAthletes())
    } catch {
      setError('No pudimos cargar los jugadores.')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function add(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return setError('Escribe el nombre del jugador')
    setBusy(true)
    setError(null)
    try {
      await api.saveAthlete({ name })
      setName('')
      await load()
    } catch {
      setError('No se pudo agregar.')
    } finally {
      setBusy(false)
    }
  }

  async function saveEdit() {
    if (!editing) return
    if (!editing.name.trim()) return setError('El nombre no puede quedar vacío')
    setBusy(true)
    try {
      await api.saveAthlete(editing)
      setEditing(null)
      setError(null)
      await load()
    } catch {
      setError('No se pudo guardar.')
    } finally {
      setBusy(false)
    }
  }

  async function confirmDelete() {
    if (!toDelete) return
    setBusy(true)
    try {
      await api.deleteAthlete(toDelete.id)
      setToDelete(null)
      await load()
    } catch {
      setError('No se pudo borrar.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-2xl font-black">Jugadores</h2>
      <form onSubmit={add} className="flex gap-2">
        <input className="gala-input" placeholder="Nombre del jugador" value={name} onChange={(e) => setName(e.target.value)} aria-label="Nombre del jugador" />
        <Button type="submit" variant="gold" className="!w-auto shrink-0" disabled={busy}>Agregar</Button>
      </form>
      <ErrorNote>{error}</ErrorNote>

      {athletes.length === 0 && (
        <p className="rounded-xl bg-white/[.06] px-4 py-6 text-center text-sm text-white/70">Aún no hay jugadores. Agrega al primero 🤾</p>
      )}

      <p className="text-xs text-white/60">{athletes.length} jugadores</p>
      <ul className="flex flex-col gap-1.5">
        {athletes.map((a) => (
          <li key={a.id} className="flex min-h-14 items-center gap-2 rounded-xl bg-white/[.06] px-3 py-2">
            {editing?.id === a.id ? (
              <>
                <input
                  className="gala-input"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  aria-label={`Nuevo nombre de ${a.name}`}
                  autoFocus
                />
                <button type="button" onClick={saveEdit} className="min-h-11 shrink-0 px-2 text-xs font-bold text-dorado">Guardar</button>
                <button type="button" onClick={() => setEditing(null)} className="min-h-11 shrink-0 px-1 text-xs text-white/60">Cancelar</button>
              </>
            ) : (
              <>
                <span className="min-w-0 flex-1 break-words text-sm">{a.name}</span>
                <button type="button" onClick={() => setEditing({ id: a.id, name: a.name })} className="min-h-11 shrink-0 px-2 text-xs font-semibold text-white/80">
                  Editar
                </button>
                <button type="button" onClick={() => setToDelete(a)} className="min-h-11 shrink-0 px-2 text-xs font-semibold text-red-200">
                  Borrar
                </button>
              </>
            )}
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={toDelete !== null}
        title="¿Borrar jugador?"
        message={`${toDelete?.name ?? ''} saldrá de todas sus nominaciones y se perderán los votos que tenía.`}
        busy={busy}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}
