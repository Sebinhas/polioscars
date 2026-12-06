import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { GalaShell } from '../../components/GalaShell'
import { Button } from '../../components/Button'
import { Loading } from '../../components/Loading'
import { api } from '../../lib/api'
import { voteErrorMessage } from '../../lib/errors'
import { TEAM_LABEL } from '../../lib/types'
import { useBallot } from './BallotContext'
import { VotingClosed } from './VotingClosed'

export function VoteCategory() {
  const { categoryId } = useParams()
  const navigate = useNavigate()
  const { ballot, loading, votingOpen, markVoted, markClosed, refresh } = useBallot()
  const [selected, setSelected] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const sendingRef = useRef(false)

  if (loading) return <Loading />
  if (!votingOpen) return <VotingClosed />

  const category = ballot.find((c) => c.id === categoryId)
  if (!category) return <Navigate to="/" replace />

  const ofTeam = ballot.filter((c) => c.team === category.team)
  const position = ofTeam.findIndex((c) => c.id === category.id) + 1
  const voted = category.nominees.find((n) => n.id === category.votedAthleteId)

  async function confirm() {
    if (!selected || sendingRef.current || !category) return
    sendingRef.current = true
    setSending(true)
    setError(null)
    try {
      await api.castVote(category.id, selected)
      markVoted(category.id, selected)
      navigate(`/votado/${category.id}`, { replace: true })
    } catch (err) {
      const e = voteErrorMessage(err as { code?: string })
      if (e.kind === 'already') {
        await refresh()
        navigate(`/votado/${category.id}`, { replace: true })
      } else if (e.kind === 'closed') {
        const open = await api.getVotingOpen().catch(() => true)
        if (open) setError(voteErrorMessage({}).message)
        else markClosed()
      } else if (e.kind === 'changed') {
        setSelected(null)
        await refresh()
        setError(e.message)
      } else {
        setError(e.message)
      }
    } finally {
      sendingRef.current = false
      setSending(false)
    }
  }

  return (
    <GalaShell>
      <div className="flex items-center justify-between">
        <Link to="/" className="flex min-h-11 items-center text-sm font-semibold text-white/75 hover:text-white">
          ← Categorías
        </Link>
        <span className="kicker">
          {TEAM_LABEL[category.team]} · {position} de {ofTeam.length}
        </span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/15" aria-hidden>
        <div className="h-full rounded-full bg-dorado transition-all" style={{ width: `${(position / ofTeam.length) * 100}%` }} />
      </div>

      <section className="gala-card rise-in mt-5 p-4 pb-5" style={{ marginBottom: voted ? 24 : 120 }}>
        <p className="kicker">Y la nominación es para…</p>
        <h1 className="mt-2 font-display text-[28px] font-bold italic leading-tight">{category.name}</h1>
        {category.description && (
          <p className="mt-2 border-l-2 border-dorado/60 pl-3 text-sm leading-relaxed text-white/80 break-words">
            {category.description}
          </p>
        )}

        {voted ? (
          <div className="mt-5 rounded-xl bg-dorado px-4 py-4 text-verde-900">
            <p className="text-xs font-semibold uppercase tracking-widest">Tu voto</p>
            <p className="mt-1 text-lg font-extrabold break-words">{voted.name}</p>
            <p className="mt-1 text-xs">Ya está en el sobre. Los votos no se cambian.</p>
          </div>
        ) : (
          <fieldset className="mt-4 flex flex-col gap-2">
            <legend className="sr-only">Nominados a {category.name}</legend>
            {category.nominees.map((n, i) => {
              const on = selected === n.id
              return (
                <label
                  key={n.id}
                  className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl px-3 py-3 transition ${
                    on ? 'bg-dorado font-extrabold text-verde-900' : 'bg-white/[.07] hover:bg-white/[.12]'
                  }`}
                >
                  <input
                    type="radio"
                    name="nominee"
                    value={n.id}
                    checked={on}
                    onChange={() => setSelected(n.id)}
                    className="sr-only"
                    aria-label={n.name}
                  />
                  <span
                    aria-hidden
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      on ? 'bg-verde-900 text-dorado' : 'bg-white/15'
                    }`}
                  >
                    {on ? '✓' : i + 1}
                  </span>
                  <span className="min-w-0 break-words">{n.name}</span>
                </label>
              )
            })}
          </fieldset>
        )}
      </section>

      {voted ? (
        <Link to="/" className="block">
          <Button variant="ghost">Volver a mis categorías</Button>
        </Link>
      ) : (
        <div className="bottom-bar">
          <div>
            {error && (
              <p role="alert" className="mb-2 rounded-xl border border-red-300/40 bg-red-500/20 px-3 py-2 text-sm text-red-100">
                {error}
              </p>
            )}
            <Button onClick={confirm} disabled={!selected || sending}>
              {sending ? 'Abriendo el sobre…' : 'Confirmar mi voto'}
            </Button>
            <p className="mt-2 text-center text-[11px] text-white/60">Una vez confirmado no se puede cambiar</p>
          </div>
        </div>
      )}
    </GalaShell>
  )
}
