import { Line } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import {
  AdditiveBlending,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  LatheGeometry,
  Shape,
  ShaderMaterial,
  Vector2,
  Vector3,
  type Group,
  type Mesh,
  type MeshStandardMaterial,
} from 'three'
import { prefersReducedMotion } from '../../animation/motion'
import { PART_IDS, type PartId } from '../../spacecraft/parts'

/**
 * SMDL-01: an original concept spaceplane built from Three.js geometry.
 *
 * Local axes: nose towards +x, up +y, right wing towards +z. About 8 units
 * long. Lifting-body fuselage (flattened lathe), cranked delta wing,
 * canted wingtip fins, canards, dorsal fin, three-engine cluster with bell
 * nozzles and exhaust plumes, glass canopy, panel lines, payload-bay
 * seams, RCS blocks, antenna and navigation lights.
 *
 * The craft is split into five selectable components (see
 * src/spacecraft/parts.ts). The homepage hero renders it plainly; the
 * inspection page adds selection highlighting, hover, and an exploded view.
 */

// --- materials --------------------------------------------------------------------

type MatKind = 'hull' | 'graphite' | 'darkMetal' | 'nozzle' | 'glass' | 'accent' | 'engineCore'

const HIGHLIGHT = new Color('#3d7dff')

/**
 * One material per mesh. `glow` (0–1) adds a blue emissive highlight that
 * eases in and out, so selection transitions are smooth, not snapped.
 */
function Mat({ kind, glow = 0 }: { kind: MatKind; glow?: number }) {
  const ref = useRef<MeshStandardMaterial>(null)
  const current = useRef(0)
  useFrame((_, delta) => {
    const m = ref.current
    if (!m || kind === 'accent' || kind === 'engineCore') return
    if (current.current === glow && m.emissiveIntensity === glow) return
    const k = prefersReducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) / 0.12)
    current.current += (glow - current.current) * k
    if (Math.abs(glow - current.current) < 0.002) current.current = glow
    m.emissiveIntensity = current.current
  })
  switch (kind) {
    case 'hull':
      return <meshPhysicalMaterial ref={ref} color="#d8dde4" metalness={0.75} roughness={0.28} clearcoat={0.6} clearcoatRoughness={0.2} emissive={HIGHLIGHT} emissiveIntensity={0} />
    case 'graphite':
      return <meshPhysicalMaterial ref={ref} color="#2b3038" metalness={0.85} roughness={0.38} clearcoat={0.3} emissive={HIGHLIGHT} emissiveIntensity={0} />
    case 'darkMetal':
      return <meshStandardMaterial ref={ref} color="#15181d" metalness={0.9} roughness={0.45} emissive={HIGHLIGHT} emissiveIntensity={0} />
    case 'nozzle':
      return <meshStandardMaterial ref={ref} color="#6b6f76" metalness={1} roughness={0.32} side={DoubleSide} emissive={HIGHLIGHT} emissiveIntensity={0} />
    case 'glass':
      return <meshPhysicalMaterial ref={ref} color="#05080f" metalness={0.4} roughness={0.04} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={2.2} emissive={HIGHLIGHT} emissiveIntensity={0} />
    case 'accent':
      return <meshStandardMaterial color="#7fb2ff" emissive="#3d7dff" emissiveIntensity={1.6} metalness={0.2} roughness={0.4} />
    case 'engineCore':
      return <meshStandardMaterial color="#ffffff" emissive="#bfe3ff" emissiveIntensity={4} toneMapped={false} />
  }
}

// --- geometry helpers -------------------------------------------------------

/** Fuselage radius along the body (x), shared by the hull and panel rings. */
const FUSELAGE_PROFILE: [number, number][] = [
  [0.0, 4.0],
  [0.12, 3.8],
  [0.26, 3.4],
  [0.4, 2.8],
  [0.52, 2.0],
  [0.6, 1.0],
  [0.63, 0],
  [0.63, -2.4],
  [0.6, -3.2],
  [0.54, -3.7],
  [0.5, -3.8],
]
/** Vertical squash of the round lathe into a lifting body. */
const BODY_SQUASH = 0.68

