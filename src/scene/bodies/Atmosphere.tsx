import { useMemo } from 'react'
import { AdditiveBlending, BackSide, Color, FrontSide } from 'three'
import {
  ATMOSPHERE_HALO_RADIUS,
  ATMOSPHERE_RIM_RADIUS,
  EARTH_RADIUS,
  SUN_DIRECTION,
} from '../constants'
import {
  atmosphereHaloFragmentShader,
  atmosphereRimFragmentShader,
  atmosphereVertexShader,
} from '../shaders/atmosphereShader'

/** Rayleigh-scattering blue: the colour of the daylit limb seen from orbit. */
const ATMOSPHERE_COLOR = new Color(0.22, 0.48, 1.0)

/**
 * Draw after the cloud layer (renderOrder 0), so the glow tints clouds at
 * the limb instead of being covered by them. Three.js sorts transparent
 * objects by renderOrder before distance.
 */
const RENDER_AFTER_CLOUDS = 1

/**
 * Atmospheric glow: a thin limb rim over the planet plus a soft halo against
 * space. Static and spherically symmetric, so it needs no rotation (and has
 * no motion for reduced-motion settings to slow down).
 */
export function Atmosphere() {
  const rimUniforms = useMemo(
    () => ({
      uColor: { value: ATMOSPHERE_COLOR },
      uSunDirection: { value: SUN_DIRECTION.clone() },
      uIntensity: { value: 0.55 },
      uPower: { value: 5.0 },
      uNightFloor: { value: 0.03 },
    }),
    [],
  )

  const haloUniforms = useMemo(
    () => ({
      uColor: { value: ATMOSPHERE_COLOR },
      uSunDirection: { value: SUN_DIRECTION.clone() },
      uIntensity: { value: 0.5 },
      uPower: { value: 3.5 },
      uNightFloor: { value: 0.02 },
      // -dot(normal, view) on the halo's back faces where the line of sight
      // grazes Earth's surface (orthographic approximation).
      uLimbDot: {
        value: Math.sqrt(1 - (EARTH_RADIUS / ATMOSPHERE_HALO_RADIUS) ** 2),
      },
    }),
    [],
  )

  return (
    <>
      <mesh renderOrder={RENDER_AFTER_CLOUDS}>
        <sphereGeometry args={[ATMOSPHERE_RIM_RADIUS, 64, 64]} />
        <shaderMaterial
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereRimFragmentShader}
          uniforms={rimUniforms}
          side={FrontSide}
          blending={AdditiveBlending}
          transparent
          depthWrite={false}
        />
      </mesh>
      <mesh renderOrder={RENDER_AFTER_CLOUDS}>
        <sphereGeometry args={[ATMOSPHERE_HALO_RADIUS, 64, 64]} />
        <shaderMaterial
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereHaloFragmentShader}
          uniforms={haloUniforms}
          side={BackSide}
          blending={AdditiveBlending}
          transparent
          depthWrite={false}
        />
      </mesh>
    </>
  )
}
