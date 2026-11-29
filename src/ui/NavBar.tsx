import { useEffect, useState } from 'react'

/** Minimal fixed navigation: wordmark, section links, one call to action. */
export function NavBar({ page }: { page: 'home' | 'spacecraft' }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav${scrolled ? ' nav--scrolled' : ''}`}>
      <a className="nav__brand" href="#top" aria-label="Space Mission Design Lab, back to top">
        <svg className="nav__mark" viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <ellipse cx="16" cy="16" rx="14" ry="5" fill="none" stroke="currentColor" strokeWidth="1.2" transform="rotate(-24 16 16)" />
          <circle cx="28.2" cy="11" r="1.8" fill="currentColor" />
        </svg>
        <span className="nav__wordmark">
          Space Mission <strong>Design Lab</strong>
        </span>
      </a>
      <nav className="nav__links" aria-label="Primary">
        <a href="#top">Overview</a>
        <a href="#earth">Earth</a>
        <a href="#our-home">Our Home</a>
        <a href="#/spacecraft" aria-current={page === 'spacecraft' ? 'page' : undefined}>
          Spacecraft
        </a>
      </nav>
      <a className="button button--small" href="#earth">
        Explore
      </a>
    </header>
  )
}
