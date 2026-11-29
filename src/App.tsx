import { useEffect, useRef, useState } from 'react'
import { createScrollCamera } from './animation/scrollCamera'
import { Experience } from './scene/Experience'
import { EarthHome } from './sections/EarthHome'
import { Hero } from './sections/Hero'
import { NavBar } from './ui/NavBar'
import { Overlay } from './ui/Overlay'

export default function App() {
  const [sceneError, setSceneError] = useState<Error | null>(null)
  // The Earth canvas is paused while the hero covers the whole viewport, so
  // only one 3D scene renders at a time (and the Earth intro plays as the
  // hero scrolls away).
  const [heroCovers, setHeroCovers] = useState(true)
  const scrollTrackRef = useRef<HTMLDivElement>(null)

  // Scrolling through the track drives the Earth camera from the wide shot
  // (top of the track) to the close orbital view (bottom).
  useEffect(() => {
    if (!scrollTrackRef.current) return
    return createScrollCamera(scrollTrackRef.current)
  }, [])

  return (
    <>
      <NavBar />
      <main className="app">
        <Hero onCoverChange={setHeroCovers} />
        <Experience onSceneError={setSceneError} active={!heroCovers} />
        <Overlay sceneError={sceneError} />
        {/* Scroll distance for the Earth camera path, holding the
            educational content. The Earth scene and overlay stay fixed in
            the viewport underneath the hero. */}
        <div className="scroll-track" id="earth" ref={scrollTrackRef}>
          <EarthHome />
        </div>
      </main>
    </>
  )
}
