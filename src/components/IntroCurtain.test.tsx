import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { IntroCurtain, INTRO_KEY } from './IntroCurtain'

function mockReducedMotion(reduce: boolean) {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: reduce && q.includes('reduce'),
    media: q,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as never
}

beforeEach(() => {
  localStorage.clear()
  mockReducedMotion(false)
  vi.useRealTimers()
})

test('shows the curtain intro on the first visit', () => {
  render(<IntroCurtain />)
  expect(screen.getByRole('dialog', { name: 'Bienvenida a Los Poli Oscars' })).toBeInTheDocument()
})

test('does not show it again once seen', () => {
  localStorage.setItem(INTRO_KEY, '1')
  render(<IntroCurtain />)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('"Saltar" closes it and remembers it', async () => {
  render(<IntroCurtain />)
  await userEvent.click(screen.getByRole('button', { name: 'Saltar' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(localStorage.getItem(INTRO_KEY)).toBe('1')
})

test('closes by itself when the show ends', () => {
  vi.useFakeTimers()
  render(<IntroCurtain />)
  act(() => {
    vi.advanceTimersByTime(4500)
  })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('is skipped entirely with reduced motion', () => {
  mockReducedMotion(true)
  render(<IntroCurtain />)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
