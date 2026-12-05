import { useEffect, type ReactNode } from 'react'

/** Hoja inferior estilo app móvil. Cierra con Escape o tocando el fondo. */
export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="rise-in relative flex max-h-[88dvh] w-full max-w-[480px] flex-col rounded-t-3xl border-t border-dorado/40 bg-verde-700"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 16px)' }}
      >
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-white/25" aria-hidden />
        <div className="flex items-center justify-between px-4 pt-2">
          <h2 className="font-display text-xl font-black">{title}</h2>
          <button type="button" onClick={onClose} className="min-h-11 min-w-11 text-xl text-white/70" aria-label="Cerrar">
            ×
          </button>
        </div>
        <div className="overflow-y-auto px-4 pb-2 pt-2">{children}</div>
      </div>
    </div>
  )
}
