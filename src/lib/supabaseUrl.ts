/** Permite VITE_SUPABASE_URL relativa (ej. "/sb") para pasar por el proxy de Vite en desarrollo / ngrok. */
export function resolveSupabaseUrl(url: string, origin: string): string {
  return url.startsWith('/') ? `${origin}${url}` : url
}
