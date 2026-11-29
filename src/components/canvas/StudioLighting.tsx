"use client";

import { Environment, Lightformer } from "@react-three/drei";

export type StudioLightingProps = {
  /** Multiplier for all direct lights. */
  intensity?: number;
  /** Cast real-time shadows from the key light. */
  shadows?: boolean;
  /** Key light colour (warm by default) and rim colour (cool by default). */
  keyColor?: string;
  rimColor?: string;
};

/**
 * Product-photography lighting rig: a procedural environment made of
 * Lightformers (crisp, realistic reflections with zero network requests)
 * plus a shadow-casting key light and a cool rim light.
 */
export function StudioLighting({
  intensity = 1,
  shadows = true,
  keyColor = "#fff2e0",
  rimColor = "#7cc4ff",
}: StudioLightingProps) {
  return (
    <>
      <ambientLight intensity={0.08 * intensity} />
      <directionalLight
        position={[4, 6, 3]}
        intensity={2.4 * intensity}
        color={keyColor}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />
      <spotLight
        position={[-6, 3, -4]}
        angle={0.5}
        penumbra={1}
        intensity={60 * intensity}
        color={rimColor}
      />

      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer form="circle" intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
          <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} />
          <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={2} />
          <Lightformer form="circle" intensity={2} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={8} />
          <Lightformer form="ring" color={rimColor} intensity={6} onUpdate={(self) => self.lookAt(0, 0, 0)} position={[10, 10, 0]} scale={10} />
        </group>
        <Lightformer form="rect" intensity={3} color={keyColor} position={[0, 4, 4]} scale={[10, 1, 1]} />
      </Environment>
    </>
  );
}
