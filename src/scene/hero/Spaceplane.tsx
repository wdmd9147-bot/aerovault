import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  LatheGeometry,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Shape,
  ShaderMaterial,
  Vector2,
  type Group,
  type Mesh,
} from 'three'

/**
 * SMDL-01: an original concept spaceplane built from Three.js geometry.
 *
 * Local axes: nose towards +x, up +y, right wing towards +z. About 8 units
 * long. Lifting-body fuselage (flattened lathe), cranked delta wing,
 * canted wingtip fins, canards, dorsal fin, three-engine cluster with bell
 * nozzles and exhaust plumes, glass canopy, panel lines, payload-bay
 * seams, RCS blocks, antenna and navigation lights.
 */

// --- materials (shared, created once) -------------------------------------

const hull = new MeshPhysicalMaterial({
  color: '#d8dde4',
  metalness: 0.75,
  roughness: 0.28,
  clearcoat: 0.6,
  clearcoatRoughness: 0.2,
})
const graphite = new MeshPhysicalMaterial({
  color: '#2b3038',
  metalness: 0.85,
  roughness: 0.38,
  clearcoat: 0.3,
})
const darkMetal = new MeshStandardMaterial({ color: '#15181d', metalness: 0.9, roughness: 0.45 })
const nozzleMetal = new MeshStandardMaterial({
  color: '#6b6f76',
  metalness: 1,
  roughness: 0.32,
  side: DoubleSide,
})
const glass = new MeshPhysicalMaterial({
  color: '#05080f',
  metalness: 0.4,
  roughness: 0.04,
  clearcoat: 1,
  clearcoatRoughness: 0.02,
  envMapIntensity: 2.2,
})
const accent = new MeshStandardMaterial({
  color: '#7fb2ff',
  emissive: '#3d7dff',
  emissiveIntensity: 1.6,
  metalness: 0.2,
  roughness: 0.4,
})
const engineCore = new MeshStandardMaterial({
  color: '#ffffff',
  emissive: '#bfe3ff',
  emissiveIntensity: 4,
  toneMapped: false,
})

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

// --- the craft ----------------------------------------------------------------

export function Spaceplane({ animate = true }: { animate?: boolean }) {
  const lightsRef = useRef<Group>(null)
  const strobeRef = useRef<Mesh>(null)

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

  useFrame((state) => {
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

  return (
    <group>
      {/* Fuselage: lathe axis y → body axis x, squashed into a lifting body. */}
      <group scale={[1, BODY_SQUASH, 1]}>
        <mesh geometry={geo.fuselage} material={hull} rotation={[0, 0, -Math.PI / 2]} />
        {/* Panel lines: thin dark rings following the hull. */}
        {[2.0, 1.0, 0, -1.2, -2.4].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={darkMetal}>
            <torusGeometry args={[fuselageRadiusAt(x) + 0.002, 0.008, 6, 64]} />
          </mesh>
        ))}
        {/* Chine stripe along each side. */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[-0.6, 0, side * 0.635]} material={accent}>
            <boxGeometry args={[4.4, 0.035, 0.01]} />
          </mesh>
        ))}
      </group>

      {/* Payload-bay door seams and dorsal spine. */}
      {[-0.26, 0.26].map((z) => (
        <mesh key={z} position={[-0.7, 0.43, z]} material={darkMetal}>
          <boxGeometry args={[3.4, 0.012, 0.016]} />
        </mesh>
      ))}
      <mesh position={[-0.7, 0.425, 0]} material={graphite}>
        <boxGeometry args={[3.4, 0.03, 0.5]} />
      </mesh>

      {/* Canopy. */}
      <mesh position={[2.05, 0.2, 0]} scale={[0.85, 0.3, 0.34]} material={glass}>
        <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>

      {/* Wing (graphite), low on the body. */}
      <mesh geometry={geo.wing} material={graphite} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]} />
      {/* Leading-edge accent lights along the wing root. */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[1.0, -0.13, side * 0.98]} rotation={[0, side * 0.55, 0]} material={accent}>
          <boxGeometry args={[0.5, 0.02, 0.02]} />
        </mesh>
      ))}

      {/* Wingtip fins, canted outward. */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          geometry={geo.winglet}
          material={hull}
          position={[-1.5, -0.14, side * 3.28]}
          rotation={[side * -0.28, 0, 0]}
        />
      ))}

      {/* Dorsal fin. */}
      <mesh geometry={geo.dorsalFin} material={hull} position={[-1.55, 0.4, 0]} />

      {/* Canards. */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          geometry={geo.canard}
          material={graphite}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[2.55, -0.02, side * 0.32]}
          scale={[1, -side, 1]}
        />
      ))}

      {/* RCS thruster blocks near the nose and tail. */}
      {[
        [2.9, 0.08, 0.3],
        [2.9, 0.08, -0.3],
        [-3.0, 0.32, 0.36],
        [-3.0, 0.32, -0.36],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} material={darkMetal}>
          <boxGeometry args={[0.18, 0.07, 0.09]} />
        </mesh>
      ))}

      {/* Antenna. */}
      <mesh position={[0.9, 0.5, 0]} rotation={[0, 0, -0.35]} material={darkMetal}>
        <cylinderGeometry args={[0.012, 0.02, 0.35, 8]} />
      </mesh>

      {/* Engine section: aft bulkhead, nacelles, nozzles, cores, plumes. */}
      <mesh position={[-3.75, 0.02, 0]} scale={[0.25, 0.5, 0.82]} material={darkMetal}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>
      {engines.map(([y, z], i) => (
        <group key={i} position={[-3.75, y, z]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={graphite}>
            <cylinderGeometry args={[0.24, 0.27, 0.5, 32]} />
          </mesh>
          <mesh geometry={geo.nozzle} material={nozzleMetal} rotation={[0, 0, -Math.PI / 2]} position={[-0.25, 0, 0]} />
          <mesh position={[-0.27, 0, 0]} rotation={[0, -Math.PI / 2, 0]} material={engineCore}>
            <circleGeometry args={[0.2, 32]} />
          </mesh>
          <group position={[-0.32, 0, 0]}>
            <Plume length={2.6} radius={0.3} intensity={0.55} />
            <Plume length={1.1} radius={0.17} intensity={1.0} />
          </group>
        </group>
      ))}

      {/* Navigation lights: red (left, -z), green (right, +z), white strobe. */}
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
      <mesh ref={strobeRef} position={[-3.7, 0.68, 0]} visible={false}>
        <sphereGeometry args={[0.05, 12, 8]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
    </group>
  )
}
