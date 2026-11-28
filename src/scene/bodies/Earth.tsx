import { useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import { SRGBColorSpace, type Mesh } from 'three'
import { SceneErrorBoundary } from '../SceneErrorBoundary'
import { Clouds } from './Clouds'
import {
  EARTH_AXIAL_TILT,
  EARTH_RADIUS,
  EARTH_ROTATION_SPEED,
  SUN_DIRECTION,
} from '../constants'
import { earthFragmentShader, earthVertexShader } from '../shaders/earthShader'

const DAY_MAP = '/textures/earth/earth_day_4096.jpg'
const NIGHT_MAP = '/textures/earth/earth_night_4096.jpg'

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Earth() {
  const meshRef = useRef<Mesh>(null)
  const gl = useThree((state) => state.gl)
  const [dayMap, nightMap] = useTexture([DAY_MAP, NIGHT_MAP])

  useLayoutEffect(() => {
    const anisotropy = gl.capabilities.getMaxAnisotropy()
    for (const texture of [dayMap, nightMap]) {
      texture.colorSpace = SRGBColorSpace
      texture.anisotropy = anisotropy
      texture.needsUpdate = true
    }
  }, [dayMap, nightMap, gl])

  const uniforms = useMemo(
    () => ({
      uDayMap: { value: dayMap },
      uNightMap: { value: nightMap },
      uSunDirection: { value: SUN_DIRECTION.clone() },
      uSunIntensity: { value: 1.25 },
      uNightIntensity: { value: 1.8 },
      uAmbient: { value: 0.015 },
    }),
    [dayMap, nightMap],
  )

  useFrame((_, delta) => {
    if (!meshRef.current) return
    const speed = prefersReducedMotion ? EARTH_ROTATION_SPEED * 0.2 : EARTH_ROTATION_SPEED
    // Clamp delta so returning to a background tab doesn't cause a jump.
    meshRef.current.rotation.y += Math.min(delta, 0.1) * speed
  })

  return (
    // Outer group applies the axial tilt; the mesh spins around its own axis.
    <group rotation={[0, 0, EARTH_AXIAL_TILT]}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[EARTH_RADIUS, 128, 128]} />
        <shaderMaterial
          vertexShader={earthVertexShader}
          fragmentShader={earthFragmentShader}
          uniforms={uniforms}
        />
        {/* Child of the Earth mesh: inherits tilt + spin. Loads independently,
            and if it fails the Earth still renders without clouds. */}
        <SceneErrorBoundary onError={() => {}}>
          <Suspense fallback={null}>
            <Clouds />
          </Suspense>
        </SceneErrorBoundary>
      </mesh>
    </group>
  )
}
