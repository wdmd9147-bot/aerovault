import { useMemo } from 'react'
import { AdditiveBlending, BackSide, Color, FrontSide, Vector3 } from 'three'
import {
  atmosphereHaloFragmentShader,
  atmosphereRimFragmentShader,
  atmosphereVertexShader,
} from '../shaders/atmosphereShader'

/**
 * Background planet for the hero: a large, mostly night-side world with a
 * thin sunlit crescent. Procedural (no textures) to keep the hero light on
 * mobile; reuses the Earth section's atmosphere shaders so the glow matches.
 */

const surfaceVertex = /* glsl */ `
  varying vec3 vObjPos;
  varying vec3 vWorldNormal;
  void main() {
    vObjPos = position;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const surfaceFragment = /* glsl */ `
  uniform vec3 uSunDirection;
  varying vec3 vObjPos;
  varying vec3 vWorldNormal;

  float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float noise(vec3 p) {
    vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 p = normalize(vObjPos);
    float land = smoothstep(0.52, 0.6, fbm(p * 3.0));
    float clouds = smoothstep(0.5, 0.75, fbm(p * 6.0 + vec3(4.0)));
    vec3 ocean = vec3(0.01, 0.035, 0.08);
    vec3 ground = vec3(0.05, 0.06, 0.05);
    vec3 surface = mix(ocean, ground, land);
    surface = mix(surface, vec3(0.75), clouds * 0.85);

    float sunDot = dot(n, normalize(uSunDirection));
    float day = smoothstep(-0.05, 0.35, sunDot);
    vec3 color = surface * (day * 1.6 + 0.015);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function HeroPlanet({
  radius,
  position,
  sunDirection,
}: {
  radius: number
  position: [number, number, number]
  sunDirection: Vector3
}) {
  const surfaceUniforms = useMemo(() => ({ uSunDirection: { value: sunDirection } }), [sunDirection])
  const color = useMemo(() => new Color(0.25, 0.52, 1.0), [])
  const rimUniforms = useMemo(
    () => ({
      uColor: { value: color },
      uSunDirection: { value: sunDirection },
      uIntensity: { value: 0.9 },
      uPower: { value: 4.0 },
      uNightFloor: { value: 0.0 },
    }),
    [color, sunDirection],
  )
  const haloRadius = radius * 1.04
  const haloUniforms = useMemo(
    () => ({
      uColor: { value: color },
      uSunDirection: { value: sunDirection },
      uIntensity: { value: 0.9 },
      uPower: { value: 3.0 },
      uNightFloor: { value: 0.0 },
      uLimbDot: { value: Math.sqrt(1 - (radius / haloRadius) ** 2) },
    }),
    [color, sunDirection, radius, haloRadius],
  )

  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[radius, 96, 64]} />
        <shaderMaterial vertexShader={surfaceVertex} fragmentShader={surfaceFragment} uniforms={surfaceUniforms} />
      </mesh>
      <mesh renderOrder={1}>
        <sphereGeometry args={[radius * 1.008, 96, 64]} />
        <shaderMaterial
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereRimFragmentShader}
          uniforms={rimUniforms}
          side={FrontSide}
          blending={AdditiveBlending}
          transparent
          depthWrite={false}
        />
      </mesh>
      <mesh renderOrder={1}>
        <sphereGeometry args={[haloRadius, 96, 64]} />
        <shaderMaterial
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereHaloFragmentShader}
          uniforms={haloUniforms}
          side={BackSide}
          blending={AdditiveBlending}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
