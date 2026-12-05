import { validateRegister } from './validation'

const ok = { name: 'Andrés', email: 'andres@correo.co', password: '123456', confirm: '123456' }

test('empty name', () => expect(validateRegister({ ...ok, name: '  ' })).toBe('Escribe tu nombre'))
test('bad email', () => expect(validateRegister({ ...ok, email: 'andres@' })).toBe('Ese correo no se ve bien'))
test('short password', () =>
  expect(validateRegister({ ...ok, password: '12345', confirm: '12345' })).toBe('La contraseña debe tener mínimo 6 caracteres'))
test('mismatch', () => expect(validateRegister({ ...ok, confirm: '1234567' })).toBe('Las contraseñas no coinciden'))
test('valid', () => expect(validateRegister(ok)).toBeNull())
