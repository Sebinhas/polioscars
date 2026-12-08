import { buildBallot, teamProgress, nextPending } from './ballot'
import type { Athlete, Category, Nomination, MyVote } from './types'

const athletes: Athlete[] = [
  { id: 'a1', name: 'Sebas' },
  { id: 'a2', name: 'Andrés' },
  { id: 'a3', name: 'Laura' },
]
const categories: Category[] = [
  { id: 'm2', name: 'El más impuntual', team: 'masculino', sort_order: 2, description: '' },
  { id: 'm1', name: 'El que más alega', team: 'masculino', sort_order: 1, description: '' },
  { id: 'm3', name: 'Mejor celebración', team: 'masculino', sort_order: 3, description: '' },
  { id: 'f1', name: 'Mejor arquera', team: 'femenino', sort_order: 1, description: '' },
  { id: 'empty', name: 'Sin nominados', team: 'femenino', sort_order: 0, description: '' },
]
const nominations: Nomination[] = [
  { category_id: 'm1', athlete_id: 'a1' },
  { category_id: 'm1', athlete_id: 'a2' },
  { category_id: 'm2', athlete_id: 'a1' },
  { category_id: 'm3', athlete_id: 'a2' },
  { category_id: 'f1', athlete_id: 'a3' },
]

test('buildBallot excludes categories with no nominees', () => {
  const b = buildBallot(categories, nominations, athletes, [])
  expect(b.map((c) => c.id)).not.toContain('empty')
})

test('buildBallot sorts by sort_order and nominees by name', () => {
  const b = buildBallot(categories, nominations, athletes, [])
  expect(b.filter((c) => c.team === 'masculino').map((c) => c.id)).toEqual(['m1', 'm2', 'm3'])
  expect(b.find((c) => c.id === 'm1')!.nominees.map((n) => n.name)).toEqual(['Andrés', 'Sebas'])
})

test('buildBallot orders nominees by the given rank when provided', () => {
  const rank = (_c: string, athleteId: string) => ({ a1: 0.1, a2: 0.9, a3: 0.5 })[athleteId]!
  const b = buildBallot(categories, nominations, athletes, [], rank)
  expect(b.find((c) => c.id === 'm1')!.nominees.map((n) => n.name)).toEqual(['Sebas', 'Andrés'])
})

test('buildBallot sets votedAthleteId from my votes', () => {
  const b = buildBallot(categories, nominations, athletes, [{ category_id: 'm1', athlete_id: 'a2' }])
  expect(b.find((c) => c.id === 'm1')!.votedAthleteId).toBe('a2')
  expect(b.find((c) => c.id === 'm2')!.votedAthleteId).toBeNull()
})

test('a vote for a nominee no longer nominated leaves the category pending', () => {
  const votes: MyVote[] = [{ category_id: 'm2', athlete_id: 'a2' }]
  const b = buildBallot(categories, nominations, athletes, votes)
  expect(b.find((c) => c.id === 'm2')!.votedAthleteId).toBeNull()
})

test('teamProgress counts voted categories of a team', () => {
  const votes: MyVote[] = [
    { category_id: 'm1', athlete_id: 'a1' },
    { category_id: 'm2', athlete_id: 'a1' },
  ]
  const b = buildBallot(categories, nominations, athletes, votes)
  expect(teamProgress(b, 'masculino')).toEqual({ done: 2, total: 3 })
  expect(teamProgress(b, 'femenino')).toEqual({ done: 0, total: 1 })
})

test('nextPending returns first pending in preferred team, then other team, then null', () => {
  let b = buildBallot(categories, nominations, athletes, [{ category_id: 'm1', athlete_id: 'a1' }])
  expect(nextPending(b, 'masculino')!.id).toBe('m2')

  b = buildBallot(categories, nominations, athletes, [
    { category_id: 'm1', athlete_id: 'a1' },
    { category_id: 'm2', athlete_id: 'a1' },
    { category_id: 'm3', athlete_id: 'a2' },
  ])
  expect(nextPending(b, 'masculino')!.id).toBe('f1')

  b = buildBallot(categories, nominations, athletes, [
    { category_id: 'm1', athlete_id: 'a1' },
    { category_id: 'm2', athlete_id: 'a1' },
    { category_id: 'm3', athlete_id: 'a2' },
    { category_id: 'f1', athlete_id: 'a3' },
  ])
  expect(nextPending(b, 'masculino')).toBeNull()
})
