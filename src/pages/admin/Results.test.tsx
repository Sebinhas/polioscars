import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Results } from './Results'
import { api } from '../../lib/api'

vi.mock('../../lib/api', () => ({
  api: { getResults: vi.fn(), getVotingOpen: vi.fn(), setVotingOpen: vi.fn() },
}))

beforeEach(() => {
  vi.mocked(api.getResults).mockReset().mockResolvedValue([
    { category_id: 'c1', category_name: 'El que más alega', team: 'masculino', sort_order: 1, athlete_id: 'a1', athlete_name: 'Sebas', votes: 5 },
    { category_id: 'c1', category_name: 'El que más alega', team: 'masculino', sort_order: 1, athlete_id: 'a2', athlete_name: 'Andrés', votes: 5 },
    { category_id: 'c1', category_name: 'El que más alega', team: 'masculino', sort_order: 1, athlete_id: 'a3', athlete_name: 'Mateo', votes: 1 },
  ])
  vi.mocked(api.getVotingOpen).mockReset().mockResolvedValue(true)
  vi.mocked(api.setVotingOpen).mockReset().mockResolvedValue(undefined)
})

test('a tie shows both winners with a trophy and the "Empate" label', async () => {
  render(<Results />)
  const card = (await screen.findByRole('heading', { name: 'El que más alega' })).closest('section')!
  expect(within(card).getByText('Empate')).toBeInTheDocument()
  expect(within(card).getByText(/🏆 Sebas/)).toBeInTheDocument()
  expect(within(card).getByText(/🏆 Andrés/)).toBeInTheDocument()
  expect(within(card).queryByText(/🏆 Mateo/)).not.toBeInTheDocument()
})

test('toggling the switch closes voting', async () => {
  render(<Results />)
  const sw = await screen.findByRole('switch', { name: 'Votaciones abiertas' })
  await userEvent.click(sw)
  expect(api.setVotingOpen).toHaveBeenCalledWith(false)
  expect(await screen.findByRole('switch', { name: 'Votaciones cerradas' })).toBeInTheDocument()
})
