import type { Athlete, BallotCategory, Category, MyVote, Nomination, Team } from './types'

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'es')

export function buildBallot(
  categories: Category[],
  nominations: Nomination[],
  athletes: Athlete[],
  myVotes: MyVote[],
  rank?: (categoryId: string, athleteId: string) => number,
): BallotCategory[] {
  const athleteById = new Map(athletes.map((a) => [a.id, a]))
  const voteByCategory = new Map(myVotes.map((v) => [v.category_id, v.athlete_id]))

  return categories
    .map((c) => {
      const nominees = nominations
        .filter((n) => n.category_id === c.id)
        .map((n) => athleteById.get(n.athlete_id))
        .filter((a): a is Athlete => Boolean(a))
        .sort(rank ? (a, b) => rank(c.id, a.id) - rank(c.id, b.id) || byName(a, b) : byName)
      const voted = voteByCategory.get(c.id) ?? null
      const votedAthleteId = voted && nominees.some((n) => n.id === voted) ? voted : null
      return { ...c, nominees, votedAthleteId }
    })
    .filter((c) => c.nominees.length > 0)
    .sort((a, b) => a.sort_order - b.sort_order || byName(a, b))
}

export function teamProgress(ballot: BallotCategory[], team: Team) {
  const ofTeam = ballot.filter((c) => c.team === team)
  return { done: ofTeam.filter((c) => c.votedAthleteId !== null).length, total: ofTeam.length }
}

export function nextPending(ballot: BallotCategory[], preferredTeam: Team): BallotCategory | null {
  const pending = ballot.filter((c) => c.votedAthleteId === null)
  return pending.find((c) => c.team === preferredTeam) ?? pending[0] ?? null
}
