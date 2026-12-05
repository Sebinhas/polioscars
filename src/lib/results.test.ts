import { rankResults } from './results'
import type { ResultRow } from './types'

const row = (o: Partial<ResultRow>): ResultRow => ({
  category_id: 'c1', category_name: 'El que más alega', team: 'masculino', sort_order: 1,
  athlete_id: 'a1', athlete_name: 'Sebas', votes: 0, ...o,
})

test('keeps zero-vote nominees and sorts by votes desc', () => {
  const r = rankResults([
    row({ athlete_id: 'a1', athlete_name: 'Sebas', votes: 0 }),
    row({ athlete_id: 'a2', athlete_name: 'Andrés', votes: 3 }),
  ])
  expect(r[0].nominees.map((n) => n.athlete_id)).toEqual(['a2', 'a1'])
  expect(r[0].total).toBe(3)
  expect(r[0].winners).toEqual(['a2'])
})

test('a tie yields multiple winners', () => {
  const r = rankResults([
    row({ athlete_id: 'a1', athlete_name: 'Sebas', votes: 5 }),
    row({ athlete_id: 'a2', athlete_name: 'Andrés', votes: 5 }),
    row({ athlete_id: 'a3', athlete_name: 'Mateo', votes: 1 }),
  ])
  expect(r[0].winners.sort()).toEqual(['a1', 'a2'])
  expect(r[0].total).toBe(11)
})

test('all zeros yields no winners', () => {
  const r = rankResults([row({ athlete_id: 'a1' }), row({ athlete_id: 'a2', athlete_name: 'Andrés' })])
  expect(r[0].winners).toEqual([])
})

test('groups categories, femenino first then sort_order', () => {
  const r = rankResults([
    row({ category_id: 'm', team: 'masculino', sort_order: 0 }),
    row({ category_id: 'f2', team: 'femenino', sort_order: 2 }),
    row({ category_id: 'f1', team: 'femenino', sort_order: 1 }),
  ])
  expect(r.map((c) => c.category_id)).toEqual(['f1', 'f2', 'm'])
})
