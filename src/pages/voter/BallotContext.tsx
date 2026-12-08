import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { api } from '../../lib/api'
import { buildBallot } from '../../lib/ballot'
import type { Athlete, BallotCategory, Category, MyVote, Nomination } from '../../lib/types'

interface Raw { categories: Category[]; nominations: Nomination[]; athletes: Athlete[]; myVotes: MyVote[] }

interface BallotState {
  ballot: BallotCategory[]
  votingOpen: boolean
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  markVoted: (categoryId: string, athleteId: string) => void
  markClosed: () => void
}

const BallotContext = createContext<BallotState | null>(null)

export function BallotProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<Raw | null>(null)
  const [votingOpen, setVotingOpen] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const [data, open] = await Promise.all([api.getBallotData(), api.getVotingOpen()])
      setRaw(data)
      setVotingOpen(open)
      setError(null)
    } catch {
      setError('No pudimos cargar las nominaciones. Revisa tu conexión.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const markVoted = useCallback((categoryId: string, athleteId: string) => {
    setRaw((r) =>
      r ? { ...r, myVotes: [...r.myVotes.filter((v) => v.category_id !== categoryId), { category_id: categoryId, athlete_id: athleteId }] } : r,
    )
  }, [])

  const markClosed = useCallback(() => setVotingOpen(false), [])

  // Orden aleatorio de nominados por categoría: nuevo en cada visita, estable mientras la página siga abierta.
  const shuffleKeys = useRef(new Map<string, number>())
  const rank = useCallback((categoryId: string, athleteId: string) => {
    const key = `${categoryId}:${athleteId}`
    let r = shuffleKeys.current.get(key)
    if (r === undefined) {
      r = Math.random()
      shuffleKeys.current.set(key, r)
    }
    return r
  }, [])

  const ballot = useMemo(
    () => (raw ? buildBallot(raw.categories, raw.nominations, raw.athletes, raw.myVotes, rank) : []),
    [raw, rank],
  )

  return (
    <BallotContext.Provider value={{ ballot, votingOpen, loading, error, refresh, markVoted, markClosed }}>
      {children}
    </BallotContext.Provider>
  )
}

export function useBallot(): BallotState {
  const ctx = useContext(BallotContext)
  if (!ctx) throw new Error('useBallot must be used inside BallotProvider')
  return ctx
}
