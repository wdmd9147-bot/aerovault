import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import { ACESFilmicToneMapping } from 'three'
import { Atmosphere } from './bodies/Atmosphere'
import { Earth } from './bodies/Earth'
import { Starfield } from './bodies/Starfield'
import { cameraPositionAt } from '../animation/cameraPath'
import { CameraRig } from './CameraRig'
import { ResponsiveCamera } from './ResponsiveCamera'
import { SceneErrorBoundary } from './SceneErrorBoundary'
import { CAMERA, SUN_DIRECTION, SUN_DISTANCE } from './constants'

const SPACE_COLOR = '#000005'
/** The camera starts on the intro's opening (wide) shot. */
const initialCameraPosition = cameraPositionAt(0)
const sunPosition = SUN_DIRECTION.clone().multiplyScalar(SUN_DISTANCE)

type ExperienceProps = { onSceneError: (error: Error) => void }

export function Experience({ onSceneError }: ExperienceProps) {
  return (
    <Canvas
      className="experience-canvas"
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

      <Starfield />
      <SceneErrorBoundary onError={onSceneError}>
        <Suspense fallback={null}>
          <Earth />
          <Atmosphere />
          <CameraRig />
        </Suspense>
      </SceneErrorBoundary>

      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.5}
        zoomSpeed={0.6}
        minDistance={CAMERA.minDistance}
        maxDistance={CAMERA.maxDistance}
      />
    </Canvas>
  )
}
