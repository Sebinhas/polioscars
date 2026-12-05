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
      <nav aria-label="Secciones del panel" className="-mx-4 mt-2 overflow-x-auto px-4">
        <div className="flex w-max gap-1.5">
          {TABS.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                `flex min-h-10 items-center rounded-full px-4 text-xs font-bold transition ${
                  isActive ? 'bg-white text-verde-700' : 'bg-white/[.08] text-white/80 hover:bg-white/15'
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
