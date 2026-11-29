import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { setScrollProgress } from './cameraProgress'

/**
 * The only module that touches GSAP. One ScrollTrigger maps the scroll
 * track (top of page → bottom) to the shared camera progress (0 → 1).
 *
 * It reports the raw position only. Smoothing happens in the camera rig,
 * which lets it start from the restored scroll position on reload (no
 * jump) and skip smoothing entirely for reduced motion.
 */

gsap.registerPlugin(ScrollTrigger)
// Mobile browsers resize the viewport as the address bar hides/shows; don't
// recompute (and jolt) the camera track for that.
ScrollTrigger.config({ ignoreMobileResize: true })

export function createScrollCamera(track: HTMLElement): () => void {
  const trigger = ScrollTrigger.create({
    trigger: track,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => setScrollProgress(self.progress),
    onRefresh: (self) => setScrollProgress(self.progress),
  })
  setScrollProgress(trigger.progress)
  return () => trigger.kill()
}
