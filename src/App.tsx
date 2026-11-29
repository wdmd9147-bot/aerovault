import { useEffect, useRef, useState } from 'react'
import { createScrollCamera } from './animation/scrollCamera'
import { Experience } from './scene/Experience'
import { Overlay } from './ui/Overlay'

export default function App() {
  const [sceneError, setSceneError] = useState<Error | null>(null)
  const scrollTrackRef = useRef<HTMLDivElement>(null)

  // Scrolling through the track drives the camera from the wide shot (top)
  // to the close orbital view (bottom).
  useEffect(() => {
    if (!scrollTrackRef.current) return
    return createScrollCamera(scrollTrackRef.current)
  }, [])

  return (
    <main className="app">
      <Experience onSceneError={setSceneError} />
      <Overlay sceneError={sceneError} />
      {/* Empty scroll distance for the camera path; the scene and overlay
          stay fixed in the viewport above it. */}
      <div className="scroll-track" ref={scrollTrackRef} aria-hidden="true" />
    </main>
  )
}
