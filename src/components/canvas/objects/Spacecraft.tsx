"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { plumeFragment, plumeVertex } from "../shaders/plume";
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  DoubleSide,
  RepeatWrapping,
  SRGBColorSpace,
  Vector2,
  type Group,
  type ShaderMaterial,
  type MeshStandardMaterial,
} from "three";

export type SpacecraftFinish = "gold" | "titanium" | "stealth";

export type SpacecraftProps = ThreeElements["group"] & {
  finish?: SpacecraftFinish;
  /** Engine output, 0 → 1. */
  thrust?: number;
  /** Solar array deployment, 0 (stowed) → 1 (deployed). */
  deploy?: number;
};

const FINISHES: Record<SpacecraftFinish, { color: string; metalness: number; roughness: number }> = {
  gold: { color: "#d4a24c", metalness: 1, roughness: 0.22 },
  titanium: { color: "#b9bec6", metalness: 1, roughness: 0.32 },
  stealth: { color: "#1a1c22", metalness: 0.7, roughness: 0.45 },
};

/** Solar-cell grid texture generated on a canvas (no external assets). */
function useSolarTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#081a3a";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#5c7fb8";
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
    }
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    tex.wrapS = tex.wrapT = RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.anisotropy = 8;
    return tex;
  }, []);
}

/** Bell-shaped engine nozzle profile for LatheGeometry. */
const NOZZLE_PROFILE = Array.from({ length: 12 }, (_, i) => {
  const t = i / 11;
  return new Vector2(0.12 + Math.pow(t, 1.8) * 0.26, -t * 0.55);
});

/**
 * Procedural satellite / orbital module built from primitives with PBR
 * materials. Swap for a GLTF (`useGLTF`) when production art is ready —
 * the props API (finish / thrust / deploy) can stay the same.
 */
export function Spacecraft({ finish = "gold", thrust = 0.6, deploy = 1, ...props }: SpacecraftProps) {
  const solar = useSolarTexture();
  const plume = useRef<ShaderMaterial>(null);
  const plumeUniforms = useMemo(
    () => ({
      uColor: { value: new Color("#ff7a2e") },
      uCore: { value: new Color("#cfe4ff") },
      uIntensity: { value: 0 },
      uTime: { value: 0 },
    }),
    [],
  );
  const glow = useRef<MeshStandardMaterial>(null);
  const leftWing = useRef<Group>(null);
  const rightWing = useRef<Group>(null);
  const f = FINISHES[finish];

  useFrame((state, delta) => {
    const flicker = 0.85 + Math.sin(state.clock.elapsedTime * 40) * 0.08 + Math.sin(state.clock.elapsedTime * 13) * 0.07;
    if (plume.current) {
      plume.current.uniforms.uIntensity.value = thrust * flicker;
      plume.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
    if (glow.current) glow.current.emissiveIntensity = 2 + thrust * 10 * flicker;

    const k = 1 - Math.exp(-3 * delta);
    for (const [wing, dir] of [[leftWing.current, 1], [rightWing.current, -1]] as const) {
      if (!wing) continue;
      wing.scale.x += (Math.max(deploy, 0.05) - wing.scale.x) * k;
      wing.rotation.x += (dir * (1 - deploy) * 0.6 - wing.rotation.x) * k;
    }
  });

  return (
    <group {...props}>
      {/* Main bus wrapped in multi-layer insulation */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 0.5, 1.3, 8]} />
        <meshStandardMaterial color={f.color} metalness={f.metalness} roughness={f.roughness} flatShading />
      </mesh>
      {/* Machined rings */}
      {[0.66, -0.66].map((y) => (
        <mesh key={y} position-y={y} rotation-x={Math.PI / 2} castShadow>
          <torusGeometry args={[0.5, 0.035, 12, 48]} />
          <meshStandardMaterial color="#d9dde3" metalness={1} roughness={0.15} />
        </mesh>
      ))}
      {/* Payload deck */}
      <mesh position-y={0.8} castShadow>
        <cylinderGeometry args={[0.32, 0.45, 0.22, 32]} />
        <meshStandardMaterial color="#e8eaee" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* High-gain antenna dish */}
      <group position={[0, 1.08, 0]} rotation={[-0.35, 0, 0]}>
        <mesh castShadow rotation-x={Math.PI}>
          <sphereGeometry args={[0.55, 48, 16, 0, Math.PI * 2, 0, 0.55]} />
          <meshStandardMaterial color="#f3f4f6" metalness={0.2} roughness={0.35} side={DoubleSide} />
        </mesh>
        <mesh position-y={0.18}>
          <cylinderGeometry args={[0.015, 0.015, 0.38, 8]} />
          <meshStandardMaterial color="#9aa0a8" metalness={1} roughness={0.3} />
        </mesh>
        <mesh position-y={0.38}>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshStandardMaterial color="#9aa0a8" metalness={1} roughness={0.2} />
        </mesh>
      </group>

      {/* Solar arrays */}
      {([1, -1] as const).map((side) => (
        <group key={side} position-x={side * 0.5}>
          <mesh rotation-z={Math.PI / 2} position-x={side * 0.25} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.5, 8]} />
            <meshStandardMaterial color="#c9ced6" metalness={1} roughness={0.25} />
          </mesh>
          <group ref={side === 1 ? leftWing : rightWing} position-x={side * 0.5}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position-x={side * (0.42 + i * 0.86)} castShadow receiveShadow>
                <boxGeometry args={[0.8, 0.02, 0.62]} />
                <meshPhysicalMaterial
                  map={solar}
                  color="#ffffff"
                  metalness={0.3}
                  roughness={0.3}
                  clearcoat={0.6}
                  clearcoatRoughness={0.12}
                  envMapIntensity={0.55}
                />
              </mesh>
            ))}
          </group>
        </group>
      ))}

      {/* Main engine */}
      <group position-y={-0.68}>
        <mesh castShadow>
          <latheGeometry args={[NOZZLE_PROFILE, 48]} />
          <meshStandardMaterial color="#3a3d44" metalness={1} roughness={0.35} side={DoubleSide} />
        </mesh>
        <mesh position-y={-0.5} rotation-x={Math.PI / 2}>
          <circleGeometry args={[0.36, 32]} />
          <meshStandardMaterial ref={glow} color="#000" emissive="#ff7a2e" emissiveIntensity={6} side={DoubleSide} toneMapped={false} />
        </mesh>
        <mesh position-y={-1.15}>
          <cylinderGeometry args={[0.2, 0.36, 1.3, 32, 1, true]} />
          <shaderMaterial
            ref={plume}
            vertexShader={plumeVertex}
            fragmentShader={plumeFragment}
            uniforms={plumeUniforms}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            side={DoubleSide}
          />
        </mesh>
      </group>

      {/* RCS thruster quads */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.52, -0.45, Math.sin(a) * 0.52]} castShadow>
            <boxGeometry args={[0.08, 0.12, 0.08]} />
            <meshStandardMaterial color="#2b2e35" metalness={0.9} roughness={0.4} />
          </mesh>
        );
      })}
    </group>
  );
}
