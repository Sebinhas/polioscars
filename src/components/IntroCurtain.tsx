import { useEffect, useState } from 'react'
import { Statuette } from './Statuette'

export const INTRO_KEY = 'poli-oscars-intro-v1'
const SHOW_MS = 3600
const FADE_MS = 500

function shouldShow(): boolean {
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
    if (new URLSearchParams(window.location.search).has('intro')) return true
    return localStorage.getItem(INTRO_KEY) !== '1'
  } catch {
    return false
  }
}

function remember() {
  try {
    localStorage.setItem(INTRO_KEY, '1')
  } catch {
    /* sin storage: se volverá a ver, no pasa nada */
  }
}

/** Telón de gala que se abre la primera vez que alguien entra. */
export function IntroCurtain() {
  const [visible, setVisible] = useState(shouldShow)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!visible) return
    const t1 = setTimeout(() => setLeaving(true), SHOW_MS)
    const t2 = setTimeout(() => {
      remember()
      setVisible(false)
    }, SHOW_MS + FADE_MS)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [visible])

  if (!visible) return null

  function skip() {
    remember()
    setVisible(false)
  }

  return (
    <div role="dialog" aria-label="Bienvenida a Los Poli Oscars" className={`intro ${leaving ? 'intro--leaving' : ''}`}>
      <div className="intro__stage">
        <div className="intro__spot" aria-hidden />
        <div className="intro__star">
          <div className="intro__statuette">
            <Statuette size={128} />
          </div>
          <p className="intro__title font-display">
            <span className="intro__line">Los Poli</span>
            <span className="intro__line intro__line--gold">Oscars</span>
          </p>
          <p className="intro__season">Balonmano Poli · temporada 2026</p>
        </div>
      </div>
      <div className="intro__curtain intro__curtain--left" aria-hidden />
      <div className="intro__curtain intro__curtain--right" aria-hidden />
      <div className="intro__valance" aria-hidden />
      <button type="button" className="intro__skip" onClick={skip}>
        Saltar
      </button>
    </div>
  )
}
