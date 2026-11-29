/**
 * Shared camera state, deliberately framework-free.
 *
 * `cameraProgress.scroll` (0 → 1) is the raw scroll position of the camera
 * track, written by ScrollTrigger (see scrollCamera.ts). The camera rig
 * smooths it and turns it into a pose; nothing else writes it.
 *
 * Intro phase moves one way only, once per page load:
 *   waiting → intro → done
 *   waiting | intro → user   (the user touched the controls; final)
 */

export type CameraPhase = 'waiting' | 'intro' | 'done' | 'user'

export const cameraProgress = { scroll: 0 }

export function setScrollProgress(value: number) {
  cameraProgress.scroll = Math.min(Math.max(value, 0), 1)
}

let phase: CameraPhase = 'waiting'
const listeners = new Set<() => void>()

export function getCameraPhase(): CameraPhase {
  return phase
}

/** True while the intro reveal is still running (or about to). */
export function introActive(): boolean {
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
