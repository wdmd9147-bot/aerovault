import { useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color, NoColorSpace, type Mesh } from 'three'
import { CLOUD_DRIFT_SPEED, CLOUD_RADIUS, SUN_DIRECTION } from '../constants'
import { cloudFragmentShader, cloudVertexShader } from '../shaders/cloudShader'

const CLOUD_MAP = '/textures/earth/earth_clouds_2048.jpg'

/** Dev-only: log the cloud texture once, to confirm the layer is running. */
let loggedLoad = false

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
    if (import.meta.env.DEV && !loggedLoad) {
      loggedLoad = true
      const { width, height } = texture.image as { width: number; height: number }
      console.info(`[clouds] texture loaded ${width}×${height} (${CLOUD_MAP})`)
    }
  })

  const uniforms = useMemo(
    () => ({
      uCloudMap: { value: cloudMap },
      uSunDirection: { value: SUN_DIRECTION.clone() },
      uSunIntensity: { value: 1.5 },
      uAmbient: { value: 0.02 },
      uLightWrap: { value: 0.3 },
      // Clear sky in the NASA map sits at ~0–0.10 (about 44% of non-polar
      // pixels) and stays fully transparent. Most clouds are mid-density
      // (0.3–0.5), so full opacity is reached at 0.55 rather than only at
      // the brightest tops; otherwise they read as a faint grey veil.
      uCoverageLow: { value: 0.1 },
      uCoverageHigh: { value: 0.55 },
      uOpacity: { value: 0.95 },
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
