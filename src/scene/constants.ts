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

/**
 * Cloud shell radius. 1.006 ≈ 38 km above the surface at real scale: higher
 * than real clouds (≤ ~15 km), but enough to avoid depth artefacts and give a
 * hint of parallax without looking detached.
 */
export const CLOUD_RADIUS = EARTH_RADIUS * 1.006

/**
 * Extra rotation of the clouds relative to the surface (radians per second),
 * on top of Earth's spin, so weather visibly drifts over the continents.
 */
export const CLOUD_DRIFT_SPEED = EARTH_ROTATION_SPEED * 0.1

/**
 * Atmosphere shells (visual, not to scale: the real ~100 km atmosphere is
 * ≈ 0.016 Earth radii). The rim shell sits just above the clouds; the halo
 * shell extends past the limb so the glow is visible against space.
 */
export const ATMOSPHERE_RIM_RADIUS = EARTH_RADIUS * 1.015
export const ATMOSPHERE_HALO_RADIUS = EARTH_RADIUS * 1.06

/** Direction *towards* the Sun in world space (normalised). */
export const SUN_DIRECTION = new Vector3(-1, 0.25, 0.6).normalize()

/** Distance at which the visible directional light is placed. */
export const SUN_DISTANCE = 50

/** Earth-centred camera pose: angles in radians, azimuth measured from +z. */
export type CameraShot = { distance: number; azimuth: number; elevation: number }

const deg = (d: number) => (d * Math.PI) / 180

export const CAMERA_SHOTS = {
  /**
   * Intro reveal start: a higher, swung-round view that settles into the
   * wide shot. Kept within CAMERA.maxDistance so a user who grabs the
   * controls mid-reveal stays inside the zoom limits.
   */
  reveal: { distance: 8, azimuth: deg(-55), elevation: deg(26) } as CameraShot,
  /** Scroll 0 (top of page): Earth small against deep space. */
  wide: { distance: 7, azimuth: deg(-25), elevation: deg(14) } as CameraShot,
  /** Mid-scroll: exactly the original framing, camera at (0, 0.5, 3.8). */
  hero: {
    distance: Math.hypot(0.5, 3.8),
    azimuth: 0,
    elevation: Math.atan2(0.5, 3.8),
  } as CameraShot,
  /**
   * Scroll 1 (bottom): close orbital view, swung towards the terminator so
   * the limb glow, day/night line and city lights share the frame.
   */
  orbit: { distance: 2.2, azimuth: deg(30), elevation: deg(18) } as CameraShot,
  /** Scroll progress at which the camera passes through the hero shot. */
  heroAt: 0.45,
  /** Pause after the first rendered frame so texture upload can't stutter. */
  holdSeconds: 0.5,
  /** Length of the intro reveal into the wide shot. */
  revealSeconds: 3.5,
  /** Time constant of scroll smoothing (≈ how far the camera lags the page). */
  scrollSmoothingSeconds: 0.35,
  /** Elevation is kept within ±this, so the camera never flips at a pole. */
  maxElevation: deg(80),
}

export const CAMERA = {
  /** Vertical field of view used on landscape screens. */
  fov: 40,
  near: 0.05,
  far: 1000,
  minDistance: 1.35,
  maxDistance: 8,
}
