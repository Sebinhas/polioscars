const DUST = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 41 + 7) % 100,
  size: 2 + ((i * 5) % 3),
  dur: 14 + ((i * 7) % 10),
  delay: -((i * 13) % 20),
  drift: ((i % 5) - 2) * 14,
}))

/** Fondo vivo: reflectores que barren, polvo dorado y las líneas del área de balonmano. */
export function GalaBackground() {
  return (
    <div aria-hidden className="gala-bg-layer">
      <div className="beam beam--left" />
      <div className="beam beam--right" />

      <svg className="court-lines" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax meet">
        {/* área de 6 m */}
        <path d="M20 220 Q20 70 200 70 Q380 70 380 220" fill="none" stroke="#e8c46a" strokeWidth="2" />
        {/* línea de 9 m (punteada) */}
        <path d="M-40 220 Q-40 10 200 10 Q440 10 440 220" fill="none" stroke="#e8c46a" strokeWidth="2" strokeDasharray="10 9" />
        {/* línea de 7 m */}
        <path d="M188 52 L212 52" stroke="#e8c46a" strokeWidth="2" />
      </svg>

      {DUST.map((d, i) => (
        <span
          key={i}
          className="dust"
          style={{
            left: `${d.left}%`,
            width: d.size,
            height: d.size,
            animationDuration: `${d.dur}s`,
            animationDelay: `${d.delay}s`,
            ['--drift' as string]: `${d.drift}px`,
          }}
        />
      ))}
    </div>
  )
}
