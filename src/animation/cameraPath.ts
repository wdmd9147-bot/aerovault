import { CAMERA_SHOTS, type CameraShot } from '../scene/constants'

/**
 * The cinematic camera path as pure functions: progress (0 → 1) in, camera
 * position out. No React and no three.js objects, so the same path can be
 * driven by the intro timer now and by scroll position later.
 *
 * Shots are in Earth-centred spherical coordinates, so interpolating them
 * swings the camera around the planet on an arc instead of flying straight
 * through space.
 */

/** Quintic smootherstep: zero velocity and acceleration at both ends, so
 *  the move starts and settles without any visible jolt. */
export function easeCinematic(t: number): number {
  const x = Math.min(Math.max(t, 0), 1)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function shotToPosition(shot: CameraShot): [number, number, number] {
  const { distance, azimuth, elevation } = shot
  return [
    distance * Math.cos(elevation) * Math.sin(azimuth),
    distance * Math.sin(elevation),
    distance * Math.cos(elevation) * Math.cos(azimuth),
  ]
}

/** Camera position at a given (linear) progress along the intro path. */
export function cameraPositionAt(progress: number): [number, number, number] {
  const t = easeCinematic(progress)
  const { wide, hero } = CAMERA_SHOTS
  return shotToPosition({
    distance: lerp(wide.distance, hero.distance, t),
    azimuth: lerp(wide.azimuth, hero.azimuth, t),
    elevation: lerp(wide.elevation, hero.elevation, t),
  })
}
