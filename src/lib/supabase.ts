import { createClient } from '@supabase/supabase-js'
import { resolveSupabaseUrl } from './supabaseUrl'

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? 'http://localhost'
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? 'missing-key'
const url = resolveSupabaseUrl(rawUrl, typeof window !== 'undefined' ? window.location.origin : 'http://localhost')

export const supabase = createClient(url, anonKey, {
  auth: { persistSession: true, autoRefreshToken: true },
})
