import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, useAuth } from './auth/AuthProvider'
import { AuthPage } from './pages/AuthPage'
import { Loading } from './components/Loading'
import { GalaShell } from './components/GalaShell'
import { Button } from './components/Button'
import { api } from './lib/api'
import type { Role } from './lib/types'
import { VoterLayout } from './pages/voter/VoterLayout'
import { Nominations } from './pages/voter/Nominations'
import { VoteCategory } from './pages/voter/VoteCategory'
import { VoteDone } from './pages/voter/VoteDone'
import { AllDone } from './pages/voter/AllDone'
import { AdminLayout } from './pages/admin/AdminLayout'
import { Results } from './pages/admin/Results'
import { Categories } from './pages/admin/Categories'
import { Athletes } from './pages/admin/Athletes'

function homeFor(role: Role) {
  return role === 'admin' ? '/admin' : '/'
}

function ProfileMissing() {
  return (
    <GalaShell>
      <div className="m-auto max-w-xs text-center">
        <p className="font-display text-2xl font-black">Algo no cuadra</p>
        <p className="mt-2 text-sm text-white/70">No encontramos tu perfil. Cierra sesión e intenta de nuevo.</p>
        <Button className="mt-6" onClick={() => api.signOut()}>Cerrar sesión</Button>
      </div>
    </GalaShell>
  )
}

function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { session, profile, loading } = useAuth()
  if (loading) return <Loading />
  if (!session) return <Navigate to="/entrar" replace />
  if (!profile) return <ProfileMissing />
  if (profile.role !== role) return <Navigate to={homeFor(profile.role)} replace />
  return <>{children}</>
}

function PublicOnly({ children }: { children: ReactNode }) {
  const { session, profile, loading } = useAuth()
  if (loading) return <Loading />
  if (session && profile) return <Navigate to={homeFor(profile.role)} replace />
  return <>{children}</>
}

function Placeholder({ title }: { title: string }) {
  return (
    <GalaShell>
      <div className="m-auto text-center">
        <p className="font-display text-3xl font-black">{title}</p>
        <Button className="mt-6" variant="ghost" onClick={() => api.signOut()}>Cerrar sesión</Button>
      </div>
    </GalaShell>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/entrar" element={<PublicOnly><AuthPage /></PublicOnly>} />
          <Route path="/admin" element={<RequireRole role="admin"><AdminLayout /></RequireRole>}>
            <Route index element={<Results />} />
            <Route path="categorias" element={<Categories />} />
            <Route path="jugadores" element={<Athletes />} />
            <Route path="*" element={<Placeholder title="Próximamente" />} />
          </Route>
          <Route element={<RequireRole role="voter"><VoterLayout /></RequireRole>}>
            <Route index element={<Nominations />} />
            <Route path="votar/:categoryId" element={<VoteCategory />} />
            <Route path="votado/:categoryId" element={<VoteDone />} />
            <Route path="listo" element={<AllDone />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
