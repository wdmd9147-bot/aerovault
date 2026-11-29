import { useEffect, useState } from 'react'
import { parseRoute, type Route } from '../spacecraft/inspectionState'

/** Hash-based routing: no router dependency, and back/forward just work. */
export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash))
  useEffect(() => {
    const onHashChange = () => setRoute(parseRoute(window.location.hash))
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
  return route
}

/**
 * Set when the visitor leaves the homepage for another page, so the homepage
 * knows (on its next mount) to scroll to the requested anchor itself. On a
 * plain page load it stays false and the browser's scroll restoration wins.
 */
let leftHomepage = false

export function markLeftHomepage() {
  leftHomepage = true
}

/** Returns true once after returning from another page. */
export function consumeReturnToHomepage(): boolean {
  const value = leftHomepage
  leftHomepage = false
  return value
}
