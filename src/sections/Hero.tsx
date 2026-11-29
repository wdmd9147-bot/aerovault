import { useEffect, useRef, useState } from 'react'
import { HeroScene } from '../scene/hero/HeroScene'

type HeroProps = {
  /** Reports whether the hero still covers the whole viewport. */
  onCoverChange: (coversViewport: boolean) => void
}

/**
 * Homepage hero: a cinematic 3D spaceplane over a planet, with the
 * headline and call to action. Its canvas renders only while the hero is
 * on screen; the parent pauses the Earth canvas while the hero covers it.
 */
export function Hero({ onCoverChange }: HeroProps) {
  const ref = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting)
        onCoverChange(entry.intersectionRatio >= 0.995)
      },
      { threshold: [0, 0.995, 1] },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [onCoverChange])

  return (
    <section className="hero" id="top" aria-labelledby="hero-title" ref={ref}>
      <HeroScene active={visible} />
      <div className="hero__content">
        <p className="hero__eyebrow">Orbital design · Earth observation · Spaceflight</p>
        <h1 className="hero__title" id="hero-title">
          Design the <span className="hero__title-accent">next mission</span>
        </h1>
        <p className="hero__lead">
          An interactive lab for exploring spaceflight, starting with our home planet seen from
          orbit.
        </p>
        <div className="hero__actions">
          <a className="button button--primary" href="#earth">
            Start exploring
          </a>
          <a className="button button--ghost" href="#our-home">
            Meet Earth
          </a>
        </div>
      </div>
      <a className="hero__spec" href="#/spacecraft">
        <span className="hero__spec-name">SMDL-01 · Concept spaceplane</span>
        <span className="hero__spec-cta">
          Explore spacecraft
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </span>
      </a>
      <a className="hero__scroll" href="#earth">
        <span>Scroll</span>
        <span className="hero__scroll-line" aria-hidden="true" />
      </a>
    </section>
  )
}
