import { useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderTarget,
} from 'three'
import { prefersReducedMotion } from '../../animation/motion'
import { SceneErrorBoundary } from '../SceneErrorBoundary'

/**
 * Deep-space environment for the Earth experience. Restrained, so Earth stays
 * the subject:
 * - three star layers at different distances (parallax as the camera moves),
 *   concentrated along a faint galactic band, with real-looking size and
 *   colour-temperature variation;
 * - a dim blue / violet / cyan nebula backdrop, computed once on the GPU into
 *   a texture (one textured sphere per frame, no per-pixel noise);
 * - a distant Moon (NASA LRO colour map), lit by the same Sun as Earth.
 */

/** Unit vector of the galactic band's pole: the band is the plane ⟂ to it. */
const BAND_POLE = new Vector3(0.35, 0.82, -0.45).normalize()
const NEBULA_RADIUS = 900

// --- stars --------------------------------------------------------------------------

const STAR_COLORS = ['#cfdcff', '#e6ecff', '#ffffff', '#fff1dc', '#ffd9ad'].map((c) => new Color(c))

/** Deterministic PRNG so the sky is the same on every load. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type LayerSpec = {
  count: number
  radius: [number, number]
  /** Point size range in CSS px (before devicePixelRatio). */
  size: [number, number]
  brightness: number
  /** Fraction of stars pulled towards the galactic band. */
  band: number
  twinkle: number
  seed: number
}

const LAYERS: LayerSpec[] = [
  // Far: many faint stars, strongly banded.
  { count: 7000, radius: [560, 720], size: [1.4, 3.0], brightness: 1.3, band: 0.55, twinkle: 0, seed: 11 },
  // Mid: the visible field.
  { count: 1800, radius: [260, 380], size: [1.8, 4.0], brightness: 1.6, band: 0.3, twinkle: 0.18, seed: 23 },
  // Near: a few bright stars that shift most as the camera moves.
  { count: 260, radius: [70, 130], size: [2.2, 5.0], brightness: 1.8, band: 0, twinkle: 0, seed: 37 },
]

/**
 * Small screens get ~40% of the stars (≈3,600 instead of ≈9,000), in line with
 * the mobile particle budget; the sky reads the same because the brightest
 * stars come first in each layer's distribution.
 */
const STAR_DENSITY =
  typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) < 600 ? 0.4 : 1

function buildStarGeometry(spec: LayerSpec) {
  const rand = mulberry32(spec.seed)
  const count = Math.round(spec.count * STAR_DENSITY)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  const dir = new Vector3()
  const tmp = new Vector3()

  for (let i = 0; i < count; i++) {
    // Uniform direction on the sphere...
    const z = rand() * 2 - 1
    const a = rand() * Math.PI * 2
    const r = Math.sqrt(1 - z * z)
    dir.set(r * Math.cos(a), z, r * Math.sin(a))
    // ...optionally flattened towards the galactic plane.
    if (rand() < spec.band) {
      const h = dir.dot(BAND_POLE)
      const squash = 0.12 + rand() * 0.18
      dir.sub(tmp.copy(BAND_POLE).multiplyScalar(h * (1 - squash))).normalize()
    }
    const radius = spec.radius[0] + rand() * (spec.radius[1] - spec.radius[0])
    positions.set([dir.x * radius, dir.y * radius, dir.z * radius], i * 3)

    // Power-law brightness: most stars faint, a few bright.
    const t = Math.pow(rand(), 3.2)
    sizes[i] = spec.size[0] + t * (spec.size[1] - spec.size[0])
    const c = STAR_COLORS[Math.min(STAR_COLORS.length - 1, Math.floor(Math.pow(rand(), 1.6) * STAR_COLORS.length))]
    const intensity = spec.brightness * (0.45 + 0.55 * t)
    colors.set([c.r * intensity, c.g * intensity, c.b * intensity], i * 3)
    phases[i] = rand() * Math.PI * 2
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  geometry.setAttribute('size', new BufferAttribute(sizes, 1))
  geometry.setAttribute('phase', new BufferAttribute(phases, 1))
  return geometry
}

const starVertex = /* glsl */ `
  attribute float size;
  attribute float phase;
  uniform float uPixelRatio;
  uniform float uTime;
  uniform float uTwinkle;
  varying vec3 vColor;
  void main() {
    float tw = 1.0 - uTwinkle * (0.5 + 0.5 * sin(uTime * (0.6 + fract(phase) * 1.4) + phase));
    vColor = color * tw;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * uPixelRatio;
  }
`

const starFragment = /* glsl */ `
  varying vec3 vColor;
  void main() {
    // Bright core with a soft halo (no hard-edged dots).
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float core = smoothstep(0.6, 0.0, d);
    float halo = smoothstep(1.0, 0.25, d) * 0.4;
    float a = core + halo;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor * a, a);
  }
`

function StarLayer({ spec }: { spec: LayerSpec }) {
  const geometry = useMemo(() => buildStarGeometry(spec), [spec])
  const dpr = useThree((state) => state.viewport.dpr)
  const materialRef = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ uPixelRatio: { value: 1 }, uTime: { value: 0 }, uTwinkle: { value: prefersReducedMotion ? 0 : spec.twinkle } }),
    [spec],
  )

  useFrame((state) => {
    const m = materialRef.current
    if (!m) return
    m.uniforms.uPixelRatio.value = dpr
    if (spec.twinkle > 0 && !prefersReducedMotion) m.uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={-2}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={starVertex}
        fragmentShader={starFragment}
        uniforms={uniforms}
        vertexColors
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  )
}

// --- nebula backdrop (baked once) ---------------------------------------------------

const bakeVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const bakeFragment = /* glsl */ `
  uniform vec3 uBandPole;
  varying vec2 vUv;

  // Hash-free value noise from a sin lattice is too regular; use a cheap
  // 3D gradient-ish noise built from hashed corners.
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; } return v; }

  void main() {
    // Same direction mapping as three.js SphereGeometry UVs, so the baked
    // texture lines up with world directions (and the star band).
    float phi = vUv.x * 6.2831853;
    float theta = (1.0 - vUv.y) * 3.1415927;
    vec3 dir = vec3(-cos(phi) * sin(theta), cos(theta), sin(phi) * sin(theta));

    // Galactic band: soft glow along the plane, with dusty structure.
    float h = dot(dir, normalize(uBandPole));
    float band = exp(-h * h * 28.0);
    float dust = fbm(dir * 5.0 + 3.0);
    float glow = band * (0.55 + 0.45 * fbm(dir * 2.5)) * smoothstep(0.25, 0.75, dust + 0.25);

    // Nebula formations: large, low-contrast clouds in three restrained hues.
    // Values are LINEAR light: sRGB display lifts dark tones a lot, so keep
    // them small. Most of the sky stays near-black; clouds are faint shapes.
    float n1 = smoothstep(0.58, 0.9, fbm(dir * 1.6 + 7.0));
    float n2 = smoothstep(0.62, 0.92, fbm(dir * 2.1 - 4.0));
    float n3 = smoothstep(0.64, 0.92, fbm(dir * 2.8 + 11.0));
    float wisps = fbm(dir * 6.0 + 1.0);
    float detail = smoothstep(0.35, 0.75, wisps);

    vec3 color = vec3(0.0007, 0.0009, 0.0018);                       // near-black, faintly cool
    color += vec3(0.0090, 0.0200, 0.0520) * n1 * (0.4 + detail);    // deep blue
    color += vec3(0.0240, 0.0100, 0.0420) * n2 * (0.3 + detail);    // violet
    color += vec3(0.0050, 0.0280, 0.0340) * n3 * (0.3 + detail);    // cyan
    color += vec3(0.0260, 0.0270, 0.0330) * glow;                    // galactic glow
    gl_FragColor = vec4(color, 1.0);
  }
`

/** Renders the procedural nebula once into an equirectangular texture. */
function useBakedNebula(width: number, height: number) {
  const get = useThree((state) => state.get)
  const target = useMemo(() => {
    const rt = new WebGLRenderTarget(width, height, { depthBuffer: false })
    rt.texture.minFilter = LinearFilter
    rt.texture.magFilter = LinearFilter
    rt.texture.generateMipmaps = false
    return rt
  }, [width, height])

  useLayoutEffect(() => {
    const gl = get().gl
    const scene = new Scene()
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const material = new ShaderMaterial({
      vertexShader: bakeVertex,
      fragmentShader: bakeFragment,
      uniforms: { uBandPole: { value: BAND_POLE } },
      depthTest: false,
      depthWrite: false,
    })
    const quad = new Mesh(new PlaneGeometry(2, 2), material)
    scene.add(quad)
    const previous = gl.getRenderTarget()
    const autoClear = gl.autoClear
    const toneMapping = gl.toneMapping
    gl.autoClear = true
    gl.toneMapping = 0 // bake linear values; tone mapping applies at display
    gl.setRenderTarget(target)
    gl.render(scene, camera)
    gl.setRenderTarget(previous)
    gl.autoClear = autoClear
    gl.toneMapping = toneMapping
    quad.geometry.dispose()
    material.dispose()
    return () => target.dispose()
  }, [get, target])

  return target.texture
}

function NebulaBackdrop() {
  // 2048×1024 on desktop; half on small screens (it's soft and dim anyway).
  const small = typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) < 600
  const texture = useBakedNebula(small ? 1024 : 2048, small ? 512 : 1024)
  return (
    <mesh renderOrder={-3} frustumCulled={false}>
      <sphereGeometry args={[NEBULA_RADIUS, 64, 32]} />
      <meshBasicMaterial map={texture} side={BackSide} depthWrite={false} fog={false} />
    </mesh>
  )
}

// --- Moon --------------------------------------------------------------------------------

const MOON_MAP = '/textures/moon/moon_lroc_2k.jpg'

/**
 * A distant Moon: small (≈1° across), ~90 Earth radii away and lit by the
 * scene's Sun, so its phase is consistent with Earth's lighting. Placed (from
 * the camera path) at the upper right of the opening wide shot; it slides out
 * of frame as the camera moves in, a parallax cue that also keeps it from
 * competing with Earth up close.
 */
function Moon() {
  const map = useTexture(MOON_MAP, (texture) => {
    texture.colorSpace = SRGBColorSpace
  })
  return (
    <mesh position={[61, -7, -64]} rotation={[0.1, 2.6, 0]}>
      <sphereGeometry args={[1.5, 64, 32]} />
      {/* The Moon is dark (albedo ≈ 0.12): tone the bright LRO map down so it
          reads as a distant grey world, not a white disc. */}
      <meshStandardMaterial map={map} color="#8a8a8a" roughness={1} metalness={0} fog={false} />
    </mesh>
  )
}

export function DeepSpace() {
  return (
    <>
      <NebulaBackdrop />
      {LAYERS.map((spec) => (
        <StarLayer key={spec.seed} spec={spec} />
      ))}
      {/* Own boundary: if the Moon texture fails, Earth is unaffected. */}
      <SceneErrorBoundary onError={() => {}}>
        <Suspense fallback={null}>
          <Moon />
        </Suspense>
      </SceneErrorBoundary>
    </>
  )
}
