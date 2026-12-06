import { useState, type FormEvent, type ReactNode } from 'react'
import { GalaShell } from '../components/GalaShell'
import { Statuette } from '../components/Statuette'
import { Button } from '../components/Button'
import { api } from '../lib/api'
import { validateRegister } from '../lib/validation'
import { authErrorMessage } from '../lib/errors'

type Mode = 'register' | 'login'

function Field(props: {
  id: string
  label: string
  type?: string
  value: string
  onChange: (v: string) => void
  autoComplete: string
  trailing?: ReactNode
}) {
  return (
    <div>
      <label htmlFor={props.id} className="mb-1.5 block text-xs font-semibold text-white/80">
        {props.label}
      </label>
      <div className="relative">
        <input
          id={props.id}
          type={props.type ?? 'text'}
          className={props.trailing ? 'gala-input pr-12' : 'gala-input'}
          value={props.value}
          autoComplete={props.autoComplete}
          onChange={(e) => props.onChange(e.target.value)}
        />
        {props.trailing}
      </div>
    </div>
  )
}

function EyeToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      aria-pressed={shown}
      className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-white/60 transition-colors hover:text-dorado focus-visible:text-dorado focus-visible:outline-none"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
        {shown && <path d="M3 3l18 18" />}
      </svg>
    </button>
  )
}

export function AuthPage() {
  const [mode, setMode] = useState<Mode>('register')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    if (mode === 'register') {
      const v = validateRegister({ name, email, password, confirm })
      if (v) return setError(v)
    } else if (!email.trim() || !password) {
      return setError('Escribe tu correo y contraseña')
    }
    setSending(true)
    try {
      if (mode === 'register') {
        const { needsConfirmation } = await api.signUp(name, email, password)
        if (needsConfirmation) {
          setNotice('Revisa tu correo para confirmar tu cuenta y luego inicia sesión.')
          setMode('login')
        }
      } else await api.signIn(email, password)
    } catch (err) {
      setError(authErrorMessage(err as { message?: string; code?: string }))
    } finally {
      setSending(false)
    }
  }

  function switchMode() {
    setMode((m) => (m === 'register' ? 'login' : 'register'))
    setError(null)
  }

  return (
    <GalaShell>
      <header className="rise-in pt-6 text-center">
        <p className="kicker">Balonmano Poli · 2026</p>
        <h1 className="mt-2 font-display text-[44px] font-black leading-[0.95]">
          Los Poli
          <br />
          <i className="text-dorado">Oscars</i>
        </h1>
        <Statuette size={44} className="mx-auto mt-4 drop-shadow-[0_6px_18px_rgba(232,196,106,.35)]" />
        <p className="mx-auto mt-3 max-w-[30ch] text-sm text-white/75">
          {mode === 'register'
            ? 'El equipo de balonmano del Poli te espera. Regístrate y vota por los que de verdad se lo merecen (o no).'
            : 'Qué bueno verte de nuevo en la alfombra verde.'}
        </p>
      </header>

      <form onSubmit={onSubmit} noValidate className="rise-in mt-6 flex flex-1 flex-col gap-3" style={{ animationDelay: '80ms' }}>
        {mode === 'register' && <Field id="name" label="Tu nombre" value={name} onChange={setName} autoComplete="name" />}
        <Field id="email" label="Correo" type="email" value={email} onChange={setEmail} autoComplete="email" />
        <Field
          id="password"
          label="Contraseña"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={setPassword}
          autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          trailing={<EyeToggle shown={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
        />
        {mode === 'register' && (
          <Field id="confirm" label="Confirmar contraseña" type={showPassword ? 'text' : 'password'} value={confirm} onChange={setConfirm} autoComplete="new-password" />
        )}

        {notice && (
          <p role="status" className="rounded-xl border border-dorado/40 bg-dorado/15 px-3 py-2.5 text-sm text-dorado-claro">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-xl border border-red-300/40 bg-red-500/15 px-3 py-2.5 text-sm text-red-100">
            {error}
          </p>
        )}

        <div className="mt-auto pt-4">
          <Button type="submit" disabled={sending}>
            {sending ? 'Un momento…' : mode === 'register' ? 'Entrar a la gala' : 'Entrar'}
          </Button>
          <p className="mt-3 text-center text-sm text-white/70">
            {mode === 'register' ? '¿Ya tienes cuenta? ' : '¿Primera vez por aquí? '}
            <button type="button" onClick={switchMode} className="min-h-11 font-semibold text-dorado underline underline-offset-4">
              {mode === 'register' ? 'Inicia sesión' : 'Regístrate'}
            </button>
          </p>
        </div>
      </form>
    </GalaShell>
  )
}
