import { resolveSupabaseUrl } from './supabaseUrl'

test('a relative path is resolved against the current origin (proxied through Vite)', () => {
  expect(resolveSupabaseUrl('/sb', 'https://abc.ngrok-free.app')).toBe('https://abc.ngrok-free.app/sb')
})

test('an absolute URL is used as is', () => {
  expect(resolveSupabaseUrl('https://xyz.supabase.co', 'https://abc.ngrok-free.app')).toBe('https://xyz.supabase.co')
})
