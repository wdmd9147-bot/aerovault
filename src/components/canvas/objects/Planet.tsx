"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { AdditiveBlending, BackSide, Color, Vector3, type Mesh, type ShaderMaterial } from "three";
import {
  atmosphereFragment,
  atmosphereVertex,
  planetFragment,
  planetVertex,
} from "../shaders/planet";

export type PlanetProps = ThreeElements["group"] & {
  radius?: number;
  /** World-space direction towards the sun. */
  sunDirection?: [number, number, number];
  rotationSpeed?: number;
  /** Lower geometry detail on mobile. */
  segments?: number;
};

/** Fully procedural shader planet with an additive atmosphere shell. */
export function Planet({
  radius = 2,
  sunDirection = [-1, 0.35, 0.6],
  rotationSpeed = 0.03,
  segments = 128,
  ...props
}: PlanetProps) {
  const surface = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);
  const [sx, sy, sz] = sunDirection;

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uLightDir: { value: new Vector3(sx, sy, sz).normalize() },
      uDeep: { value: new Color("#020a1f") },
      uShallow: { value: new Color("#0b3a6b") },
      uLand: { value: new Color("#3d4a3a") },
      uCity: { value: new Color("#ffb46b") },
      uAtmosphere: { value: new Color("#5fb4ff") },
    }),
    [sx, sy, sz],
  );

  const atmosphereUniforms = useMemo(
    () => ({
      uColor: { value: new Color("#4aa8ff") },
      uLightDir: { value: new Vector3(sx, sy, sz).normalize() },
      uIntensity: { value: 2.2 },
    }),
    [sx, sy, sz],
  );

  useFrame((state, delta) => {
    if (material.current) material.current.uniforms.uTime.value = state.clock.elapsedTime;
    if (surface.current) surface.current.rotation.y += rotationSpeed * delta;
  });

  return (
    <group {...props}>
      <mesh ref={surface} rotation={[0.25, 0, 0.08]}>
        <sphereGeometry args={[radius, segments, segments]} />
        <shaderMaterial
          ref={material}
          vertexShader={planetVertex}
          fragmentShader={planetFragment}
          uniforms={uniforms}
        />
      </mesh>
      <mesh scale={1.07}>
        <sphereGeometry args={[radius, segments / 2, segments / 2]} />
        <shaderMaterial
          vertexShader={atmosphereVertex}
          fragmentShader={atmosphereFragment}
          uniforms={atmosphereUniforms}
          transparent
          side={BackSide}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
