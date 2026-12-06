import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Categories } from './Categories'
import { api } from '../../lib/api'

vi.mock('../../lib/api', () => ({
  api: {
    listCategories: vi.fn(),
    listAthletes: vi.fn(),
    listNominations: vi.fn(),
    saveCategory: vi.fn(),
    deleteCategory: vi.fn(),
    setNominees: vi.fn(),
  },
}))

beforeEach(() => {
  vi.mocked(api.listCategories).mockReset().mockResolvedValue([{ id: 'c1', name: 'El que más alega', team: 'masculino', sort_order: 1, description: '' }])
  vi.mocked(api.listAthletes).mockReset().mockResolvedValue([
    { id: 'a', name: 'Andrés' },
    { id: 'b', name: 'Sebas' },
    { id: 'z', name: 'Zuluaga' },
  ])
  vi.mocked(api.listNominations).mockReset().mockResolvedValue([])
  vi.mocked(api.saveCategory).mockReset().mockResolvedValue(undefined)
  vi.mocked(api.deleteCategory).mockReset().mockResolvedValue(undefined)
  vi.mocked(api.setNominees).mockReset().mockResolvedValue(undefined)
})

test('creating a category with an empty name does not save', async () => {
  const u = userEvent.setup()
  render(<Categories />)
  await u.click(await screen.findByRole('button', { name: '+ Nueva categoría' }))
  await u.click(screen.getByRole('button', { name: 'Guardar categoría' }))
  expect(api.saveCategory).not.toHaveBeenCalled()
  expect(screen.getByRole('alert')).toHaveTextContent('Ponle nombre a la categoría')
})

test('deleting asks for confirmation before calling deleteCategory', async () => {
  const u = userEvent.setup()
  render(<Categories />)
  const card = (await screen.findByText('El que más alega')).closest('li')!
  await u.click(within(card).getByRole('button', { name: 'Borrar' }))
  expect(api.deleteCategory).not.toHaveBeenCalled()
  const dialog = screen.getByRole('dialog')
  expect(dialog).toHaveTextContent('Se borrarán también sus nominaciones y votos')
  await u.click(within(dialog).getByRole('button', { name: 'Sí, borrar' }))
  expect(api.deleteCategory).toHaveBeenCalledWith('c1')
})

test('checking two athletes and saving sets the nominees', async () => {
  const u = userEvent.setup()
  render(<Categories />)
  const card = (await screen.findByText('El que más alega')).closest('li')!
  await u.click(within(card).getByRole('button', { name: 'Nominados (0)' }))
  await u.click(screen.getByRole('checkbox', { name: 'Andrés' }))
  await u.click(screen.getByRole('checkbox', { name: 'Sebas' }))
  await u.click(screen.getByRole('button', { name: 'Guardar nominados' }))
  expect(api.setNominees).toHaveBeenCalledWith('c1', ['a', 'b'])
})

test('creating a category saves its description and order is automatic', async () => {
  const u = userEvent.setup()
  render(<Categories />)
  await u.click(await screen.findByRole('button', { name: '+ Nueva categoría' }))
  expect(screen.queryByLabelText(/Orden/)).not.toBeInTheDocument()
  await u.type(screen.getByLabelText('Nombre'), 'El más impuntual')
  await u.type(screen.getByLabelText(/Descripción/), 'Para el que siempre llega tarde al calentamiento.')
  await u.click(screen.getByRole('button', { name: 'Guardar categoría' }))
  expect(api.saveCategory).toHaveBeenCalledWith({
    name: 'El más impuntual',
    team: 'masculino',
    sort_order: 2,
    description: 'Para el que siempre llega tarde al calentamiento.',
  })
})
