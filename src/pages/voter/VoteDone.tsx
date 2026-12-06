import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { GalaShell } from '../../components/GalaShell'
import { Button } from '../../components/Button'
import { Statuette } from '../../components/Statuette'
import { Confetti } from '../../components/Confetti'
import { nextPending } from '../../lib/ballot'
import { useBallot } from './BallotContext'

export function VoteDone() {
  const { categoryId } = useParams()
  const navigate = useNavigate()
  const { ballot } = useBallot()
  const category = ballot.find((c) => c.id === categoryId)
  if (!category) return <Navigate to="/" replace />

  const votedName = category.nominees.find((n) => n.id === category.votedAthleteId)?.name
  const next = nextPending(ballot, category.team)

  return (
    <GalaShell>
      <Confetti />
      <div className="relative m-auto max-w-xs text-center">
        <Statuette size={64} className="pop-in mx-auto drop-shadow-[0_8px_24px_rgba(232,196,106,.45)]" />
        <h1 className="rise-in mt-6 font-display text-[40px] font-black leading-none">
          ¡Voto
          <br />
          <i className="text-dorado">registrado!</i>
        </h1>
        {votedName && (
          <p className="mt-4 text-sm text-white/85">
            Tu voto por <b className="text-dorado">{votedName}</b> en “{category.name}” ya está en el sobre.
          </p>
        )}
        <p className="mt-2 text-xs text-white/60">El equipo de balonmano del Poli agradece tu participación. Los resultados se revelan en la gala.</p>
      </div>
      <div className="relative mt-8 flex flex-col gap-2">
        <Button onClick={() => navigate(next ? `/votar/${next.id}` : '/listo', { replace: true })}>
          {next ? 'Siguiente categoría →' : 'Terminar 🏆'}
        </Button>
        <Link to="/" className="flex min-h-11 items-center justify-center text-sm font-semibold text-white/70">
          Ver mis categorías
        </Link>
      </div>
    </GalaShell>
  )
}
