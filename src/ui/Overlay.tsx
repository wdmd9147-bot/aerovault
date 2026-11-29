import { useProgress } from '@react-three/drei'
import { useSyncExternalStore } from 'react'
import { getCameraPhase, subscribeCameraPhase } from '../animation/cameraProgress'

/** HTML layer above the canvas: title, interaction hint, loader, credits. */
type OverlayProps = { sceneError: Error | null }

export function Overlay({ sceneError }: OverlayProps) {
  const { active, progress } = useProgress()
  const cameraPhase = useSyncExternalStore(subscribeCameraPhase, getCameraPhase)
  // Appears once the intro has finished, or as soon as the user takes over.
  const showHint = cameraPhase === 'done' || cameraPhase === 'user'

  return (
    <div className="overlay">
      <div className="overlay__header">
        {/* The page's h1 is the hero headline; this is a visual label. */}
        <p className="overlay__eyebrow">Live view</p>
        <p className="overlay__title">Earth</p>
      </div>

      {sceneError && (
        <div className="overlay__loader overlay__error" role="alert">
          Earth imagery could not be loaded.
          <br />
          Check <code>public/textures/earth/</code>, or run <code>npm run textures</code>.
        </div>
      )}

      {active && !sceneError && (
        <div className="overlay__loader" role="status" aria-live="polite">
          Loading Earth imagery… {Math.round(progress)}%
        </div>
      )}

      <footer className="overlay__footer">
        {/* Kept in the layout (opacity only) so the footer never shifts. */}
        <p className={`overlay__hint${showHint ? ' overlay__hint--visible' : ''}`}>
          <span className="overlay__hint-pointer">
            Scroll to explore · Drag to orbit · Pinch or Ctrl/⌘ + scroll to zoom
          </span>
          <span className="overlay__hint-touch">
            Swipe up to explore · Drag sideways to orbit · Pinch to zoom
          </span>
        </p>
        <p className="overlay__credit">
          Earth imagery:{' '}
          <a
            href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/"
            target="_blank"
            rel="noreferrer"
          >
            Blue Marble: Next Generation
          </a>
          , NASA Earth Observatory ·{' '}
          <a href="https://svs.gsfc.nasa.gov/30876/" target="_blank" rel="noreferrer">
            Black Marble 2016
          </a>
          , NASA Goddard Space Flight Center
        </p>
      </footer>
    </div>
  )
}
