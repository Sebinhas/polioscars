import { supabase } from './supabase'
import type { Athlete, Category, MyVote, Nomination, Profile, ResultRow, Team } from './types'

function check<T>(res: { data: T; error: unknown }): T {
  if (res.error) throw res.error
  return res.data
}

async function myId(): Promise<string> {
  const { data } = await supabase.auth.getSession()
  const id = data.session?.user.id
  if (!id) throw { code: 'no_session', message: 'No hay sesión' }
  return id
}

export interface AdminVote {
  vote_id: string
  voter_id: string
  voter_name: string
  voter_email: string
  category_name: string
  team: Team
  athlete_name: string
  created_at: string
}

export const api = {
  // ---- auth ----
  /** needsConfirmation = true cuando Supabase exige confirmar el correo (no devuelve sesión). */
  async signUp(name: string, email: string, password: string): Promise<{ needsConfirmation: boolean }> {
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { name: name.trim() } } })
    if (error) throw error
    return { needsConfirmation: !data.session }
  },
  async signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) throw error
  },
  async signOut() {
    await supabase.auth.signOut()
  },
  async getMyProfile(): Promise<Profile> {
    const id = await myId()
    return check(await supabase.from('profiles').select('id,name,email,role').eq('id', id).single()) as Profile
  },

  // ---- settings ----
  async getVotingOpen(): Promise<boolean> {
    const row = check(await supabase.from('settings').select('voting_open').eq('id', 1).single()) as { voting_open: boolean }
    return row.voting_open
  },
  async setVotingOpen(open: boolean) {
    check(await supabase.from('settings').update({ voting_open: open }).eq('id', 1))
  },

  // ---- voter ----
  async getBallotData(): Promise<{ categories: Category[]; nominations: Nomination[]; athletes: Athlete[]; myVotes: MyVote[] }> {
    const id = await myId()
    const [c, n, a, v] = await Promise.all([
      supabase.from('categories').select('id,name,team,sort_order,description'),
      supabase.from('nominations').select('category_id,athlete_id'),
      supabase.from('athletes').select('id,name'),
      supabase.from('votes').select('category_id,athlete_id').eq('voter_id', id),
    ])
    return {
      categories: check(c) as Category[],
      nominations: check(n) as Nomination[],
      athletes: check(a) as Athlete[],
      myVotes: check(v) as MyVote[],
    }
  },
  async castVote(categoryId: string, athleteId: string) {
    const voter_id = await myId()
    check(await supabase.from('votes').insert({ voter_id, category_id: categoryId, athlete_id: athleteId }))
  },

  // ---- admin ----
  async getResults(): Promise<ResultRow[]> {
    return check(await supabase.rpc('admin_results')) as ResultRow[]
  },
  async listCategories(): Promise<Category[]> {
    return check(await supabase.from('categories').select('id,name,team,sort_order,description').order('sort_order').order('created_at')) as Category[]
  },
  async saveCategory(c: { id?: string; name: string; team: Team; sort_order: number; description: string }) {
    const row = { name: c.name.trim(), team: c.team, sort_order: c.sort_order, description: c.description.trim() }
    if (c.id) check(await supabase.from('categories').update(row).eq('id', c.id))
    else check(await supabase.from('categories').insert(row))
  },
  async deleteCategory(id: string) {
    check(await supabase.from('categories').delete().eq('id', id))
  },
  async listAthletes(): Promise<Athlete[]> {
    return check(await supabase.from('athletes').select('id,name').order('name')) as Athlete[]
  },
  async saveAthlete(a: { id?: string; name: string }) {
    if (a.id) check(await supabase.from('athletes').update({ name: a.name.trim() }).eq('id', a.id))
    else check(await supabase.from('athletes').insert({ name: a.name.trim() }))
  },
  async deleteAthlete(id: string) {
    check(await supabase.from('athletes').delete().eq('id', id))
  },
  async listNominations(): Promise<Nomination[]> {
    return check(await supabase.from('nominations').select('category_id,athlete_id')) as Nomination[]
  },
  async setNominees(categoryId: string, athleteIds: string[]) {
    const current = (check(await supabase.from('nominations').select('athlete_id').eq('category_id', categoryId)) as { athlete_id: string }[]).map((r) => r.athlete_id)
    const toRemove = current.filter((id) => !athleteIds.includes(id))
    const toAdd = athleteIds.filter((id) => !current.includes(id))
    if (toRemove.length) check(await supabase.from('nominations').delete().eq('category_id', categoryId).in('athlete_id', toRemove))
    if (toAdd.length) check(await supabase.from('nominations').insert(toAdd.map((athlete_id) => ({ category_id: categoryId, athlete_id }))))
  },
  async getAllVotes(): Promise<AdminVote[]> {
    return check(await supabase.rpc('admin_votes')) as AdminVote[]
  },
  async deleteVote(voteId: string) {
    check(await supabase.from('votes').delete().eq('id', voteId))
  },
  async deleteUser(userId: string) {
    check(await supabase.rpc('admin_delete_user', { target: userId }))
  },
}
