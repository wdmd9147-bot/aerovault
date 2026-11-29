import { OrbitControls, Stars } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, type MutableRefObject } from 'react'
import { ACESFilmicToneMapping, Vector3 } from 'three'
import { prefersReducedMotion } from '../../animation/motion'
import type { PartId } from '../../spacecraft/parts'
import { Spaceplane, type SpaceplaneInspect } from './Spaceplane'
import { StudioLighting } from './StudioLighting'

/** Commands the page's accessible view buttons send into the 3D viewer. */
export type ViewerControls = {
  rotate: (direction: 1 | -1) => void
  zoom: (direction: 1 | -1) => void
  reset: () => void
}

type OrbitLike = {
  target: Vector3
  getDistance: () => number
  dollyIn: (scale: number) => void
  dollyOut: (scale: number) => void
  reset: () => void
  saveState: () => void
  update: () => void
  autoRotate: boolean
  addEventListener: (type: 'start', listener: () => void) => void
  removeEventListener: (type: 'start', listener: () => void) => void
}

const UP = new Vector3(0, 1, 0)
const offset = new Vector3()

const VIEW = {
  fov: 35,
  /** Starting camera position: a three-quarter front view from above. */
  position: [12.6, 5.4, 12.6] as [number, number, number],
  portraitScale: 1.35,
  minDistance: 6,
  maxDistance: 32,
  /** The exploded view needs more room: the camera eases out by this much
   *  (more on narrow viewers, where the parts spread across the width). */
  explodedZoomOut: 1.35,
  explodedZoomOutNarrow: 1.7,
}

/**
 * Bridges the DOM buttons to OrbitControls. Rotation and zoom from the
 * buttons ease over ~0.35 s (or apply instantly with reduced motion), so
 * they feel like the drag/scroll gestures they stand in for.
 */
function ControlsBridge({
  apiRef,
  interacting,
  exploded,
}: {
  apiRef: MutableRefObject<ViewerControls | null>
  interacting: MutableRefObject<boolean>
  exploded: boolean
}) {
  const controls = useThree((state) => state.controls) as unknown as OrbitLike | null
  const get = useThree((state) => state.get)
  const aspect = useThree((state) => state.size.width / state.size.height)
  const pending = useRef({ rotate: 0, zoom: 0 })

  useEffect(() => {
    if (!controls) return
    const stopAutoRotate = () => {
      interacting.current = true
    }
    controls.addEventListener('start', stopAutoRotate)
    apiRef.current = {
      rotate: (direction) => {
        interacting.current = true
        pending.current.rotate += direction * (Math.PI / 6)
      },
      zoom: (direction) => {
        interacting.current = true
        // Positive = zoom in (closer): log-distance steps of ~20%.
        pending.current.zoom += direction * Math.log(1.25)
      },
      reset: () => {
        pending.current = { rotate: 0, zoom: 0 }
        interacting.current = false
        controls.reset()
      },
    }
    return () => {
      controls.removeEventListener('start', stopAutoRotate)
      apiRef.current = null
    }
  }, [controls, apiRef, interacting])

  // Frame the exploded parts: ease out on explode, back in on reassemble.
  const firstRun = useRef(true)
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false
      return
    }
    const factor = aspect < 1.2 ? VIEW.explodedZoomOutNarrow : VIEW.explodedZoomOut
    pending.current.zoom += (exploded ? -1 : 1) * Math.log(factor)
    // Aspect is read at toggle time only; resizing mid-explode is harmless.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exploded])

  useFrame((_, delta) => {
    const live = get().controls as unknown as OrbitLike | null
    if (!live) return
    const p = pending.current
    const k = prefersReducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) / 0.12)
    if (Math.abs(p.rotate) > 1e-4) {
      // Orbit the camera about the target's vertical axis, then let the
      // controls re-read it. (setAzimuthalAngle is damped per frame, so
      // calling it every frame would only apply a fraction of the turn.)
      const step = p.rotate * k
      const camera = get().camera
      offset.copy(camera.position).sub(live.target).applyAxisAngle(UP, step)
      camera.position.copy(live.target).add(offset)
      live.update()
      p.rotate -= step
    }
    if (Math.abs(p.zoom) > 1e-4) {
      const step = p.zoom * k
      // three-stdlib's dolly methods take a factor below 1 (like the wheel's
      // 0.95^speed): dollyIn(f) moves closer, dollyOut(f) moves away.
      const scale = Math.exp(-Math.abs(step))
      if (step > 0) live.dollyIn(scale)
      else live.dollyOut(scale)
      live.update()
      p.zoom -= step
    }
    // Slow turntable spin until the visitor takes control.
    live.autoRotate = !prefersReducedMotion && !interacting.current
  })
  return null
}

/** Tall viewers: start further back so the wingspan fits the width. */
function ResponsiveStart() {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const controls = useThree((state) => state.controls) as unknown as OrbitLike | null
  const done = useRef(false)
  useEffect(() => {
    if (done.current || !controls) return
    done.current = true
    // Only genuinely tall viewers (the phone layout's viewer is ~square).
    if (size.width / size.height < 0.7) {
      camera.position.multiplyScalar(VIEW.portraitScale)
      controls.update()
    }
    // "Reset view" returns here (not to the pre-adjustment position).
    controls.saveState()
  }, [camera, size, controls])
  return null
}

/** Thin concentric rings under the craft: an engineering turntable. */
function Turntable() {
  return (
    <group position={[0, -2.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      {[3.2, 4.6, 6.2].map((r, i) => (
        <mesh key={r}>
          <ringGeometry args={[r, r + (i === 1 ? 0.03 : 0.015), 128]} />
          <meshBasicMaterial color="#7fb2ff" transparent opacity={i === 1 ? 0.35 : 0.18} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

type InspectionSceneProps = {
  selected: PartId | null
  hovered: PartId | null
  exploded: boolean
  onSelect: (part: PartId) => void
  onHover: (part: PartId | null) => void
  apiRef: MutableRefObject<ViewerControls | null>
  placeLabel: SpaceplaneInspect['placeLabel']
}

export function InspectionScene({ selected, hovered, exploded, onSelect, onHover, apiRef, placeLabel }: InspectionSceneProps) {
  const interacting = useRef(false)
  const inspect: SpaceplaneInspect = { selected, hovered, exploded, onSelect, onHover, placeLabel }

  return (
    <Canvas
      className="inspect__canvas"
      dpr={[1, 1.75]}
      camera={{ fov: VIEW.fov, near: 0.1, far: 500, position: VIEW.position }}
      gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      onPointerMissed={() => onHover(null)}
    >
      <color attach="background" args={['#03050b']} />
      <fog attach="fog" args={['#03050b', 24, 60]} />
      <StudioLighting />
      <directionalLight position={[12, 10, 6]} intensity={2.6} color="#fff2e0" />
      <directionalLight position={[-10, 3, -8]} intensity={1.4} color="#7fb2ff" />
      <ambientLight intensity={0.06} />
      <Stars radius={200} depth={60} count={2500} factor={3} saturation={0} fade speed={0} />
      <Turntable />

      {/* Rotated so the nose points towards the viewer's left at the start. */}
      <group rotation={[0, 0.5, 0]}>
        <Spaceplane animate={!prefersReducedMotion} inspect={inspect} />
      </group>

      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.6}
        zoomSpeed={0.7}
        minDistance={VIEW.minDistance}
        maxDistance={VIEW.maxDistance}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI * 0.62}
        autoRotateSpeed={0.5}
      />
      <ControlsBridge apiRef={apiRef} interacting={interacting} exploded={exploded} />
      <ResponsiveStart />
    </Canvas>
  )
}
