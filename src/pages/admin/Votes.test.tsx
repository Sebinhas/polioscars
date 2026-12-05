import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Votes } from './Votes'
import { api } from '../../lib/api'

vi.mock('../../lib/api', () => ({
  api: { getAllVotes: vi.fn(), deleteVote: vi.fn(), deleteUser: vi.fn() },
}))

const v = (o: object) => ({
  vote_id: 'v1', voter_id: 'u1', voter_name: 'Andrés Martínez', voter_email: 'andres@correo.co',
  category_name: 'El que más alega', team: 'masculino', athlete_name: 'Sebas', created_at: '2026-12-05T18:00:00Z', ...o,
})

beforeEach(() => {
  vi.mocked(api.getAllVotes).mockReset().mockResolvedValue([
    v({}),
    v({ vote_id: 'v2', voter_id: 'u2', voter_name: 'Laura Vélez', voter_email: 'LAURA@correo.co', category_name: 'Mejor arquera', team: 'femenino', athlete_name: 'Camila' }),
  ] as never)
  vi.mocked(api.deleteVote).mockReset().mockResolvedValue(undefined)
  vi.mocked(api.deleteUser).mockReset().mockResolvedValue(undefined)
})

test('search filters by voter name or email, case-insensitive', async () => {
  const u = userEvent.setup()
  render(<Votes />)
  await screen.findByText('Andrés Martínez')
  await u.type(screen.getByLabelText('Buscar votante'), 'laura@')
  expect(screen.queryByText('Andrés Martínez')).not.toBeInTheDocument()
  expect(screen.getByText('Laura Vélez')).toBeInTheDocument()
  await u.clear(screen.getByLabelText('Buscar votante'))
  await u.type(screen.getByLabelText('Buscar votante'), 'ANDRÉS')
  expect(screen.getByText('Andrés Martínez')).toBeInTheDocument()
  expect(screen.queryByText('Laura Vélez')).not.toBeInTheDocument()
})

test('delete vote asks for confirmation then calls deleteVote', async () => {
  const u = userEvent.setup()
  render(<Votes />)
  const card = (await screen.findByText('Andrés Martínez')).closest('li')!
  await u.click(within(card).getByRole('button', { name: 'Borrar voto' }))
  expect(api.deleteVote).not.toHaveBeenCalled()
  await u.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Sí, borrar' }))
  expect(api.deleteVote).toHaveBeenCalledWith('v1')
})

test('delete account confirms with the voter name then calls deleteUser', async () => {
  const u = userEvent.setup()
  render(<Votes />)
  const card = (await screen.findByText('Laura Vélez')).closest('li')!
  await u.click(within(card).getByRole('button', { name: 'Borrar cuenta' }))
  const dialog = screen.getByRole('dialog')
  expect(dialog).toHaveTextContent('Se borrará la cuenta de Laura Vélez y todos sus votos')
  await u.click(within(dialog).getByRole('button', { name: 'Sí, borrar' }))
  expect(api.deleteUser).toHaveBeenCalledWith('u2')
})
