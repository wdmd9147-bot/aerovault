"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import type { Group } from "three";

export type Orbit = {
  radius: number;
  /** Inclination [x, z] in radians. */
  tilt: [number, number];
  color: string;
  /** Angular speed of the orbiting marker (rad/s). */
  speed: number;
};

const DEFAULT_ORBITS: Orbit[] = [
  { radius: 3.2, tilt: [0.35, 0.1], color: "#7cc4ff", speed: 0.35 },
  { radius: 4.3, tilt: [-0.2, 0.45], color: "#ff8a4c", speed: 0.22 },
  { radius: 5.6, tilt: [0.12, -0.3], color: "#cfd8ff", speed: 0.14 },
];

/** Inclined orbital paths with glowing satellites travelling along them. */
export function OrbitRings({ orbits = DEFAULT_ORBITS }: { orbits?: Orbit[] }) {
  return (
    <group>
      {orbits.map((o, i) => (
        <OrbitPath key={i} {...o} phase={i * 2.1} />
      ))}
    </group>
  );
}

function OrbitPath({ radius, tilt, color, speed, phase }: Orbit & { phase: number }) {
  const marker = useRef<Group>(null);
  const points = useMemo(
    () =>
      Array.from({ length: 129 }, (_, i) => {
        const a = (i / 128) * Math.PI * 2;
        return [Math.cos(a) * radius, 0, Math.sin(a) * radius] as [number, number, number];
      }),
    [radius],
  );

  useFrame((state) => {
    if (!marker.current) return;
    const a = state.clock.elapsedTime * speed + phase;
    marker.current.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
  });

  return (
    <group rotation={[tilt[0], 0, tilt[1]]}>
      <Line points={points} color={color} lineWidth={1} transparent opacity={0.28} />
      <group ref={marker}>
        <mesh>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <pointLight color={color} intensity={0.6} distance={2} />
      </group>
    </group>
  );
}
