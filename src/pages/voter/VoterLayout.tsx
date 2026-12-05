import { Outlet } from 'react-router'
import { BallotProvider, useBallot } from './BallotContext'
import { Loading } from '../../components/Loading'
import { VotingClosed } from './VotingClosed'
import { GalaShell } from '../../components/GalaShell'
import { Button } from '../../components/Button'

function Gate() {
  const { loading, votingOpen, error, refresh } = useBallot()
  if (loading) return <Loading />
  if (error)
    return (
      <GalaShell>
        <div className="m-auto max-w-xs text-center">
          <p className="font-display text-2xl font-black">Se cayó el telón</p>
          <p className="mt-2 text-sm text-white/70">{error}</p>
          <Button className="mt-6" onClick={() => refresh()}>Reintentar</Button>
        </div>
      </GalaShell>
    )
  if (!votingOpen) return <VotingClosed />
  return <Outlet />
}

export function VoterLayout() {
  return (
    <BallotProvider>
      <Gate />
    </BallotProvider>
  )
}
