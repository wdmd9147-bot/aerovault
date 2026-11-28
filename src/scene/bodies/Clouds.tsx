import { useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color, NoColorSpace, type Mesh } from 'three'
import { CLOUD_DRIFT_SPEED, CLOUD_RADIUS, SUN_DIRECTION } from '../constants'
import { cloudFragmentShader, cloudVertexShader } from '../shaders/cloudShader'

const CLOUD_MAP = '/textures/earth/earth_clouds_2048.jpg'

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Transparent cloud shell. Rendered as a child of the Earth mesh, so it
 * inherits the axial tilt and Earth's spin exactly; it adds only a slow
 * drift of its own.
 */
export function Clouds() {
  const meshRef = useRef<Mesh>(null)
  const gl = useThree((state) => state.gl)
  const cloudMap = useTexture(CLOUD_MAP, (texture) => {
    // Used as cloud density data, not as a colour image.
    texture.colorSpace = NoColorSpace
    texture.anisotropy = gl.capabilities.getMaxAnisotropy()
    texture.needsUpdate = true
  })

  const uniforms = useMemo(
    () => ({
      uCloudMap: { value: cloudMap },
      uSunDirection: { value: SUN_DIRECTION.clone() },
      uSunIntensity: { value: 1.1 },
      uAmbient: { value: 0.02 },
      // Clear sky in the NASA map sits at ~0–0.12 (about 44% of non-polar
      // pixels); thin cloud starts just above it, thick cloud tops near 0.75.
      uCoverageLow: { value: 0.12 },
      uCoverageHigh: { value: 0.72 },
      uOpacity: { value: 0.88 },
      // Faint, cool grey at night at half opacity: visible, but city lights
      // still shine through (and are dimmed only where cloud is thick).
      uNightColor: { value: new Color(0.05, 0.056, 0.072) },
      uNightOpacity: { value: 0.5 },
    }),
    [cloudMap],
  )

  useFrame((_, delta) => {
    if (!meshRef.current) return
    const speed = prefersReducedMotion ? CLOUD_DRIFT_SPEED * 0.2 : CLOUD_DRIFT_SPEED
    meshRef.current.rotation.y += Math.min(delta, 0.1) * speed
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[CLOUD_RADIUS, 128, 128]} />
      <shaderMaterial
        vertexShader={cloudVertexShader}
        fragmentShader={cloudFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}
