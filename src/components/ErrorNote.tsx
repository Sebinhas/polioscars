export function ErrorNote({ children }: { children: string | null }) {
  if (!children) return null
  return (
    <p role="alert" className="rounded-xl border border-red-300/40 bg-red-500/15 px-3 py-2.5 text-sm text-red-100">
      {children}
    </p>
  )
}
