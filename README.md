# Space Mission Design Lab (aerovault)

Interactive aerospace engineering and space mission design platform.

**Milestone 1:** a full-screen, realistic 3D Earth: NASA day and night
imagery, directional sunlight, a slowly rotating tilted planet, mouse/touch
orbit and zoom, and a responsive layout.

## Getting started

Requires Node 20.19+ (developed on Node 22).

```bash
npm install
npm run dev        # http://localhost:5173
```

The NASA textures are committed in `public/textures/earth/`. To re-create
them from NASA's servers, run `npm run textures -- --force`. It downloads the
two source JPEGs (about 11 MB), checks their format and size, and writes 4096×2048
copies. Behind an HTTPS proxy, Node 22 needs `NODE_USE_ENV_PROXY=1`.

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server with hot reload |
| `npm run build` | Typecheck + production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | Lint with oxlint |
| `npm run textures` | Fetch NASA textures into `public/textures/earth/` if missing (`-- --force` to refresh) |

## Stack

Vite · React 19 · TypeScript · Three.js · React Three Fiber · Drei

## Project structure

```
public/textures/earth/     NASA textures + CREDITS.md
scripts/fetch-textures.mjs Downloads and resizes the textures
src/
  main.tsx, App.tsx        Entry point and page layout
  scene/
    Experience.tsx         Canvas, camera, lights, controls
    ResponsiveCamera.tsx   Keeps the planet in frame on portrait screens
    SceneErrorBoundary.tsx Keeps the page alive if a 3D asset fails
    constants.ts           Scale, axial tilt, rotation speed, sun direction
    bodies/Earth.tsx       Earth mesh, textures, rotation
    bodies/Starfield.tsx   Background stars
    shaders/earthShader.ts Day/night blend across the terminator
  ui/Overlay.tsx           Title, hints, loader, credits
  styles/global.css
```

Planned folders (`sections/`, `animation/`, `sim/`, `state/`) get added
when their milestone starts.

## Imagery credits

- **Day:** Blue Marble: Next Generation (December 2004, topography &
  bathymetry), credit **NASA Earth Observatory**.
- **Night:** Black Marble 2016 colour map, credit **NASA's Goddard Space
  Flight Center**.

Exact source files, checksums, credit wording and NASA's usage terms are in
[`public/textures/earth/CREDITS.md`](public/textures/earth/CREDITS.md).
This project is not affiliated with or endorsed by NASA.
