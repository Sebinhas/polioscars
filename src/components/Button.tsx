import type { ButtonHTMLAttributes } from 'react'

type Variant = 'white' | 'gold' | 'ghost' | 'danger'

const styles: Record<Variant, string> = {
  white: 'bg-white text-verde-700 hover:bg-white/90',
  gold: 'bg-dorado text-verde-900 hover:bg-dorado-claro',
  ghost: 'border border-white/30 bg-transparent text-white hover:bg-white/10',
  danger: 'border border-red-300/50 bg-red-500/15 text-red-100 hover:bg-red-500/25',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }

export function Button({ variant = 'white', className = '', type = 'button', ...rest }: Props) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 text-sm font-extrabold transition active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
      {...rest}
    />
  )
}
