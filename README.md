# aerovault
Interactive aerospace engineering and space mission design platform

A foundation for cinematic, interactive 3D websites. It's built on Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS v4.

## Stack

| Concern | Library |
| --- | --- |
| 3D rendering | `three`, `@react-three/fiber` |
| 3D helpers (controls, environment, reflections, shadows) | `@react-three/drei` |
| Post-processing (bloom, tone mapping, grain, aberration) | `@react-three/postprocessing` + `postprocessing` |
| Timeline & scroll animation | `gsap` (ScrollTrigger, SplitText) + `@gsap/react` (`useGSAP`) |
| Visual animation editor | `@theatre/core`, `@theatre/studio` (dev only) |
| Smooth scrolling | `lenis` (driven by the GSAP ticker) |
| Icons | `lucide-react` |

> **Version note:** `@react-three/fiber@9` supports React `>=19 <19.4`. Keep React on 19.3.x until R3F widens that range.

## Scripts

```bash
npm run dev        # http://localhost:3000  (add ?studio for Theatre Studio)
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint (incl. React Compiler rules)
npm run typecheck  # route types + tsc
```

## Project structure

```
src/
├─ app/                       layout (fonts, providers), page, design tokens (globals.css)
├─ components/
│  ├─ canvas/                 everything WebGL
│  │  ├─ lazy.tsx             ← import scenes from here (client-only, code-split)
│  │  ├─ Scene.tsx            base <Canvas>: adaptive DPR, Suspense, preload
│  │  ├─ Effects.tsx          post-processing stack (bloom, ACES, vignette, grain, CA)
│  │  ├─ StudioLighting.tsx   Lightformer environment + shadowed key light + rim
│  │  ├─ CameraRig.tsx        spline camera driven by scroll, pointer parallax
│  │  ├─ ParticleField.tsx    GPU particles (starfield / debris disk)
│  │  ├─ ScreenAnchors.tsx    pin DOM elements (hotspots, labels) to 3D points
│  │  ├─ ScrollStoryTracker.tsx  section scroll → scene progress, auto-pause
│  │  ├─ objects/             Planet, Spacecraft, OrbitRings
│  │  ├─ scenes/              ExperienceScene (scroll story), ShowcaseScene (product)
│  │  └─ shaders/             GLSL: noise/fBm, particles, planet + atmosphere, plume
│  ├─ motion/                 RevealText (SplitText), Reveal, Magnetic, ScrollProgress
│  ├─ providers/              SmoothScroll (Lenis ⇄ GSAP), TheatreStudio
│  ├─ layout/                 SiteHeader
│  ├─ sections/               Hero, Chapter, ProductShowcase, Capabilities, ContactFooter
│  └─ ui/                     Button
├─ hooks/                     useTheatreObject, useScrollSequence, useInView, useMediaQuery
├─ lib/                       gsap (single registration point), theatre, scroll-state, random, cn
└─ theatre/state.json         exported Theatre project state (replace with your export)
```

## How the pieces fit

- **DOM → 3D without re-renders.** `SmoothScroll` runs Lenis on GSAP's ticker and writes progress and velocity into `lib/scroll-state.ts`. Scenes read that object inside `useFrame`, so scrolling never re-renders React.
- **Scroll storytelling.** `<Experience storySelector="#story" />` is a fixed, full-screen canvas.
  - `ScrollStoryTracker` maps scroll through `#story` to 0 → 1.
  - `CameraRig` flies through the `CAMERA_PATH` shots in `ExperienceScene.tsx`: one shot per chapter, interpolated with Catmull-Rom splines and damping.
  - The canvas stops rendering once `#story` is off-screen.
- **Theatre.js.** `useTheatreObject(sheet, key, props)` exposes live-tunable values, and `useScrollSequence(sheet)` scrubs a sheet's timeline with scroll. To author:
  1. Open `/?studio` in dev.
  2. Tweak values or add keyframes.
  3. Export the project and replace `src/theatre/state.json` with the export.

  Studio is only loaded in development.
- **Performance.**
  - `PerformanceMonitor` adapts DPR.
  - Off-screen canvases pause (`useInView` sets `frameloop="never"`).
  - Mobile gets fewer particles, lower geometry and fewer post passes.
  - Particles animate entirely on the GPU.
  - Geometry uses a seeded PRNG so it stays pure.
- **Accessibility.**
  - Lenis and all GSAP reveals are disabled under `prefers-reduced-motion`.
  - Hotspots are real `<button>`s in the DOM.

## Recipes

**New 3D section**: create `components/canvas/scenes/MyScene.tsx` (default export) built on `<Scene>`. Then add `export const MyScene = dynamic(() => import("./scenes/MyScene"), { ssr: false })` to `lazy.tsx` and use it from any page or section.

**Real models**: put `.glb` files in `public/models/` and load them with drei's `useGLTF("/models/x.glb")` inside the scene. `Scene` already wraps children in `Suspense` + `Preload`. `Spacecraft.tsx` shows the props API to keep when swapping procedural geometry for a model.

**Scroll-scrubbed DOM animation**:

```tsx
useGSAP(() => {
  gsap.to(".panel", { xPercent: -100, ease: "none", scrollTrigger: { trigger: ref.current, scrub: true, pin: true } });
}, { scope: ref });
```

Always import `gsap`, `ScrollTrigger` and `useGSAP` from `@/lib/gsap`.

**Text reveal**: `<RevealText as="h2" by="lines|words|chars" trigger="scroll|load">…</RevealText>`.
