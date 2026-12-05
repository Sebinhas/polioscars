import { GalaShell } from './GalaShell'
import { Statuette } from './Statuette'

export function Loading({ label = 'Preparando la alfombra verde…' }: { label?: string }) {
  return (
    <GalaShell>
      <div className="m-auto flex flex-col items-center gap-4" role="status">
        <Statuette size={40} className="animate-pulse" />
        <p className="text-sm text-white/70">{label}</p>
      </div>
    </GalaShell>
  )
}
