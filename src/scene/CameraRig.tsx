import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { Spherical, type PerspectiveCamera } from 'three'
import {
  applyOffset,
  blendShots,
  easeCinematic,
  offsetBetween,
  scrollShotAt,
  shotToPosition,
  type CameraOffset,
} from '../animation/cameraPath'
import {
  cameraProgress,
  getCameraPhase,
  introActive,
  setCameraPhase,
} from '../animation/cameraProgress'
import { prefersReducedMotion } from '../animation/motion'
import { CAMERA, CAMERA_SHOTS } from './constants'

type ControlsLike = {
  minDistance: number
  maxDistance: number
  minPolarAngle: number
  maxPolarAngle: number
  addEventListener: (type: 'start', listener: () => void) => void
  removeEventListener: (type: 'start', listener: () => void) => void
}

const spherical = new Spherical()

/** The user's orbit/zoom, read from the stand-in camera OrbitControls drives. */
function readOffset(proxy: PerspectiveCamera): CameraOffset {
  spherical.setFromVector3(proxy.position)
  return { azimuth: spherical.theta, elevation: Math.PI / 2 - spherical.phi, zoom: spherical.radius }
}

function writeOffset(proxy: PerspectiveCamera, offset: CameraOffset) {
  spherical.set(offset.zoom, Math.PI / 2 - offset.elevation, offset.azimuth)
  proxy.position.setFromSpherical(spherical)
  proxy.lookAt(0, 0, 0)
}

/**
 * Drives the real camera every frame as: scripted pose ⊕ user offset.
 *
 * - Scripted pose: the intro reveal blending into the scroll pose, then
 *   the scroll pose alone (scroll progress smoothed here).
 * - User offset: OrbitControls drives an invisible stand-in camera; its
 *   orbit angles and distance are the user's offset. Scroll and user own
 *   separate numbers, so they can't fight, and an orbit offset is kept as
 *   the page scrolls.
 *
 * The intro plays once per page load. Touching the controls during it folds
 * the unfinished part of the reveal into the user's offset in the same
 * frame (no movement), and the intro never resumes.
 */
export function CameraRig({ proxy }: { proxy: PerspectiveCamera }) {
  const get = useThree((state) => state.get)
  const controls = useThree((state) => state.controls) as unknown as ControlsLike | null
  const elapsed = useRef(0)
  const smoothedScroll = useRef<number | null>(null)
  const introWeight = useRef(introActive() && !prefersReducedMotion ? 0 : 1)

  const scriptedShot = () => {
    const scroll = scrollShotAt(smoothedScroll.current ?? cameraProgress.scroll, prefersReducedMotion)
    if (introWeight.current >= 1) return { scroll, base: scroll }
    return {
      scroll,
      base: blendShots(CAMERA_SHOTS.reveal, scroll, easeCinematic(introWeight.current)),
    }
  }

  // Reduced motion: no intro at all.
  useLayoutEffect(() => {
    if (prefersReducedMotion) setCameraPhase('done')
  }, [])

  // First user interaction ends the intro for good, without moving the camera.
  useEffect(() => {
    if (!controls) return
    const takeOver = () => {
      if (introActive() && introWeight.current < 1) {
        const { scroll, base } = scriptedShot()
        const residual = offsetBetween(base, scroll)
        const current = readOffset(proxy)
        writeOffset(proxy, {
          azimuth: current.azimuth + residual.azimuth,
          elevation: current.elevation + residual.elevation,
          zoom: current.zoom * residual.zoom,
        })
        introWeight.current = 1
      }
      setCameraPhase('user')
    }
    controls.addEventListener('start', takeOver)
    return () => controls.removeEventListener('start', takeOver)
    // scriptedShot only reads refs and module state.
  }, [controls, proxy])

  useFrame((_, rawDelta) => {
    // Clamped so slow frames (texture upload) or background tabs can't jump.
    const delta = Math.min(rawDelta, 0.1)

    // Scroll smoothing. Starts from the current (possibly restored) scroll
    // position, so a reload mid-page doesn't sweep the camera.
    const target = cameraProgress.scroll
    if (smoothedScroll.current === null || prefersReducedMotion) {
      smoothedScroll.current = target
    } else {
      const k = 1 - Math.exp(-delta / CAMERA_SHOTS.scrollSmoothingSeconds)
      smoothedScroll.current += (target - smoothedScroll.current) * k
      // Arrive exactly (no endless sub-pixel creep towards the target).
      if (Math.abs(target - smoothedScroll.current) < 1e-5) smoothedScroll.current = target
    }

    // Intro reveal: blends into the live scroll pose, so scrolling during
    // it changes the destination smoothly rather than causing a jump.
    if (introActive() && introWeight.current < 1) {
      elapsed.current += delta
      const t = (elapsed.current - CAMERA_SHOTS.holdSeconds) / CAMERA_SHOTS.revealSeconds
      if (t > 0 && getCameraPhase() === 'waiting') setCameraPhase('intro')
      introWeight.current = Math.min(Math.max(t, 0), 1)
      if (introWeight.current >= 1) setCameraPhase('done')
    }

    const { base } = scriptedShot()

    // Keep the user's zoom/tilt limits relative to the current scripted pose,
    // so the final camera respects CAMERA.min/maxDistance and the pole limit.
    const liveControls = get().controls as unknown as ControlsLike | null
    if (liveControls) {
      liveControls.minDistance = CAMERA.minDistance / base.distance
      liveControls.maxDistance = CAMERA.maxDistance / base.distance
      const maxEl = CAMERA_SHOTS.maxElevation
      liveControls.minPolarAngle = Math.max(0, Math.PI / 2 - (maxEl - base.elevation))
      liveControls.maxPolarAngle = Math.min(Math.PI, Math.PI / 2 + (maxEl + base.elevation))
    }

    const camera = get().camera
    camera.position.set(...shotToPosition(applyOffset(base, readOffset(proxy))))
    camera.lookAt(0, 0, 0)
  })

  return null
}
