# Space Mission Design Lab (aerovault)

Interactive aerospace engineering and space mission design platform.

**Milestone 1:** a full-screen, realistic 3D Earth: NASA day and night
imagery, directional sunlight, a slowly rotating tilted planet, mouse/touch
orbit and zoom, and a responsive layout.

**Milestone 2 (in progress: visual realism):** a transparent cloud layer
from NASA's Blue Marble cloud map. It is lit by the same Sun as the surface,
faintly visible at night, and drifts slowly over the rotating planet.

**Milestone 3:** a subtle blue atmospheric glow: a thin edge glow over the
planet plus a soft halo against space. It is strongest at the edge, brighter
on the sunlit side and almost absent on the night side. It's procedural
(shader only), so it adds no imagery and needs no extra credit.

**Milestone 4:** a cinematic camera intro, followed by user-controlled orbit
and zoom.

**Milestone 5:** a scroll-controlled camera.
- **The page:** it opens with a short reveal that settles on a wide shot of
  Earth (7 Earth radii). Scrolling down moves the camera along a smooth arc
  through the original resting view to a close orbital view (2.2 radii), and
  scrolling up reverses it. The camera always points at Earth's centre.
- **Controls:**

  | Input | Desktop | Mobile |
  |---|---|---|
  | Scroll the page | Mouse wheel or trackpad scroll | Vertical swipe |
  | Orbit | Drag | Horizontal swipe |
  | Zoom | Pinch, or Ctrl/⌘ + wheel | Two-finger pinch |

- **No fighting:** your orbit and zoom are an offset on top of the scroll
  path, so they're kept while you scroll.
- **The intro:** it blends into the live scroll pose. Scrolling during it, or
  reloading halfway down the page, never makes the camera jump. Touching the
  controls during the intro ends it at once and hands the camera to you.
- **Reduced motion:** no intro. The camera follows the scroll directly, with
  no smoothing and no sideways or vertical swing.
- **GSAP:** ScrollTrigger (`gsap` 3.15, standard no-charge licence) is used
  only in `src/animation/scrollCamera.ts`.

**Milestone 6:** the first educational section, "Earth — Our Home"
(`src/sections/EarthHome.tsx`). It scrolls over the 3D Earth and shows Earth's
position from the Sun, its diameter and water coverage, and why the
atmosphere matters. Blocks fade in as they reach the viewport
(`src/ui/useReveal.ts`, IntersectionObserver, no new dependencies) and are
simply visible with reduced motion. The frosted panels keep text at ≥ 4.5:1
contrast even over white cloud. The content ignores pointer input, so all 3D
controls still work over it.

**Homepage redesign:** the page now opens on a cinematic hero:
- **SMDL-01:** an original concept spaceplane built entirely from Three.js
  geometry (`src/scene/hero/Spaceplane.tsx`): lifting-body fuselage, cranked
  delta wing, canted wingtip fins, canards, dorsal fin, glass canopy,
  three-engine cluster with glowing exhaust, panel lines and navigation
  lights. Metallic materials reflect studio light panels rendered in the
  scene, with no HDR download.
- **Background:** a procedural planet with a thin sunlit edge and the same
  atmosphere glow as the Earth section, plus stars.
- **Motion:** a slow camera fly-in and drift, subtle roll and yaw of the
  craft, and mouse parallax on desktop. Reduced motion shows a still frame.
- **Page:** fixed navigation, a bold headline and two calls to action.
- **Rendering:** the hero canvas renders only while it's on screen, and the
  Earth canvas is paused while the hero covers it. Only one 3D scene renders
  at a time, and the Earth intro plays as the hero scrolls away.

