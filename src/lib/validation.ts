export interface RegisterInput { name: string; email: string; password: string; confirm: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateRegister({ name, email, password, confirm }: RegisterInput): string | null {
  if (!name.trim()) return 'Escribe tu nombre'
  if (!EMAIL.test(email.trim())) return 'Ese correo no se ve bien'
  if (password.length < 6) return 'La contraseña debe tener mínimo 6 caracteres'
  if (password !== confirm) return 'Las contraseñas no coinciden'
  return null
}
