import { authErrorMessage, voteErrorMessage } from './errors'

test('already registered', () =>
  expect(authErrorMessage({ message: 'User already registered' })).toBe('Ese correo ya está registrado. Inicia sesión.'))
test('invalid credentials', () =>
  expect(authErrorMessage({ message: 'Invalid login credentials' })).toBe('Correo o contraseña incorrectos'))
test('unknown auth error', () => expect(authErrorMessage({ message: 'boom' })).toBe('Algo salió mal, intenta otra vez'))
test('duplicate vote is "already"', () => expect(voteErrorMessage({ code: '23505' }).kind).toBe('already'))
test('rls rejection is "closed"', () => expect(voteErrorMessage({ code: '42501' }).kind).toBe('closed'))
test('other is "unknown"', () => expect(voteErrorMessage({ code: 'XX000' }).kind).toBe('unknown'))
test('fk violation is "changed"', () => expect(voteErrorMessage({ code: '23503' }).kind).toBe('changed'))
