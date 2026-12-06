import type { ReactNode } from 'react'
import { GalaBackground } from './GalaBackground'

export function GalaShell({ children }: { children: ReactNode }) {
  return (
    <div className="gala-bg relative min-h-dvh">
      <GalaBackground />
      <div
        className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-4"
        style={{
          paddingTop: 'max(env(safe-area-inset-top), 16px)',
          paddingBottom: 'max(env(safe-area-inset-bottom), 16px)',
        }}
      >
        {children}
      </div>
    </div>
  )
}
