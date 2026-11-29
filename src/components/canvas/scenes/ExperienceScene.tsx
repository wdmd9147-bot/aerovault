"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import type { Group } from "three";
import { Scene } from "../Scene";
import { Effects } from "../Effects";
import { CameraRig, type CameraKeyframe } from "../CameraRig";
import { ParticleField } from "../ParticleField";
import { Planet } from "../objects/Planet";
import { OrbitRings } from "../objects/OrbitRings";
import { Spacecraft } from "../objects/Spacecraft";
import { ScrollStoryTracker } from "../ScrollStoryTracker";
import { experienceSheet } from "@/lib/theatre";
import { scrollState } from "@/lib/scroll-state";
import { useScrollSequence } from "@/hooks/useScrollSequence";
import { useIsMobile } from "@/hooks/useMediaQuery";

const SUN: [number, number, number] = [-1, 0.35, 0.6];
const STATION: [number, number, number] = [3.4, 0.9, 1.6];

/** One shot per page chapter (hero → orbit → spacecraft → deep space). */
const CAMERA_PATH: CameraKeyframe[] = [
  { position: [-2.6, 0.6, 12.5], target: [-2.4, 0, 0] },
  { position: [8, 3.2, 8], target: [0.6, 0, 0] },
  { position: [5.2, 1.5, 3.6], target: STATION },
  { position: [-3, 5, 12], target: [0, 0, 0] },
  { position: [0, 1.5, 16], target: [0, 0.5, 0] },
];

const storyProgress = () => scrollState.story;

/**
 * Fixed, full-viewport background scene that the page scrolls through.
 * Mount once via <Experience /> (components/canvas/lazy.tsx). The camera and
 * Theatre sequence follow scroll progress through the `storySelector` element.
 */
export default function ExperienceScene({ storySelector = "#story" }: { storySelector?: string }) {
  const mobile = useIsMobile();

  return (
    <Scene
      maxDpr={mobile ? 1.25 : 2}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
      camera={{ position: CAMERA_PATH[0].position, fov: 35 }}
    >
      <color attach="background" args={["#03040a"]} />
      <SceneContent mobile={mobile} />
      <ScrollStoryTracker selector={storySelector} />
      <CameraRig path={CAMERA_PATH} getProgress={storyProgress} />
      <Effects bloom={1.25} bloomThreshold={0.6} velocityAberration quality={mobile ? "low" : "high"} />
    </Scene>
  );
}

function SceneContent({ mobile }: { mobile: boolean }) {
  const craft = useRef<Group>(null);
  useScrollSequence(experienceSheet, storyProgress);

  useFrame((state, delta) => {
    if (!craft.current) return;
    craft.current.rotation.y += delta * 0.15;
    craft.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.3) * 0.15;
  });

  return (
    <>
      <ambientLight intensity={0.05} />
      {/* Reflection-only environment so metallic parts catch light in space */}
      <Environment resolution={64} frames={1} environmentIntensity={0.5}>
        <Lightformer form="rect" intensity={3} color="#fff1dc" position={[-6, 3, 4]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#d6e6ff" position={[6, -2, -4]} scale={[8, 3, 1]} />
      </Environment>
      <directionalLight position={[SUN[0] * 10, SUN[1] * 10, SUN[2] * 10]} intensity={3} color="#fff4e6" />

      {/* Sun: an HDR emitter that bloom turns into a lens glare */}
      <mesh position={[SUN[0] * 60, SUN[1] * 60, SUN[2] * 60]}>
        <sphereGeometry args={[1.6, 32, 32]} />
        <meshBasicMaterial color={[12, 9, 6]} toneMapped={false} />
      </mesh>

      <ParticleField count={mobile ? 2500 : 7000} radius={[18, 80]} size={1.6} drift={0.8} spin={0.004} warp seed={7} />
      <ParticleField
        count={mobile ? 1200 : 3500}
        distribution="disk"
        radius={[2.9, 6.5]}
        thickness={0.25}
        size={0.35}
        maxSize={5}
        colorA="#9fd0ff"
        colorB="#ffd2b0"
        drift={0.08}
        spin={0.05}
        seed={3}
      />

      <Planet radius={2.2} sunDirection={SUN} segments={mobile ? 64 : 128} />
      <OrbitRings />

      <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.4}>
        <group ref={craft} position={STATION} scale={0.32}>
          <Spacecraft finish="gold" thrust={0.35} />
        </group>
      </Float>
    </>
  );
}

