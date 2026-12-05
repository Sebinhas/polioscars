import { Link } from 'react-router'
import { GalaShell } from '../../components/GalaShell'
import { Button } from '../../components/Button'
import { Statuette } from '../../components/Statuette'
import { Confetti } from '../../components/Confetti'
import { TopBar } from '../../components/TopBar'

export function AllDone() {
  return (
    <GalaShell>
      <Confetti pieces={48} />
      <TopBar />
      <div className="relative m-auto max-w-xs text-center">
        <Statuette size={72} className="pop-in mx-auto drop-shadow-[0_8px_24px_rgba(232,196,106,.45)]" />
        <h1 className="rise-in mt-6 font-display text-[40px] font-black leading-none">
          ¡Votaste
          <br />
          <i className="text-dorado">en todo!</i>
        </h1>
        <p className="mt-4 text-sm text-white/80">Los sobres están sellados. Ahora solo queda plancharse la pinta para la gala.</p>
      </div>
      <Link to="/" className="relative mt-8 block">
        <Button variant="ghost">Ver mis votos</Button>
      </Link>
    </GalaShell>
  )
}
