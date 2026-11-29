import { HomePage } from './pages/HomePage'
import { SpacecraftInspection } from './pages/SpacecraftInspection'
import { NavBar } from './ui/NavBar'
import { useRoute } from './ui/useRoute'

/**
 * Two views, chosen by the URL hash: the homepage (default, including in-page
 * anchors like #earth) and the spacecraft inspection page (#/spacecraft).
 * Only one is mounted at a time, so only one page's 3D scenes exist.
 */
export default function App() {
  const route = useRoute()
  return (
    <>
      <NavBar page={route.page} />
      {route.page === 'spacecraft' ? <SpacecraftInspection routePart={route.part} /> : <HomePage />}
    </>
  )
}
