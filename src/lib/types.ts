export type Team = 'femenino' | 'masculino'
export type Role = 'voter' | 'admin'

export interface Profile { id: string; name: string; email: string; role: Role }
export interface Category { id: string; name: string; team: Team; sort_order: number; description: string }
export interface Athlete { id: string; name: string }
export interface Nomination { category_id: string; athlete_id: string }
export interface MyVote { category_id: string; athlete_id: string }

export interface BallotCategory extends Category {
  nominees: Athlete[]
  votedAthleteId: string | null
}

export interface ResultRow {
  category_id: string
  category_name: string
  team: Team
  sort_order: number
  athlete_id: string
  athlete_name: string
  votes: number
}

export interface CategoryResult {
  category_id: string
  name: string
  team: Team
  sort_order: number
  total: number
  nominees: { athlete_id: string; name: string; votes: number }[]
  winners: string[]
}

export const TEAMS: Team[] = ['femenino', 'masculino']
export const TEAM_LABEL: Record<Team, string> = { femenino: 'Femenino', masculino: 'Masculino' }
