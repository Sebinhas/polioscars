import { api } from '../lib/api'

export function TopBar({ label = 'Poli Oscars' }: { label?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="kicker">{label}</span>
      <button
        type="button"
        onClick={() => api.signOut()}
        className="min-h-11 rounded-full px-3 text-xs font-semibold text-white/70 hover:text-white"
      >
        Salir
      </button>
    </div>
  )
}
