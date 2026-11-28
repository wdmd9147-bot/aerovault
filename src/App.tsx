import { useState } from 'react'
import { Experience } from './scene/Experience'
import { Overlay } from './ui/Overlay'

export default function App() {
  const [sceneError, setSceneError] = useState<Error | null>(null)

  return (
    <main className="app">
      <Experience onSceneError={setSceneError} />
      <Overlay sceneError={sceneError} />
    </main>
  )
}
