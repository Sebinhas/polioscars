import { GalaShell } from './components/GalaShell'
import { Statuette } from './components/Statuette'

export default function App() {
  return (
    <GalaShell>
      <div className="m-auto text-center">
        <Statuette size={56} className="mx-auto" />
        <h1 className="mt-4 font-display text-4xl font-black">Los Poli <i className="text-dorado">Oscars</i></h1>
      </div>
    </GalaShell>
  )
}