function fuselageRadiusAt(x: number): number {
  for (let i = 1; i < FUSELAGE_PROFILE.length; i++) {
    const [r0, y0] = FUSELAGE_PROFILE[i - 1]
    const [r1, y1] = FUSELAGE_PROFILE[i]
    if (x <= y0 && x >= y1) return r0 + ((r1 - r0) * (y0 - x)) / (y0 - y1)
  }
  return 0.5
}

function extrudeShape(points: [number, number][], depth: number, bevel = 0.03) {
  const shape = new Shape(points.map(([x, y]) => new Vector2(x, y)))
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 4,
  })
  geometry.translate(0, 0, -depth / 2)
  return geometry
}

// --- exhaust plume -----------------------------------------------------------

const plumeVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormalV = normalize(normalMatrix * normal);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`
const plumeFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  void main() {
    // Cone uv.y is 1 at the tip and 0 at the base (the nozzle end).
    float along = pow(1.0 - vUv.y, 1.6);
    float core = pow(abs(dot(normalize(vNormalV), normalize(vViewDir))), 1.5);
    float flicker = 0.92 + 0.08 * sin(uTime * 37.0 + vUv.y * 20.0);
    float a = along * core * uIntensity * flicker;
    gl_FragColor = vec4(uColor * a, a);
  }
`

