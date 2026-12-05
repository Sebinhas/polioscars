export function authErrorMessage(err: { message?: string; code?: string }): string {
  const m = (err.message ?? '').toLowerCase()
  if (m.includes('already registered') || err.code === 'user_already_exists') return 'Ese correo ya está registrado. Inicia sesión.'
  if (m.includes('invalid login credentials') || err.code === 'invalid_credentials') return 'Correo o contraseña incorrectos'
  if (m.includes('password should be at least')) return 'La contraseña debe tener mínimo 6 caracteres'
  if (m.includes('rate limit')) return 'Demasiados intentos. Espera un momento.'
  return 'Algo salió mal, intenta otra vez'
}

export type VoteErrorKind = 'already' | 'closed' | 'changed' | 'unknown'

export const CLOSED_MESSAGE = 'Las votaciones cerraron, nos vemos en la gala 🏆'

export function voteErrorMessage(err: { code?: string }): { kind: VoteErrorKind; message: string } {
  if (err.code === '23505') return { kind: 'already', message: 'Ya habías votado en esta categoría' }
  if (err.code === '42501') return { kind: 'closed', message: CLOSED_MESSAGE }
  if (err.code === '23503') return { kind: 'changed', message: 'La Academia cambió los nominados de esta categoría. Elige de nuevo.' }
  return { kind: 'unknown', message: 'No pudimos registrar tu voto. Intenta otra vez.' }
}
