# Space Mission Design Lab (aerovault)

Interactive aerospace engineering and space mission design platform.

**Milestone 1:** a full-screen, realistic 3D Earth: NASA day and night
imagery, directional sunlight, a slowly rotating tilted planet, mouse/touch
orbit and zoom, and a responsive layout.

## Getting started

Requires Node 20.19+ (developed on Node 22).

```bash
npm install
npm run textures   # downloads + resizes the NASA Earth textures (one-off)
npm run dev        # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server with hot reload |
| `npm run build` | Typecheck + production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | Lint with oxlint |
| `npm run textures` | Fetch NASA textures into `public/textures/earth/` (`-- --force` to refresh) |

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

Earth imagery: NASA Earth Observatory: Blue Marble Next Generation
(Reto Stöckli) and Black Marble 2016 (Joshua Stevens, Suomi NPP VIIRS data
from Miguel Román, NASA GSFC). Full details and usage terms are in
[`public/textures/earth/CREDITS.md`](public/textures/earth/CREDITS.md).
This project is not affiliated with or endorsed by NASA.
