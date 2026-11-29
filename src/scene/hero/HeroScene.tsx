import { Environment, Lightformer, Stars } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { ACESFilmicToneMapping, Vector3, type Group } from 'three'
import { easeCinematic } from '../../animation/cameraPath'
import { prefersReducedMotion } from '../../animation/motion'
import { HeroPlanet } from './HeroPlanet'
import { Spaceplane } from './Spaceplane'

/** Sun behind and to the right of the craft: rim-lit hull, crescent planet. */
const SUN = new Vector3(0.9, 0.35, -0.55).normalize()

const INTRO_SECONDS = 4

/**
 * Cinematic camera: a slow fly-in, then a gentle drift around the craft.
 * Framing adapts to the aspect ratio: on landscape the craft sits right of
 * centre (headline on the left); on portrait it sits in the upper half
 * (text below), further away so the wings fit.
 */
function CinematicRig() {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const pointer = useRef({ x: 0, y: 0 })
  const smoothPointer = useRef({ x: 0, y: 0 })
  const lookTarget = useRef(new Vector3())

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const aspect = size.width / size.height
    const portrait = aspect < 1

    // Pointer parallax (desktop only; touch devices report no hover).
    if (!prefersReducedMotion && !portrait) {
      pointer.current.x = state.pointer.x
      pointer.current.y = state.pointer.y
    }
    const k = 1 - Math.exp(-Math.min(delta, 0.1) / 0.6)
    smoothPointer.current.x += (pointer.current.x - smoothPointer.current.x) * k
    smoothPointer.current.y += (pointer.current.y - smoothPointer.current.y) * k

    const intro = prefersReducedMotion ? 1 : easeCinematic(t / INTRO_SECONDS)
    const drift = prefersReducedMotion ? 0 : 1

    const baseDistance = portrait ? 30 : 17
    const distance = baseDistance + (1 - intro) * 9
    const azimuth = 0.62 - (1 - intro) * 0.5 + drift * 0.09 * Math.sin(t * 0.07) + smoothPointer.current.x * 0.08
    const elevation = 0.2 + (1 - intro) * 0.12 + drift * 0.05 * Math.sin(t * 0.05 + 1) + smoothPointer.current.y * 0.05

    camera.position.set(
      distance * Math.cos(elevation) * Math.sin(azimuth),
      distance * Math.sin(elevation),
      distance * Math.cos(elevation) * Math.cos(azimuth),
    )
    // Offset the look target so the craft is framed beside / above the text.
    lookTarget.current.set(portrait ? 0.4 : -3.6, portrait ? -5.5 : -0.6, portrait ? 0 : 1.6)
    camera.lookAt(lookTarget.current)
  })
  return null
}

/** Subtle attitude motion: slow roll, yaw and bob, like holding station. */
function Craft() {
  const ref = useRef<Group>(null)
  useFrame((state) => {
    if (!ref.current || prefersReducedMotion) return
    const t = state.clock.elapsedTime
    ref.current.rotation.x = 0.06 * Math.sin(t * 0.35)
    ref.current.rotation.y = -0.35 + 0.05 * Math.sin(t * 0.21)
    ref.current.rotation.z = 0.04 * Math.sin(t * 0.27 + 0.6)
    ref.current.position.y = 0.12 * Math.sin(t * 0.4)
  })
  return (
    <group ref={ref} rotation={[0, -0.35, 0]}>
      <Spaceplane animate={!prefersReducedMotion} />
    </group>
  )
}

export function HeroScene({ active }: { active: boolean }) {
  return (
    <Canvas
      className="hero__canvas"
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ fov: 32, near: 0.1, far: 600, position: [6, 3, 16] }}
      gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
    >
      <color attach="background" args={['#000005']} />
      <CinematicRig />

      {/* Studio-style reflections from in-scene light panels: no HDR file. */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#fff4e6" position={[6, 4, -4]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={5} color="#9cc4ff" position={[-6, 2, -6]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffffff" position={[0, 8, 2]} rotation-x={Math.PI / 2} scale={[12, 1, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#3a5a9a" position={[0, -6, 4]} rotation-x={-Math.PI / 2} scale={[14, 6, 1]} />
      </Environment>

      {/* Key light from the Sun, cool rim from behind, faint fill. */}
      <directionalLight position={SUN.clone().multiplyScalar(30).toArray()} intensity={3.2} color="#fff2e0" />
      <directionalLight position={[-8, 3, -10]} intensity={1.6} color="#7fb2ff" />
      <ambientLight intensity={0.05} />

      <Stars radius={260} depth={80} count={5000} factor={4} saturation={0} fade speed={prefersReducedMotion ? 0 : 0.3} />
      {/* Placed ~110 units along the camera's view direction, sunk so its
          sunlit limb crosses the lower part of the frame behind the craft. */}
      <HeroPlanet radius={70} position={[-50, -92, -95]} sunDirection={SUN} />
      <Craft />
    </Canvas>
  )
}