function Plume({ length, radius, intensity }: { length: number; radius: number; intensity: number }) {
  const materialRef = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      uColor: { value: new Color('#9fd0ff') },
      uTime: { value: 0 },
      uIntensity: { value: intensity },
    }),
    [intensity],
  )
  useFrame((state) => {
    if (materialRef.current) materialRef.current.uniforms.uTime.value = state.clock.elapsedTime
  })
  return (
    // Cone points along -x (behind the engine); its wide end sits at the nozzle.
    <mesh rotation={[0, 0, Math.PI / 2]} position={[-length / 2, 0, 0]}>
      <coneGeometry args={[radius, length, 24, 1, true]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={plumeVertex}
        fragmentShader={plumeFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        side={DoubleSide}
      />
    </mesh>
  )
}

// --- component layout ------------------------------------------------------------

/**
 * Where each component moves in the exploded view (craft-local units), and
 * where its label and connector line attach (assembled position).
 */
const PART_LAYOUT: Record<PartId, { offset: [number, number, number]; anchor: [number, number, number] }> = {
  fuselage: { offset: [0, 0, 0], anchor: [0.2, 0.5, 0] },
  wings: { offset: [0, -1.3, 0], anchor: [-1.6, -0.2, 2.4] },
  cockpit: { offset: [0.9, 1.15, 0], anchor: [2.05, 0.5, 0] },
  engines: { offset: [-2.0, 0, 0], anchor: [-4.4, 0.1, 0] },
  tail: { offset: [-0.3, 1.45, 0], anchor: [-2.1, 1.45, 0] },
}

export type SpaceplaneInspect = {
  selected: PartId | null
  hovered: PartId | null
  exploded: boolean
  onSelect: (part: PartId) => void
  onHover: (part: PartId | null) => void
  /** Receives each part label's screen position (px) every frame. */
  placeLabel?: (part: PartId, x: number, y: number) => void
}

const labelWorld = new Vector3()

type PartProps = {
  id: PartId
  inspect?: SpaceplaneInspect
  explodeAmount: { current: number }
  children: (glow: number) => ReactNode
}

/** One selectable component: highlight, pointer events, exploded offset. */
function Part({ id, inspect, explodeAmount, children }: PartProps) {
  const ref = useRef<Group>(null)
  const [ox, oy, oz] = PART_LAYOUT[id].offset

  useFrame(() => {
    if (!ref.current || !inspect) return
    const e = explodeAmount.current
    ref.current.position.set(ox * e, oy * e, oz * e)
  })

  const glow = !inspect ? 0 : inspect.selected === id ? 0.55 : inspect.hovered === id ? 0.25 : 0

  if (!inspect) return <group>{children(0)}</group>

  const stop = (event: ThreeEvent<PointerEvent | MouseEvent>) => event.stopPropagation()
  return (
    <group
      ref={ref}
      name={`part-${id}`}
      userData={{ partId: id }}
      onClick={(event) => {
        stop(event)
        // Ignore the click that ends an orbit drag.
        if (event.delta > 6) return
        inspect.onSelect(id)
      }}
      onPointerOver={(event) => {
        stop(event)
        inspect.onHover(id)
      }}
      onPointerOut={(event) => {
        stop(event)
        inspect.onHover(null)
      }}
    >
      {children(glow)}
    </group>
  )
}

/**
 * Connector line from the assembled position to the exploded part, plus the
 * screen position of the part's DOM label (projected every frame and written
 * straight to the element's transform, so labels track without re-renders).
 */
function ExplodedLabel({
  id,
  inspect,
  explodeAmount,
}: {
  id: PartId
  inspect: SpaceplaneInspect
  explodeAmount: { current: number }
}) {
  const groupRef = useRef<Group>(null)
  const lineRef = useRef<Group>(null)
  const { offset, anchor } = PART_LAYOUT[id]
  const lineEnd = useMemo<[number, number, number]>(() => [offset[0], offset[1], offset[2]], [offset])

  useFrame((state) => {
    const e = explodeAmount.current
    if (groupRef.current) {
      groupRef.current.position.set(anchor[0] + offset[0] * e, anchor[1] + offset[1] * e, anchor[2] + offset[2] * e)
      if (inspect.placeLabel) {
        groupRef.current.getWorldPosition(labelWorld).project(state.camera)
        inspect.placeLabel(id, ((labelWorld.x + 1) / 2) * state.size.width, ((1 - labelWorld.y) / 2) * state.size.height)
      }
    }
    if (lineRef.current) {
      lineRef.current.scale.setScalar(Math.max(e, 0.0001))
      lineRef.current.visible = e > 0.02 && id !== 'fuselage'
    }
  })

  return (
    <>
      <group ref={lineRef} position={anchor}>
        <Line points={[[0, 0, 0], lineEnd]} color="#7fb2ff" lineWidth={1} dashed dashSize={0.12} gapSize={0.08} transparent opacity={0.7} />
      </group>
      <group ref={groupRef} />
    </>
  )
}

// --- the craft --------------------------------------------------------------------

export function Spaceplane({ animate = true, inspect }: { animate?: boolean; inspect?: SpaceplaneInspect }) {
  const lightsRef = useRef<Group>(null)
  const strobeRef = useRef<Mesh>(null)
  const explodeAmount = useRef(0)

  const geo = useMemo(() => {
    // Lathe profiles must run bottom → top for outward-facing normals.
    const fuselage = new LatheGeometry(
      [...FUSELAGE_PROFILE].reverse().map(([r, y]) => new Vector2(r, y)),
      64,
    )

    // Cranked delta wing (top view: x forward, y = span), one piece.
    const wing = extrudeShape(
      [
        [2.5, 0],
        [0.8, 1.05],
        [-1.4, 3.25],
        [-2.55, 3.35],
        [-3.15, 0.55],
        [-3.15, -0.55],
        [-2.55, -3.35],
        [-1.4, -3.25],
        [0.8, -1.05],
      ],
      0.1,
      0.04,
    )

    const winglet = extrudeShape(
      [
        [0, 0],
        [-1.05, 0],
        [-1.4, 1.0],
        [-0.85, 1.0],
      ],
      0.06,
      0.02,
    )

    const dorsalFin = extrudeShape(
      [
        [0, 0],
        [-1.7, 0],
        [-2.15, 1.05],
        [-1.55, 1.05],
      ],
      0.07,
      0.02,
    )

    const canard = extrudeShape(
      [
        [0.2, 0],
        [-0.45, 0.95],
        [-0.75, 0.95],
        [-0.55, 0],
      ],
      0.05,
      0.015,
    )

    // Bell nozzle (open, double-sided), axis along y; rotated to -x below.
    const nozzle = new LatheGeometry(
      [
        [0.36, -0.58],
        [0.33, -0.5],
        [0.26, -0.28],
        [0.21, -0.08],
        [0.2, 0.0],
      ].map(([r, y]) => new Vector2(r, y)),
      40,
    )

    return { fuselage, wing, winglet, dorsalFin, canard, nozzle }
  }, [])

  useFrame((state, delta) => {
    // Exploded view: ease towards 0 (assembled) or 1 (exploded).
    const target = inspect?.exploded ? 1 : 0
    if (prefersReducedMotion) explodeAmount.current = target
    else {
      const k = 1 - Math.exp(-Math.min(delta, 0.1) / 0.28)
      explodeAmount.current += (target - explodeAmount.current) * k
      if (Math.abs(target - explodeAmount.current) < 0.0005) explodeAmount.current = target
    }

    if (!animate) return
    const t = state.clock.elapsedTime
    // Navigation lights pulse; tail strobe flashes briefly every ~1.6 s.
    if (lightsRef.current) {
      const pulse = 0.6 + 0.4 * Math.sin(t * 3)
      lightsRef.current.children.forEach((child) => {
        const m = (child as Mesh).material as MeshStandardMaterial
        m.emissiveIntensity = 2 + 2 * pulse
      })
    }
    if (strobeRef.current) {
      strobeRef.current.visible = t % 1.6 < 0.08
    }
  })

  const engines: [number, number][] = [
    [0.14, 0],
    [-0.12, -0.46],
    [-0.12, 0.46],
  ]
  const partProps = { inspect, explodeAmount }

  return (
    <group>
      <Part id="fuselage" {...partProps}>
        {(glow) => (
          <>
            {/* Fuselage: lathe axis y → body axis x, squashed into a lifting body. */}
            <group scale={[1, BODY_SQUASH, 1]}>
              <mesh geometry={geo.fuselage} rotation={[0, 0, -Math.PI / 2]}>
                <Mat kind="hull" glow={glow} />
              </mesh>
              {/* Panel lines: thin dark rings following the hull. */}
              {[2.0, 1.0, 0, -1.2, -2.4].map((x) => (
                <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[fuselageRadiusAt(x) + 0.002, 0.008, 6, 64]} />
                  <Mat kind="darkMetal" glow={glow} />
                </mesh>
              ))}
              {/* Chine stripe along each side. */}
              {[-1, 1].map((side) => (
                <mesh key={side} position={[-0.6, 0, side * 0.635]}>
                  <boxGeometry args={[4.4, 0.035, 0.01]} />
                  <Mat kind="accent" />
                </mesh>
              ))}
            </group>

            {/* Payload-bay door seams and dorsal spine. */}
            {[-0.26, 0.26].map((z) => (
              <mesh key={z} position={[-0.7, 0.43, z]}>
                <boxGeometry args={[3.4, 0.012, 0.016]} />
                <Mat kind="darkMetal" glow={glow} />
              </mesh>
            ))}
            <mesh position={[-0.7, 0.425, 0]}>
              <boxGeometry args={[3.4, 0.03, 0.5]} />
              <Mat kind="graphite" glow={glow} />
            </mesh>

            {/* RCS thruster blocks near the nose and tail. */}
            {[
              [2.9, 0.08, 0.3],
              [2.9, 0.08, -0.3],
              [-3.0, 0.32, 0.36],
              [-3.0, 0.32, -0.36],
            ].map(([x, y, z], i) => (
              <mesh key={i} position={[x, y, z]}>
                <boxGeometry args={[0.18, 0.07, 0.09]} />
                <Mat kind="darkMetal" glow={glow} />
              </mesh>
            ))}

            {/* Antenna. */}
            <mesh position={[0.9, 0.5, 0]} rotation={[0, 0, -0.35]}>
              <cylinderGeometry args={[0.012, 0.02, 0.35, 8]} />
              <Mat kind="darkMetal" glow={glow} />
            </mesh>
          </>
        )}
      </Part>

      <Part id="cockpit" {...partProps}>
        {(glow) => (
          <mesh position={[2.05, 0.2, 0]} scale={[0.85, 0.3, 0.34]}>
            <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <Mat kind="glass" glow={glow} />
          </mesh>
        )}
      </Part>

      <Part id="wings" {...partProps}>
        {(glow) => (
          <>
            {/* Wing (graphite), low on the body. */}
            <mesh geometry={geo.wing} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]}>
              <Mat kind="graphite" glow={glow} />
            </mesh>
            {/* Leading-edge accent lights along the wing root. */}
            {[-1, 1].map((side) => (
              <mesh key={side} position={[1.0, -0.13, side * 0.98]} rotation={[0, side * 0.55, 0]}>
                <boxGeometry args={[0.5, 0.02, 0.02]} />
                <Mat kind="accent" />
              </mesh>
            ))}
            {/* Canards. */}
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                geometry={geo.canard}
                rotation={[-Math.PI / 2, 0, 0]}
                position={[2.55, -0.02, side * 0.32]}
                scale={[1, -side, 1]}
              >
                <Mat kind="graphite" glow={glow} />
              </mesh>
            ))}
            {/* Navigation lights: red (left, -z), green (right, +z). */}
            <group ref={lightsRef}>
              <mesh position={[-2.6, -0.12, -3.38]}>
                <sphereGeometry args={[0.045, 12, 8]} />
                <meshStandardMaterial color="#ff3b3b" emissive="#ff2020" emissiveIntensity={3} toneMapped={false} />
              </mesh>
              <mesh position={[-2.6, -0.12, 3.38]}>
                <sphereGeometry args={[0.045, 12, 8]} />
                <meshStandardMaterial color="#3bff7a" emissive="#20ff60" emissiveIntensity={3} toneMapped={false} />
              </mesh>
            </group>
          </>
        )}
      </Part>

      <Part id="tail" {...partProps}>
        {(glow) => (
          <>
            {/* Wingtip fins, canted outward. */}
            {[-1, 1].map((side) => (
              <mesh key={side} geometry={geo.winglet} position={[-1.5, -0.14, side * 3.28]} rotation={[side * -0.28, 0, 0]}>
                <Mat kind="hull" glow={glow} />
              </mesh>
            ))}
            {/* Dorsal fin + tail strobe. */}
            <mesh geometry={geo.dorsalFin} position={[-1.55, 0.4, 0]}>
              <Mat kind="hull" glow={glow} />
            </mesh>
            <mesh ref={strobeRef} position={[-3.7, 0.68, 0]} visible={false}>
              <sphereGeometry args={[0.05, 12, 8]} />
              <meshBasicMaterial color="#ffffff" toneMapped={false} />
            </mesh>
          </>
        )}
      </Part>

      <Part id="engines" {...partProps}>
        {(glow) => (
          <>
            {/* Engine section: aft bulkhead, nacelles, nozzles, cores, plumes. */}
            <mesh position={[-3.75, 0.02, 0]} scale={[0.25, 0.5, 0.82]}>
              <sphereGeometry args={[1, 24, 16]} />
              <Mat kind="darkMetal" glow={glow} />
            </mesh>
            {engines.map(([y, z], i) => (
              <group key={i} position={[-3.75, y, z]}>
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.24, 0.27, 0.5, 32]} />
                  <Mat kind="graphite" glow={glow} />
                </mesh>
                <mesh geometry={geo.nozzle} rotation={[0, 0, -Math.PI / 2]} position={[-0.25, 0, 0]}>
                  <Mat kind="nozzle" glow={glow} />
                </mesh>
                <mesh position={[-0.27, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
                  <circleGeometry args={[0.2, 32]} />
                  <Mat kind="engineCore" />
                </mesh>
                <group position={[-0.32, 0, 0]}>
                  <Plume length={2.6} radius={0.3} intensity={0.55} />
                  <Plume length={1.1} radius={0.17} intensity={1.0} />
                </group>
              </group>
            ))}
          </>
        )}
      </Part>

      {inspect &&
        PART_IDS.map((id) => <ExplodedLabel key={id} id={id} inspect={inspect} explodeAmount={explodeAmount} />)}
    </group>
  )
}
