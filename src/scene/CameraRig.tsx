import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { cameraPositionAt } from '../animation/cameraPath'
import {
  cameraProgress,
  getCameraPhase,
  rigOwnsCamera,
  setCameraPhase,
} from '../animation/cameraProgress'
import { CAMERA_SHOTS } from './constants'

type Updatable = { update: () => void }
type EventSource = {
  addEventListener: (type: 'start', listener: () => void) => void
  removeEventListener: (type: 'start', listener: () => void) => void
}

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Plays the cinematic intro once per page load, then hands the camera to
 * the user for good.
 *
 * OrbitControls stays the owner of the camera: the rig only sets the
 * position along the path and calls controls.update(), with the target
 * fixed at Earth's centre. The first user interaction (drag, wheel,
 * pinch) ends the intro immediately and permanently.
 *
 * Mounted inside the scene's Suspense boundary, so the intro starts only
 * once the Earth textures have loaded.
 */
export function CameraRig() {
  const get = useThree((state) => state.get)
  const controls = useThree((state) => state.controls) as unknown as
    | (Updatable & EventSource)
    | null
  const elapsed = useRef(0)

  // Reduced motion (or an intro that already ran): go straight to the hero shot.
  useLayoutEffect(() => {
    if (getCameraPhase() !== 'waiting') return
    if (prefersReducedMotion) {
      get().camera.position.set(...cameraPositionAt(1))
      cameraProgress.value = 1
      setCameraPhase('done')
    }
  }, [get])

  // Any user interaction hands over control, permanently.
  useEffect(() => {
    if (!controls) return
    const takeOver = () => setCameraPhase('user')
    controls.addEventListener('start', takeOver)
    return () => controls.removeEventListener('start', takeOver)
  }, [controls])

  useFrame((_, delta) => {
    if (!rigOwnsCamera() || !controls) return

    // Clamped so a slow frame or a background tab can't make the path jump.
    elapsed.current += Math.min(delta, 0.1)
    const t = (elapsed.current - CAMERA_SHOTS.holdSeconds) / CAMERA_SHOTS.durationSeconds
    if (t <= 0) return
    if (getCameraPhase() === 'waiting') setCameraPhase('intro')

    cameraProgress.value = Math.min(t, 1)
    get().camera.position.set(...cameraPositionAt(cameraProgress.value))
    controls.update()

    // The path ends with zero velocity exactly at the hero shot, so there is
    // nothing to snap: the rig simply stops writing.
    if (t >= 1) setCameraPhase('done')
  })

  return null
}
