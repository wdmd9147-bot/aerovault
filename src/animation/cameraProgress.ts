/**
 * Shared camera-intro state, deliberately framework-free.
 *
 * `cameraProgress.value` (0 → 1) is the single number the camera rig reads
 * to know where it should be along the cinematic path. Today the intro
 * timer drives it; a future GSAP ScrollTrigger can tween the same plain
 * object (`gsap.to(cameraProgress, { value: 1, scrollTrigger: … })`)
 * without changes to the rig.
 *
 * The phase moves one way only, once per page load:
 *   waiting → intro → done
 *   waiting | intro → user   (the user touched the controls; final)
 * Once `done` or `user`, the camera belongs to the user for the rest of the
 * page load: nothing drives it again.
 */

export type CameraPhase = 'waiting' | 'intro' | 'done' | 'user'

export const cameraProgress = { value: 0 }

let phase: CameraPhase = 'waiting'
const listeners = new Set<() => void>()

export function getCameraPhase(): CameraPhase {
  return phase
}

/** True while the camera rig is allowed to move the camera. */
export function rigOwnsCamera(): boolean {
  return phase === 'waiting' || phase === 'intro'
}

export function setCameraPhase(next: CameraPhase) {
  // Terminal phases never change again.
  if (phase === next || phase === 'done' || phase === 'user') return
  phase = next
  listeners.forEach((listener) => listener())
}

export function subscribeCameraPhase(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
