import { useRef, type CSSProperties } from 'react'
import { useReveal } from '../ui/useReveal'

/** Key facts, shown as a description list (term → value). */
const FACTS = [
  { label: 'Position', value: '3rd', unit: '', detail: 'planet from the Sun', approx: false },
  {
    label: 'Diameter',
    value: '12,742',
    unit: 'km',
    detail: 'average diameter, slightly wider at the equator',
    approx: true,
  },
  { label: 'Water', value: '71', unit: '%', detail: 'of the surface is covered by water', approx: true },
]

/**
 * Chapter 01: the first educational section. It scrolls over the fixed 3D
 * Earth while the scroll-controlled camera moves in, and each block fades in
 * as it enters the viewport.
 */
export function EarthHome() {
  const sectionRef = useRef<HTMLElement>(null)
  useReveal(sectionRef)

  return (
    <section className="story" id="our-home" aria-labelledby="earth-home-title" ref={sectionRef}>
      <div className="story__block story__panel" data-reveal>
        <p className="story__eyebrow">Chapter 01</p>
        <h2 className="story__title" id="earth-home-title">
          Earth — Our Home
        </h2>
        <p className="story__lead">
          The only world we know of that supports life: a rocky planet, mostly covered by
          ocean and wrapped in a thin layer of air.
        </p>
      </div>

      <dl className="story__block story__facts">
        {FACTS.map((fact, index) => (
          <div
            className="story__panel story__fact"
            data-reveal
            key={fact.label}
            style={{ '--reveal-delay': `${index * 120}ms` } as CSSProperties}
          >
            <dt className="story__fact-label">{fact.label}</dt>
            <dd className="story__fact-value">
              {fact.approx && (
                <>
                  <span className="story__fact-approx" aria-hidden="true">
                    ≈
                  </span>
                  <span className="visually-hidden">about </span>
                </>
              )}
              {fact.value}
              {fact.unit && (
                <span className="story__fact-unit">
                  {fact.unit === 'km' ? '\u00a0' : ''}
                  {fact.unit}
                </span>
              )}
            </dd>
            <dd className="story__fact-detail">{fact.detail}</dd>
          </div>
        ))}
      </dl>

      <div className="story__block story__panel story__atmosphere" data-reveal>
        <h3 className="story__subtitle">Why the atmosphere matters</h3>
        <p>
          The thin blue glow at Earth&rsquo;s edge is the atmosphere: a layer of mostly
          nitrogen and oxygen that makes life possible.
        </p>
        <ul className="story__list">
          <li>It provides the oxygen that animals, including us, breathe.</li>
          <li>Its ozone layer absorbs most of the Sun&rsquo;s harmful ultraviolet light.</li>
          <li>
            It traps heat, keeping the average surface temperature around 15&nbsp;°C
            instead of about &minus;18&nbsp;°C, so water can stay liquid.
          </li>
          <li>It burns up most small meteoroids before they reach the ground.</li>
        </ul>
      </div>
    </section>
  )
}
