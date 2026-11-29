"use client";

import { ContactShadows, Float, MeshReflectorMaterial, PresentationControls } from "@react-three/drei";
import { types } from "@theatre/core";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import { Scene } from "../Scene";
import { Effects } from "../Effects";
import { StudioLighting } from "../StudioLighting";
import { pinElement, ScreenAnchors } from "../ScreenAnchors";
import { Spacecraft, type SpacecraftFinish } from "../objects/Spacecraft";
import { showcaseSheet } from "@/lib/theatre";
import { useTheatreObject } from "@/hooks/useTheatreObject";
import { useIsMobile } from "@/hooks/useMediaQuery";

export type Hotspot = {
  id: string;
  label: string;
  position: [number, number, number];
};

export type ShowcaseSceneProps = {
  finish: SpacecraftFinish;
  deploy: number;
  thrust: number;
  hotspots?: Hotspot[];
  activeHotspot?: string | null;
  onHotspot?: (id: string) => void;
  /** Pause rendering when off-screen. */
  active?: boolean;
};

const STAGE_PROPS = {
  autoSpin: types.number(0.12, { range: [0, 1] }),
};

/**
 * Interactive 3D product stage: drag-to-rotate presentation controls,
 * reflective floor, contact shadows, studio lighting and DOM hotspots
 * pinned to the model with <ScreenAnchors>.
 */
export default function ShowcaseScene({
  finish,
  deploy,
  thrust,
  hotspots = [],
  activeHotspot,
  onHotspot,
  active = true,
}: ShowcaseSceneProps) {
  const mobile = useIsMobile();
  const hotspotEls = useRef<(HTMLButtonElement | null)[]>([]);
  const points = useMemo(() => hotspots.map((h) => h.position), [hotspots]);

  return (
    <div className="relative h-full w-full">
      <Scene
        frameloop={active ? "always" : "never"}
        shadows="percentage"
        maxDpr={mobile ? 1.5 : 2}
        camera={{ position: [0, 0.4, 11], fov: 30 }}
      >
        <color attach="background" args={["#05060a"]} />
        <fog attach="fog" args={["#05060a", 9, 22]} />
        <StudioLighting />

        <PresentationControls
          global
          snap
          rotation={[0.08, -0.5, 0]}
          polar={[-0.25, 0.35]}
          azimuth={[-Math.PI, Math.PI]}
          damping={0.25}
        >
          <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.5} floatingRange={[-0.05, 0.1]}>
            <Stage>
              <Spacecraft finish={finish} deploy={deploy} thrust={thrust} rotation={[0, 0, 0.12]} />
              <ScreenAnchors
                points={points}
                onProject={(i, x, y, visible) => pinElement(hotspotEls.current[i], x, y, visible)}
              />
            </Stage>
          </Float>
        </PresentationControls>

        <ContactShadows
          position={[0, -2.08, 0]}
          opacity={0.7}
          scale={12}
          blur={2.6}
          far={4}
          resolution={512}
          color="#000"
        />
        <mesh rotation-x={-Math.PI / 2} position-y={-2.1}>
          <planeGeometry args={[40, 40]} />
          <MeshReflectorMaterial
            blur={[300, 80]}
            resolution={mobile ? 512 : 1024}
            mixBlur={1}
            mixStrength={30}
            roughness={1}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#07080c"
            metalness={0.6}
            mirror={0.6}
          />
        </mesh>

        <Effects bloom={0.9} bloomThreshold={0.9} grain={false} quality={mobile ? "low" : "high"} />
      </Scene>

      {hotspots.map((h, i) => (
        <button
          key={h.id}
          ref={(el) => {
            hotspotEls.current[i] = el;
          }}
          type="button"
          onClick={() => onHotspot?.(h.id)}
          aria-label={h.label}
          aria-pressed={activeHotspot === h.id}
          data-active={activeHotspot === h.id}
          className="hotspot invisible"
        />
      ))}
    </div>
  );
}

/** Slow idle spin, tunable in Theatre Studio ("Showcase" → "Stage"). */
function Stage({ children }: { children: React.ReactNode }) {
  const group = useRef<Group>(null);
  const stage = useTheatreObject(showcaseSheet, "Stage", STAGE_PROPS);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += stage.current.autoSpin * delta;
  });
  return (
    <group ref={group} position-y={0.35} scale={0.85}>
      {children}
    </group>
  );
}