**Milestone 7: spacecraft inspection** (`#/spacecraft`, from "Explore
spacecraft" on the homepage or "Spacecraft" in the navigation).
- **Viewer:** rotate (drag, or the rotate buttons), zoom (scroll/pinch, or the
  zoom buttons), and reset.
- **Components:** select one of the five (fuselage, wings, cockpit, engines,
  tail stabilisers) by tapping the model or using the list (arrow keys work).
  The selected part glows, and a panel explains its purpose and contribution
  with a real-world fact. The specs are clearly labelled **simulated**: SMDL-01
  is fictional.
- **Exploded view:** separates the components with connector lines and labels,
  and the camera eases out to frame them.
- **Deep links:** each component has a URL (`#/spacecraft/engines`).
- **Rendering:** only one page's 3D scenes are mounted at a time.
- **Code:** the spacecraft model is shared by the hero and the viewer
  (`src/scene/spacecraft/`). Selection and routing logic lives in
  `src/spacecraft/inspectionState.ts`, with unit tests in `tests/`
  (`npm test`, Node's built-in test runner, no extra dependencies).

**Deep-space environment** (Earth experience background, `src/scene/bodies/DeepSpace.tsx`):
- **Stars:** three layers at different distances (far, mid, near), so they
  shift at different rates as the camera moves (parallax). The far layer
  clusters along a faint galactic band. Stars vary in size, brightness and
  colour temperature. Small screens get about 40% of the stars.
- **Nebula:** dim blue, violet and cyan formations with a galactic glow,
  computed **once** on the GPU into a texture, so each frame draws one
  textured sphere.
- **Moon:** a small, distant Moon (NASA LRO colour map) lit by the same Sun
  as Earth. It's in the opening wide shot and slides out of frame as the
  camera moves in.
- **Motion:** only a subtle twinkle on the mid layer, switched off with
  reduced motion. Earth, clouds, atmosphere, camera path and scrolling are
  unchanged.

## Getting started

Requires Node 20.19+ (developed on Node 22).

```bash
npm install
npm run dev        # http://localhost:5173
```

The NASA textures are committed in `public/textures/earth/`. To re-create
them from NASA's servers, run `npm run textures -- --force`. It downloads the
three source JPEGs (about 12 MB), checks their format and size, writes
4096×2048 copies of the day and night maps, and keeps the 2048×1024 cloud map
unmodified. Behind an HTTPS proxy, Node 22 needs `NODE_USE_ENV_PROXY=1`.

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server with hot reload |
| `npm run build` | Typecheck + production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | Lint with oxlint |
| `npm test` | Unit tests for inspection state + routing (`node --test`) |
| `npm run textures` | Fetch NASA textures into `public/textures/earth/` if missing (`-- --force` to refresh) |

## Stack

Vite · React 19 · TypeScript · Three.js · React Three Fiber · Drei

## Project structure

```
public/textures/earth/     NASA textures + CREDITS.md
scripts/fetch-textures.mjs Downloads and resizes the textures
src/
  main.tsx, App.tsx        Entry point and page layout
  animation/
    cameraPath.ts          Shots, scroll path (monotone cubic), user-offset maths
    cameraProgress.ts      Shared scroll progress + intro phase (waiting/intro/done/user)
    scrollCamera.ts        ScrollTrigger: scroll track → progress (only GSAP import)
    motion.ts              prefers-reduced-motion flag
  scene/
    Experience.tsx         Canvas, camera, lights, controls
    CameraRig.tsx          Each frame: (intro ⊕ smoothed scroll pose) + user offset
    ResponsiveCamera.tsx   Keeps the planet in frame on portrait screens
    SceneErrorBoundary.tsx Keeps the page alive if a 3D asset fails
    constants.ts           Scale, tilt, speeds, sun direction, camera shots
    bodies/Earth.tsx       Earth mesh, textures, rotation
    bodies/Clouds.tsx      Cloud shell (child of the Earth mesh), slow drift
    bodies/Atmosphere.tsx  Edge glow + halo shells (additive, drawn after clouds)
    bodies/DeepSpace.tsx   Layered stars, baked nebula, distant Moon
    spacecraft/Spaceplane.tsx       SMDL-01 model, split into 5 selectable parts
    spacecraft/InspectionScene.tsx  Inspection viewer: orbit/zoom, explode framing
    spacecraft/StudioLighting.tsx   Shared studio reflections (hero + viewer)
    hero/HeroPlanet.tsx    Procedural background planet + atmosphere
    hero/HeroScene.tsx     Hero canvas: lighting, reflections, cinematic camera
    shaders/earthShader.ts Day/night blend across the terminator
    shaders/cloudShader.ts Cloud opacity threshold + day/night cloud lighting
    shaders/atmosphereShader.ts  Edge glow (viewing angle) + sunlit-side scaling
  pages/HomePage.tsx       Homepage (hero + Earth experience)
  pages/SpacecraftInspection.tsx  Spacecraft inspection page
  spacecraft/              Part content (parts.ts) + state/routing (inspectionState.ts)
  sections/Hero.tsx        Homepage hero (headline, calls to action, 3D canvas)
  sections/EarthHome.tsx   Chapter 01: Earth — Our Home
  ui/NavBar.tsx            Fixed navigation + call to action
  ui/useRoute.ts           Hash routing (#/spacecraft), no router dependency
  ui/icons.tsx             Stroke icon set for controls
  ui/Overlay.tsx           Title, hints, loader, credits
  ui/useReveal.ts          Reveal-on-scroll for section blocks
  styles/global.css
```

Planned folders (`sim/`, `state/`) get added
when their milestone starts.

## Imagery credits

- **Day:** Blue Marble: Next Generation (December 2004, topography &
  bathymetry), credit **NASA Earth Observatory**.
- **Night:** Black Marble 2016 colour map, credit **NASA's Goddard Space
  Flight Center**.
- **Moon:** CGI Moon Kit (LRO colour map), credit **NASA's Scientific
  Visualization Studio**.
- **Clouds:** The Blue Marble (2002) cloud layer (Terra MODIS), credit
  **NASA Goddard Space Flight Center**. Image by Reto Stöckli (land surface,
  shallow water, clouds). Enhancements by Robert Simmon. Data and technical
  support: MODIS Land Group, MODIS Science Data Support Team, MODIS
  Atmosphere Group, MODIS Ocean Group. NASA now offers this map only at
  2048×1024; the former 8192×4096 archive copy could not be verified.

Exact source files, checksums, credit wording and NASA's usage terms are in
[`public/textures/earth/CREDITS.md`](public/textures/earth/CREDITS.md).
This project is not affiliated with or endorsed by NASA.
