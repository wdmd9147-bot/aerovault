import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { PerspectiveCamera } from 'three'
import { CAMERA } from './constants'

/**
 * Keeps the Earth fully in view on portrait screens.
 *
 * On landscape screens the vertical FOV is fixed. On portrait screens we
 * instead hold the *horizontal* FOV constant (widening the vertical FOV),
 * so the planet doesn't overflow the sides of a phone. Adjusting FOV
 * rather than camera distance means it never fights the user's zoom.
 */
export function ResponsiveCamera() {
  const get = useThree((state) => state.get)
  const width = useThree((state) => state.size.width)
  const height = useThree((state) => state.size.height)

  useEffect(() => {
    const { camera } = get()
    if (!(camera instanceof PerspectiveCamera)) return
    const aspect = width / height
    if (aspect >= 1) {
      camera.fov = CAMERA.fov
    } else {
      // At aspect 1, horizontal FOV equals vertical FOV; keep that width.
      const halfFov = (CAMERA.fov * Math.PI) / 360
      camera.fov = (2 * Math.atan(Math.tan(halfFov) / aspect) * 180) / Math.PI
    }
    camera.updateProjectionMatrix()
  }, [get, width, height])

  return null
}
