type Props = { size?: number; className?: string }

/** Estatuilla propia de los Poli Oscars (no es la del Oscar real): figura con un balón de balonmano en alto. */
export function Statuette({ size = 48, className = '' }: Props) {
  return (
    <svg
      role="img"
      aria-label="Estatuilla Poli Oscar"
      width={size}
      height={size * 1.55}
      viewBox="0 0 40 62"
      className={className}
    >
      <defs>
        <linearGradient id="oro" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7dc8a" />
          <stop offset="0.55" stopColor="#e8c46a" />
          <stop offset="1" stopColor="#b8862b" />
        </linearGradient>
      </defs>
      <circle cx="27" cy="5" r="4" fill="url(#oro)" />
      <circle cx="18" cy="11" r="3.4" fill="url(#oro)" />
      <path
        d="M14 16c2-1.5 6-1.5 8 0l4-8 2.6 1.4-4 10 .4 8-1 15h-3l-.8-12-.8 12h-3l-1-15 .2-9-3 6-2.4-1.2z"
        fill="url(#oro)"
      />
      <rect x="9" y="48" width="22" height="5" rx="1.5" fill="url(#oro)" />
      <rect x="6" y="53" width="28" height="7" rx="2" fill="#b8862b" />
    </svg>
  )
}
