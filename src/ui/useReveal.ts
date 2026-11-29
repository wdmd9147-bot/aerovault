import { useEffect, type RefObject } from 'react'

/**
 * Progressive reveal for scroll content: every `[data-reveal]` element inside
 * `root` gets `data-revealed` the first time it scrolls into view. The
 * fade/rise itself is CSS, and only applies when the visitor has no
 * reduced-motion preference. Content stays visible without JavaScript or
 * IntersectionObserver, and hidden content is only transparent, so screen
 * readers can always read it.
 */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = root.current
    if (!container) return
    const items = Array.from(container.querySelectorAll<HTMLElement>('[data-reveal]'))
    const reveal = (el: Element) => el.setAttribute('data-revealed', '')

    if (!('IntersectionObserver' in window)) {
      items.forEach(reveal)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          reveal(entry.target)
          observer.unobserve(entry.target)
        }
      },
      // Reveal once the item is ~15% into the viewport from the bottom.
      { rootMargin: '0px 0px -15% 0px', threshold: 0.1 },
    )
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [root])
}
