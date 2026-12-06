import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { AuthPage } from './AuthPage'
import { api } from '../lib/api'

vi.mock('../lib/api', () => ({
  api: { signUp: vi.fn().mockResolvedValue({ needsConfirmation: false }), signIn: vi.fn().mockResolvedValue(undefined) },
}))

const renderPage = () => render(<MemoryRouter><AuthPage /></MemoryRouter>)

beforeEach(() => vi.clearAllMocks())

test('register: mismatched passwords show an error and do not call signUp', async () => {
  const u = userEvent.setup()
  renderPage()
  await u.type(screen.getByLabelText('Tu nombre'), 'Andrés')
  await u.type(screen.getByLabelText('Correo'), 'a@b.co')
  await u.type(screen.getByLabelText('Contraseña'), '123456')
  await u.type(screen.getByLabelText('Confirmar contraseña'), '654321')
  await u.click(screen.getByRole('button', { name: 'Entrar a la gala' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Las contraseñas no coinciden')
  expect(api.signUp).not.toHaveBeenCalled()
})

test('register: valid data calls signUp', async () => {
  const u = userEvent.setup()
  renderPage()
  await u.type(screen.getByLabelText('Tu nombre'), 'Andrés')
  await u.type(screen.getByLabelText('Correo'), 'a@b.co')
  await u.type(screen.getByLabelText('Contraseña'), '123456')
  await u.type(screen.getByLabelText('Confirmar contraseña'), '123456')
  await u.click(screen.getByRole('button', { name: 'Entrar a la gala' }))
  expect(api.signUp).toHaveBeenCalledWith('Andrés', 'a@b.co', '123456')
})

test('toggle to login shows only email and password', async () => {
  const u = userEvent.setup()
  renderPage()
  await u.click(screen.getByRole('button', { name: 'Inicia sesión' }))
  expect(screen.queryByLabelText('Tu nombre')).not.toBeInTheDocument()
  expect(screen.queryByLabelText('Confirmar contraseña')).not.toBeInTheDocument()
  await u.type(screen.getByLabelText('Correo'), 'a@b.co')
  await u.type(screen.getByLabelText('Contraseña'), '123456')
  await u.click(screen.getByRole('button', { name: 'Entrar' }))
  expect(api.signIn).toHaveBeenCalledWith('a@b.co', '123456')
})

test('register without a session (email confirmation on) tells the user what to do', async () => {
  vi.mocked(api.signUp).mockResolvedValueOnce({ needsConfirmation: true })
  const u = userEvent.setup()
  renderPage()
  await u.type(screen.getByLabelText('Tu nombre'), 'Andrés')
  await u.type(screen.getByLabelText('Correo'), 'a@b.co')
  await u.type(screen.getByLabelText('Contraseña'), '123456')
  await u.type(screen.getByLabelText('Confirmar contraseña'), '123456')
  await u.click(screen.getByRole('button', { name: 'Entrar a la gala' }))
  expect(await screen.findByRole('status')).toHaveTextContent('Revisa tu correo para confirmar tu cuenta')
})

test('the eye button shows and hides the password (and its confirmation)', async () => {
  const u = userEvent.setup()
  renderPage()
  const password = screen.getByLabelText('Contraseña')
  const confirm = screen.getByLabelText('Confirmar contraseña')
  expect(password).toHaveAttribute('type', 'password')
  expect(confirm).toHaveAttribute('type', 'password')

  await u.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
  expect(password).toHaveAttribute('type', 'text')
  expect(confirm).toHaveAttribute('type', 'text')

  await u.click(screen.getByRole('button', { name: 'Ocultar contraseña' }))
  expect(password).toHaveAttribute('type', 'password')
  expect(confirm).toHaveAttribute('type', 'password')
})

test('login mode also has the eye button', async () => {
  const u = userEvent.setup()
  renderPage()
  await u.click(screen.getByRole('button', { name: 'Inicia sesión' }))
  await u.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
  expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'text')
})
