import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import { ACESFilmicToneMapping, PerspectiveCamera } from 'three'
import { Atmosphere } from './bodies/Atmosphere'
import { Earth } from './bodies/Earth'
import { DeepSpace } from './bodies/DeepSpace'
import { scrollShotAt, shotToPosition } from '../animation/cameraPath'
import { prefersReducedMotion } from '../animation/motion'
import { CameraRig } from './CameraRig'
import { ResponsiveCamera } from './ResponsiveCamera'
import { SceneErrorBoundary } from './SceneErrorBoundary'
import { CAMERA, CAMERA_SHOTS, SUN_DIRECTION, SUN_DISTANCE } from './constants'

const SPACE_COLOR = '#000005'
/** The camera starts where the intro starts (or at the top of the scroll
 *  path with reduced motion); the rig takes over once Earth has loaded. */
const initialCameraPosition = shotToPosition(
  prefersReducedMotion ? scrollShotAt(0, true) : CAMERA_SHOTS.reveal,
)
const sunPosition = SUN_DIRECTION.clone().multiplyScalar(SUN_DISTANCE)

type ExperienceProps = {
  onSceneError: (error: Error) => void
  /** False pauses rendering (e.g. while the hero covers the viewport). */
  active?: boolean
}

export function Experience({ onSceneError, active = true }: ExperienceProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)

  // OrbitControls drives this invisible stand-in, never the real camera: its
  // orbit angles and distance are the user's offset (see CameraRig). Rest
  // pose = distance 1 on +z, i.e. no offset.
  const userCamera = useMemo(() => {
    const camera = new PerspectiveCamera()
    camera.position.set(0, 0, 1)
    return camera
  }, [])

  // Plain wheel / trackpad scrolling scrolls the page (and so the camera
  // path); only Ctrl/⌘ + wheel (incl. trackpad pinch) reaches OrbitControls
  // as zoom. Captured on an ancestor, so it runs before the controls'
  // listener; the default action (page scroll) is left alone.
  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    const filterWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) event.stopPropagation()
    }
    wrapper.addEventListener('wheel', filterWheel, { capture: true })
    return () => wrapper.removeEventListener('wheel', filterWheel, { capture: true })
  }, [])

  return (
    <div className="experience" ref={wrapperRef}>
      <Canvas
        className="experience-canvas"
        // Inactive: 'demand' still draws a frame whenever the scene changes
        // (e.g. once the Earth textures arrive), so they're uploaded to the
        // GPU in the background and the hand-over from the hero is instant.
        frameloop={active ? 'always' : 'demand'}
        dpr={[1, 2]}
        camera={{
          position: initialCameraPosition,
          fov: CAMERA.fov,
          near: CAMERA.near,
          far: CAMERA.far,
        }}
        gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
      >
        <color attach="background" args={[SPACE_COLOR]} />
        <ResponsiveCamera />

        {/*
          The Earth shader reads SUN_DIRECTION directly; this light illuminates
          any standard-material objects (e.g. spacecraft) added later.
        */}
        <directionalLight position={sunPosition} intensity={2.5} color="#fff8f0" />
        <ambientLight intensity={0.02} />

        {/* Layered stars, nebula backdrop and a distant Moon. */}
        <DeepSpace />
        <SceneErrorBoundary onError={onSceneError}>
          <Suspense fallback={null}>
            <Earth />
            <Atmosphere />
            <CameraRig proxy={userCamera} />
          </Suspense>
        </SceneErrorBoundary>

        {/* Zoom and tilt limits are set every frame by CameraRig, relative to
            the scripted pose. */}
        <OrbitControls
          makeDefault
          camera={userCamera}
          enablePan={false}
          enableDamping
          dampingFactor={0.06}
          rotateSpeed={0.5}
          zoomSpeed={0.6}
        />
      </Canvas>
    </div>
  )
}
