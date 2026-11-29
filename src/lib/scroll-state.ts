/**
 * Frame-rate scroll state shared between the DOM (Lenis / ScrollTrigger) and
 * the WebGL scene. It is a plain mutable object on purpose: read it inside
 * `useFrame` to drive 3D motion without triggering React re-renders.
 */
export const scrollState = {
  /** Whole-page scroll progress, 0 → 1. */
  progress: 0,
  /** Scroll velocity in px/s (signed). */
  velocity: 0,
  /** Progress through the tracked story section, 0 → 1 (see ScrollStoryTracker). */
  story: 0,
};
