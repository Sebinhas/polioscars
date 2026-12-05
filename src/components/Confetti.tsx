const COLORS = ['#e8c46a', '#f7dc8a', '#ffffff', '#b8862b', '#0f7a43']

/** Confeti dorado decorativo (CSS puro, respeta prefers-reduced-motion). */
export function Confetti({ pieces = 36 }: { pieces?: number }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {Array.from({ length: pieces }, (_, i) => {
        const left = (i * 37) % 100
        const delay = ((i * 53) % 100) / 100
        const dur = 2.4 + ((i * 29) % 15) / 10
        const size = 6 + ((i * 7) % 6)
        return (
          <span
            key={i}
            className="confetti-piece"
            style={{
              left: `${left}%`,
              width: size,
              height: size * 0.45,
              background: COLORS[i % COLORS.length],
              animationDelay: `${delay}s`,
              animationDuration: `${dur}s`,
            }}
          />
        )
      })}
    </div>
  )
}
