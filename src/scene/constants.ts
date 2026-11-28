import { Vector3 } from 'three'

/** Scene units: 1 unit = 1 Earth radius. */
export const EARTH_RADIUS = 1

/** Earth's axial tilt (obliquity), in radians. */
export const EARTH_AXIAL_TILT = (23.44 * Math.PI) / 180

/**
 * Visual rotation speed in radians per second. Real Earth turns once per
 * ~86,164 s; this is sped up so the motion is noticeable but calm
 * (one full turn every ~3.5 minutes).
 */
export const EARTH_ROTATION_SPEED = 0.03

/** Direction *towards* the Sun in world space (normalised). */
export const SUN_DIRECTION = new Vector3(-1, 0.25, 0.6).normalize()

/** Distance at which the visible directional light is placed. */
export const SUN_DISTANCE = 50

export const CAMERA = {
  initialPosition: [0, 0.5, 3.8] as [number, number, number],
  /** Vertical field of view used on landscape screens. */
  fov: 40,
  near: 0.05,
  far: 1000,
  minDistance: 1.35,
  maxDistance: 8,
}
