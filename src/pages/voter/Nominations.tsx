import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { GalaShell } from '../../components/GalaShell'
import { Button } from '../../components/Button'
import { TopBar } from '../../components/TopBar'
import { Statuette } from '../../components/Statuette'
import { useAuth } from '../../auth/AuthProvider'
import { nextPending, teamProgress } from '../../lib/ballot'
import { TEAMS, TEAM_LABEL, type Team } from '../../lib/types'
import { useBallot } from './BallotContext'

const TEAM_KEY = 'poli-oscars-team'

function readTeam(): Team {
  try {
    const t = localStorage.getItem(TEAM_KEY)
    if (t === 'femenino' || t === 'masculino') return t
  } catch { /* sin storage */ }
  return 'femenino'
}

export function Nominations() {
  const { profile } = useAuth()
  const { ballot } = useBallot()
  const navigate = useNavigate()
  const [team, setTeamState] = useState<Team>(readTeam)

  function setTeam(t: Team) {
    setTeamState(t)
    try { localStorage.setItem(TEAM_KEY, t) } catch { /* sin storage */ }
  }

  const firstName = (profile?.name ?? '').split(' ')[0]
  const list = ballot.filter((c) => c.team === team)
  const allDone = ballot.length > 0 && nextPending(ballot, team) === null

  function keepVoting() {
    const next = nextPending(ballot, team)
    navigate(next ? `/votar/${next.id}` : '/listo')
  }

  if (ballot.length === 0) {
    return (
      <GalaShell>
        <TopBar />
        <div className="m-auto max-w-xs text-center">
          <Statuette size={52} className="mx-auto" />
          <h1 className="mt-5 font-display text-3xl font-black">Aún no hay nominaciones</h1>
          <p className="mt-2 text-sm text-white/70">El equipo está escribiendo los sobres. Vuelve pronto 🎬</p>
        </div>
      </GalaShell>
    )
  }

  return (
    <GalaShell>
      <TopBar label={firstName ? `Bienvenido, ${firstName}` : 'Poli Oscars'} />
      <h1 className="rise-in mt-2 font-display text-[34px] font-black leading-none">
        Tus <i className="text-dorado">nominaciones</i>
      </h1>
      <p className="mt-2 text-sm text-white/70">Un voto por categoría. Tranquilo: aquí no pita Félix, aquí decides tú.</p>

      <div role="tablist" aria-label="Equipo" className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-black/25 p-1">
        {TEAMS.map((t) => {
          const p = teamProgress(ballot, t)
          const on = t === team
          return (
            <button
              key={t}
              role="tab"
              aria-selected={on}
              onClick={() => setTeam(t)}
              className={`min-h-11 rounded-full px-2 text-sm font-bold transition ${on ? 'bg-white text-verde-700' : 'text-white/80'}`}
            >
              {TEAM_LABEL[t]} · {p.done}/{p.total}
            </button>
          )
        })}
      </div>

      <ul className="mt-4 flex flex-col gap-2 pb-36">
        {list.length === 0 && (
          <li className="rounded-xl bg-white/[.06] px-4 py-5 text-center text-sm text-white/70">
            Todavía no hay categorías para {TEAM_LABEL[team].toLowerCase()}.
          </li>
        )}
        {list.map((c) => {
          const voted = c.nominees.find((n) => n.id === c.votedAthleteId)
          return (
            <li key={c.id}>
              <Link
                to={`/votar/${c.id}`}
                className="flex min-h-14 items-center justify-between gap-3 rounded-xl bg-white/[.06] px-4 py-3 transition hover:bg-white/[.1]"
              >
                <span className="min-w-0">
                  <span className="block font-semibold leading-snug break-words">{c.name}</span>
                  {voted && <span className="mt-0.5 block truncate text-xs text-white/60">Votaste por {voted.name}</span>}
                </span>
                {voted ? (
                  <span className="shrink-0 rounded-full bg-dorado px-2.5 py-1 text-[11px] font-extrabold text-verde-900">✓ Votado</span>
                ) : (
                  <span className="shrink-0 rounded-full border border-white/35 px-2.5 py-1 text-[11px] font-bold">Votar</span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>

      <div className="bottom-bar">
        <div>
          <Button variant="gold" onClick={keepVoting}>
            {allDone ? '¡Ya votaste en todo! 🏆' : 'Seguir votando →'}
          </Button>
        </div>
      </div>
    </GalaShell>
  )
}
