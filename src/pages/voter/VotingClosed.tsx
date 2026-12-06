import { GalaShell } from '../../components/GalaShell'
import { Statuette } from '../../components/Statuette'
import { TopBar } from '../../components/TopBar'
import { CLOSED_MESSAGE } from '../../lib/errors'

export function VotingClosed() {
  return (
    <GalaShell>
      <TopBar />
      <div className="m-auto max-w-xs text-center">
        <Statuette size={56} className="pop-in mx-auto" />
        <p className="kicker mt-6">Los sobres están sellados</p>
        <h1 className="mt-2 font-display text-3xl font-black leading-tight">{CLOSED_MESSAGE}</h1>
        <p className="mt-3 text-sm text-white/70">El equipo de balonmano del Poli ya está contando. Y tranquilos: los votos los cuenta el equipo, no Félix.</p>
      </div>
    </GalaShell>
  )
}
