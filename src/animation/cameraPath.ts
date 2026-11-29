import { CAMERA, CAMERA_SHOTS, type CameraShot } from '../scene/constants'

/**
 * The cinematic camera path as pure functions: numbers in, camera pose out.
 * No React and no three.js objects.
 *
 * Shots are Earth-centred spherical coordinates, so interpolating them
 * swings the camera around the planet on an arc. The camera always looks at
 * Earth's centre; only its position is described here.
 */

/** User-owned orbit/zoom on top of the scripted pose (identity = 0, 0, 1). */
export type CameraOffset = { azimuth: number; elevation: number; zoom: number }

export const NO_OFFSET: CameraOffset = { azimuth: 0, elevation: 0, zoom: 1 }

/** Quintic smootherstep: zero velocity and acceleration at both ends. */
export function easeCinematic(t: number): number {
  const x = Math.min(Math.max(t, 0), 1)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi)

export function shotToPosition(shot: CameraShot): [number, number, number] {
  const { distance, azimuth, elevation } = shot
  return [
    distance * Math.cos(elevation) * Math.sin(azimuth),
    distance * Math.sin(elevation),
    distance * Math.cos(elevation) * Math.cos(azimuth),
  ]
}

/**
 * Monotone cubic (Fritsch–Carlson) interpolation through keyframes, with
 * flat tangents at both ends. It never overshoots a keyframe (distance
 * only ever shrinks as you scroll down), has no pause at interior
 * keyframes, and eases in and out at the top and bottom of the page.
 */
function monotoneCubic(xs: number[], ys: number[], x: number): number {
  const n = xs.length
  if (x <= xs[0]) return ys[0]
  if (x >= xs[n - 1]) return ys[n - 1]

  const h = xs.slice(1).map((xi, i) => xi - xs[i])
  const d = h.map((hi, i) => (ys[i + 1] - ys[i]) / hi)
  const m = ys.map((_, i) => {
    if (i === 0 || i === n - 1) return 0
    if (d[i - 1] * d[i] <= 0) return 0
    const w1 = 2 * h[i] + h[i - 1]
    const w2 = h[i] + 2 * h[i - 1]
    return (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
  })

  let k = 0
  while (x > xs[k + 1]) k++
  const t = (x - xs[k]) / h[k]
  const t2 = t * t
  const t3 = t2 * t
  return (
    (2 * t3 - 3 * t2 + 1) * ys[k] +
    (t3 - 2 * t2 + t) * h[k] * m[k] +
    (-2 * t3 + 3 * t2) * ys[k + 1] +
    (t3 - t2) * h[k] * m[k + 1]
  )
}

const KEYS = [0, CAMERA_SHOTS.heroAt, 1]
const SHOTS = [CAMERA_SHOTS.wide, CAMERA_SHOTS.hero, CAMERA_SHOTS.orbit]
// Distance is interpolated in log space so the approach feels even
// instead of rushing at the end.
const LOG_DISTANCES = SHOTS.map((s) => Math.log(s.distance))

/**
 * Scripted pose for a scroll progress (0 = top, 1 = bottom).
 * `reduced`: straight dolly along the hero direction, with no sideways or
 * vertical swing (reduced-motion preference).
 */
export function scrollShotAt(progress: number, reduced = false): CameraShot {
  const p = clamp(progress, 0, 1)
  const distance = Math.exp(monotoneCubic(KEYS, LOG_DISTANCES, p))
  if (reduced) {
    return { distance, azimuth: CAMERA_SHOTS.hero.azimuth, elevation: CAMERA_SHOTS.hero.elevation }
  }
  return {
    distance,
    azimuth: monotoneCubic(KEYS, SHOTS.map((s) => s.azimuth), p),
    elevation: monotoneCubic(KEYS, SHOTS.map((s) => s.elevation), p),
  }
}

/** Interpolate between two shots (distance in log space). */
export function blendShots(a: CameraShot, b: CameraShot, t: number): CameraShot {
  return {
    distance: Math.exp(lerp(Math.log(a.distance), Math.log(b.distance), t)),
    azimuth: lerp(a.azimuth, b.azimuth, t),
    elevation: lerp(a.elevation, b.elevation, t),
  }
}

/**
 * Apply the user's orbit/zoom offset on top of a scripted pose. Scroll and
 * user each own separate numbers, so neither ever overwrites the other.
 */
export function applyOffset(base: CameraShot, offset: CameraOffset): CameraShot {
  return {
    distance: clamp(base.distance * offset.zoom, CAMERA.minDistance, CAMERA.maxDistance),
    azimuth: base.azimuth + offset.azimuth,
    elevation: clamp(
      base.elevation + offset.elevation,
      -CAMERA_SHOTS.maxElevation,
      CAMERA_SHOTS.maxElevation,
    ),
  }
}

/** The offset that turns pose `to` into pose `from` (inverse of applyOffset). */
export function offsetBetween(from: CameraShot, to: CameraShot): CameraOffset {
  return {
    azimuth: from.azimuth - to.azimuth,
    elevation: from.elevation - to.elevation,
    zoom: from.distance / to.distance,
  }
}
