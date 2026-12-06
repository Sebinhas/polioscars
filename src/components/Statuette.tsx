import { useId } from 'react'

type Props = { size?: number; className?: string }

/**
 * Estatuilla propia de los Poli Oscars: jugador(a) de balonmano en lanzamiento en suspensión,
 * figura neutra (sin género) en dorado sobre un pedestal. Dibujo original, no basado en el Oscar real.
 */
export function Statuette({ size = 48, className = '' }: Props) {
  const id = useId().replace(/:/g, '')
  const oro = `oro-${id}`
  const base = `base-${id}`
  const limb = { stroke: `url(#${oro})`, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' }

  return (
    <svg
      role="img"
      aria-label="Estatuilla Poli Oscar"
      width={size}
      height={size * 1.25}
      viewBox="0 0 120 150"
      className={className}
    >
      <defs>
        <linearGradient id={oro} x1="20" y1="10" x2="100" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fbe7a1" />
          <stop offset="0.45" stopColor="#e8c46a" />
          <stop offset="1" stopColor="#a87a22" />
        </linearGradient>
        <linearGradient id={base} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9b25a" />
          <stop offset="1" stopColor="#8a6418" />
        </linearGradient>
      </defs>

      {/* poste que sostiene la figura en el aire */}
      <path d="M69 97 L63 118" {...limb} strokeWidth={4} />

      {/* pierna estirada hacia atrás: muslo, pantorrilla, pie */}
      <path d="M53 66 L39 84" {...limb} strokeWidth={11} />
      <path d="M39 84 L21 100" {...limb} strokeWidth={7.5} />
      <path d="M21 100 L13 99" {...limb} strokeWidth={5.5} />
      {/* pierna recogida */}
      <path d="M60 66 L77 75" {...limb} strokeWidth={11} />
      <path d="M77 75 L67 93" {...limb} strokeWidth={7.5} />
      <path d="M67 93 L74 97" {...limb} strokeWidth={5.5} />

      {/* cadera / pantaloneta */}
      <ellipse cx={57} cy={64} rx={9} ry={7} transform="rotate(-20 57 64)" fill={`url(#${oro})`} />

      {/* torso atlético inclinado */}
      <path
        d="M54 33 Q63 30 73 36 L64 64 Q57 66 50 62 Z"
        fill={`url(#${oro})`}
        stroke={`url(#${oro})`}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path d="M64 28 L64 34" {...limb} strokeWidth={6} />

      {/* brazo de lanzamiento, armado atrás con el balón */}
      <path d="M57 37 L43 44" {...limb} strokeWidth={7.5} />
      <path d="M43 44 L32 35" {...limb} strokeWidth={6} />
      <circle cx={25} cy={30} r={8} fill={`url(#${oro})`} />
      <path d="M17.5 28 Q25 24 32.5 28 M19 35 Q25 31 31 35 M25 22 Q21 30 25 38" stroke="#9a6f1e" strokeWidth={1.1} fill="none" opacity={0.6} />

      {/* brazo de adelante, levantado con la mano abierta */}
      <path d="M70 37 L82 31" {...limb} strokeWidth={7.5} />
      <path d="M82 31 L88 19" {...limb} strokeWidth={6} />
      <path d="M88 19 L85 11 M88 19 L89.5 10 M88 19 L93.5 11.5 M88 19 L96 16 M88 19 L82 16" {...limb} strokeWidth={2.4} />

      {/* cabeza */}
      <circle cx={66} cy={20} r={7.5} fill={`url(#${oro})`} />

      {/* pedestal */}
      <rect x={38} y={117} width={44} height={6} rx={2} fill={`url(#${oro})`} />
      <rect x={30} y={123} width={60} height={14} rx={3} fill={`url(#${base})`} />
      <rect x={30} y={128} width={60} height={2} fill="#fbe7a1" opacity={0.35} />
    </svg>
  )
}
