"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, Color, type Points, type ShaderMaterial } from "three";
import { particlesFragment, particlesVertex } from "./shaders/particles";
import { createRandom } from "@/lib/random";
import { scrollState } from "@/lib/scroll-state";

export type ParticleFieldProps = {
  count?: number;
  /** "shell": spherical starfield. "disk": orbital debris ring. */
  distribution?: "shell" | "disk";
  /** Inner / outer radius. */
  radius?: [number, number];
  /** Disk thickness (disk only). */
  thickness?: number;
  size?: number;
  /** Max on-screen point size in CSS px (keeps near particles from ballooning). */
  maxSize?: number;
  colorA?: string;
  colorB?: string;
  opacity?: number;
  /** Noise displacement amplitude. */
  drift?: number;
  /** Rotation speed around Y (rad/s). */
  spin?: number;
  /** React to scroll velocity with a warp effect. */
  warp?: boolean;
  seed?: number;
};

/**
 * GPU particle system: all motion runs in the vertex shader, so tens of
 * thousands of points cost one draw call and no per-frame CPU work.
 */
export function ParticleField({
  count = 4000,
  distribution = "shell",
  radius = [10, 50],
  thickness = 0.4,
  size = 1,
  maxSize = 14,
  colorA = "#cfe6ff",
  colorB = "#ff9a5a",
  opacity = 1,
  drift = 0.4,
  spin = 0.01,
  warp = false,
  seed = 1,
}: ParticleFieldProps) {
  const points = useRef<Points>(null);
  const material = useRef<ShaderMaterial>(null);
  const pixelRatio = useThree((s) => s.viewport.dpr);

  const [rMin, rMax] = radius;
  const { positions, scales, seeds } = useMemo(() => {
    const rand = createRandom(seed);
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const seeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r = rMin + (rMax - rMin) * Math.pow(rand(), distribution === "disk" ? 1.6 : 0.6);
      const theta = rand() * Math.PI * 2;
      if (distribution === "disk") {
        positions[i * 3] = Math.cos(theta) * r;
        positions[i * 3 + 1] = (rand() - 0.5) * thickness * (1 + r * 0.05);
        positions[i * 3 + 2] = Math.sin(theta) * r;
      } else {
        const phi = Math.acos(2 * rand() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi);
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
      scales[i] = 0.3 + Math.pow(rand(), 3) * 1.7;
      seeds[i] = rand();
    }
    return { positions, scales, seeds };
  }, [count, distribution, rMin, rMax, thickness, seed]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: size },
      uPixelRatio: { value: 1 },
      uWarp: { value: 0 },
      uDrift: { value: drift },
      uMaxSize: { value: maxSize },
      uOpacity: { value: opacity },
      uColorA: { value: new Color(colorA) },
      uColorB: { value: new Color(colorB) },
    }),
    [size, maxSize, drift, opacity, colorA, colorB],
  );

  useFrame((state, delta) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uPixelRatio.value = pixelRatio;
    if (warp) {
      const target = Math.min(Math.abs(scrollState.velocity) / 6000, 1);
      m.uniforms.uWarp.value += (target - m.uniforms.uWarp.value) * (1 - Math.exp(-4 * delta));
    }
    if (points.current) points.current.rotation.y += spin * delta;
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={particlesVertex}
        fragmentShader={particlesFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}
