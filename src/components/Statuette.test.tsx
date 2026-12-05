import { render, screen } from '@testing-library/react'
import { Statuette } from './Statuette'

test('renders the Poli Oscar statuette as an accessible image', () => {
  render(<Statuette />)
  expect(screen.getByRole('img', { name: 'Estatuilla Poli Oscar' })).toBeInTheDocument()
})
