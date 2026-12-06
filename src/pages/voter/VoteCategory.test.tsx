import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { BallotProvider } from './BallotContext'
import { VoteCategory } from './VoteCategory'
import { api } from '../../lib/api'

vi.mock('../../lib/api', () => ({
  api: {
    getBallotData: vi.fn(),
    getVotingOpen: vi.fn(),
    castVote: vi.fn(),
  },
}))

const data = {
  categories: [{ id: 'm1', name: 'El que más alega', team: 'masculino', sort_order: 1, description: 'Para el que reclama cada pitazo.' }],
  nominations: [
    { category_id: 'm1', athlete_id: 'a1' },
    { category_id: 'm1', athlete_id: 'a2' },
  ],
  athletes: [
    { id: 'a1', name: 'Sebas' },
    { id: 'a2', name: 'Andrés' },
  ],
  myVotes: [],
}

function renderAt(path = '/votar/m1') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <BallotProvider>
        <Routes>
          <Route path="/votar/:categoryId" element={<VoteCategory />} />
          <Route path="/votado/:categoryId" element={<p>PANTALLA VOTADO</p>} />
        </Routes>
      </BallotProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.mocked(api.getBallotData).mockReset().mockResolvedValue(structuredClone(data) as never)
  vi.mocked(api.getVotingOpen).mockReset().mockResolvedValue(true)
  vi.mocked(api.castVote).mockReset()
})

test('confirm is disabled until a nominee is selected', async () => {
  renderAt()
  const btn = await screen.findByRole('button', { name: 'Confirmar mi voto' })
  expect(btn).toBeDisabled()
  await userEvent.click(screen.getByRole('radio', { name: 'Sebas' }))
  expect(btn).toBeEnabled()
})

test('double click casts the vote only once and goes to the done screen', async () => {
  let resolve!: () => void
  vi.mocked(api.castVote).mockImplementation(() => new Promise<void>((r) => (resolve = r)))
  const u = userEvent.setup()
  renderAt()
  await u.click(await screen.findByRole('radio', { name: 'Andrés' }))
  const btn = screen.getByRole('button', { name: 'Confirmar mi voto' })
  await u.click(btn)
  await u.click(btn)
  resolve()
  expect(await screen.findByText('PANTALLA VOTADO')).toBeInTheDocument()
  expect(api.castVote).toHaveBeenCalledTimes(1)
  expect(api.castVote).toHaveBeenCalledWith('m1', 'a2')
})

test('a duplicate vote (23505) goes to the done screen instead of an error', async () => {
  vi.mocked(api.castVote).mockRejectedValue({ code: '23505' })
  renderAt()
  await userEvent.click(await screen.findByRole('radio', { name: 'Sebas' }))
  await userEvent.click(screen.getByRole('button', { name: 'Confirmar mi voto' }))
  expect(await screen.findByText('PANTALLA VOTADO')).toBeInTheDocument()
})

test('closed voting (42501) shows the closed message', async () => {
  vi.mocked(api.getVotingOpen).mockReset().mockResolvedValueOnce(true).mockResolvedValue(false)
  vi.mocked(api.castVote).mockRejectedValue({ code: '42501' })
  renderAt()
  await userEvent.click(await screen.findByRole('radio', { name: 'Sebas' }))
  await userEvent.click(screen.getByRole('button', { name: 'Confirmar mi voto' }))
  expect(await screen.findByText('Las votaciones cerraron, nos vemos en la gala 🏆')).toBeInTheDocument()
})

test('a 42501 while voting is still open shows a retry error, not the closed screen', async () => {
  vi.mocked(api.castVote).mockRejectedValue({ code: '42501' })
  renderAt()
  await userEvent.click(await screen.findByRole('radio', { name: 'Sebas' }))
  await userEvent.click(screen.getByRole('button', { name: 'Confirmar mi voto' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos registrar tu voto')
  expect(screen.queryByText('Las votaciones cerraron, nos vemos en la gala 🏆')).not.toBeInTheDocument()
})

test('a removed nominee (23503) reloads the ballot and explains it changed', async () => {
  vi.mocked(api.castVote).mockRejectedValue({ code: '23503' })
  renderAt()
  await userEvent.click(await screen.findByRole('radio', { name: 'Sebas' }))
  vi.mocked(api.getBallotData).mockResolvedValue({
    ...structuredClone(data),
    nominations: [{ category_id: 'm1', athlete_id: 'a2' }],
  } as never)
  await userEvent.click(screen.getByRole('button', { name: 'Confirmar mi voto' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('El equipo cambió los nominados')
  expect(api.getBallotData).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole('radio', { name: 'Sebas' })).not.toBeInTheDocument()
})

test('shows the category description to clear up doubts', async () => {
  renderAt()
  expect(await screen.findByText('Para el que reclama cada pitazo.')).toBeInTheDocument()
})
