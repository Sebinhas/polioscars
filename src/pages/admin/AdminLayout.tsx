import { NavLink, Outlet } from 'react-router'
import { GalaShell } from '../../components/GalaShell'
import { TopBar } from '../../components/TopBar'

const TABS = [
  { to: '/admin', label: 'Resultados', end: true },
  { to: '/admin/categorias', label: 'Categorías' },
  { to: '/admin/jugadores', label: 'Jugadores' },
  { to: '/admin/votos', label: 'Votos' },
]

export function AdminLayout() {
  return (
    <GalaShell>
      <TopBar label="Panel de la Academia" />
      <nav aria-label="Secciones del panel" className="mt-2">
        <div className="grid grid-cols-4 gap-1 rounded-full bg-black/25 p-1">
          {TABS.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                `flex min-h-10 items-center justify-center rounded-full px-1 text-[11px] font-bold transition ${
                  isActive ? 'bg-white text-verde-700' : 'text-white/80 hover:bg-white/10'
                }`
              }
            >
              {t.label}
            </NavLink>
          ))}
        </div>
      </nav>
      <main className="mt-4 pb-8">
        <Outlet />
      </main>
    </GalaShell>
  )
}
