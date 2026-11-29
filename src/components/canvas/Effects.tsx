"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  SMAA,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode, type ChromaticAberrationEffect } from "postprocessing";
import { Vector2 } from "three";
import { scrollState } from "@/lib/scroll-state";

export type EffectsProps = {
  /** Bloom strength (0 disables). */
  bloom?: number;
  bloomThreshold?: number;
  vignette?: boolean;
  /** Film grain. */
  grain?: boolean;
  /** Chromatic aberration that intensifies with scroll velocity. */
  velocityAberration?: boolean;
  /** "low" drops the costlier passes for mobile / weak GPUs. */
  quality?: "high" | "low";
};

/**
 * Cinematic post-processing stack. EffectComposer disables renderer tone
 * mapping, so ToneMapping (ACES) is applied here as the final grade.
 */
export function Effects({
  bloom = 1.1,
  bloomThreshold = 0.75,
  vignette = true,
  grain = true,
  velocityAberration = false,
  quality = "high",
}: EffectsProps) {
  const high = quality === "high";
  const caRef = useRef<ChromaticAberrationEffect>(null);
  const caOffset = useMemo(() => new Vector2(0, 0), []);

  useFrame((_, delta) => {
    const ca = caRef.current;
    if (!ca) return;
    const target = Math.min(Math.abs(scrollState.velocity) / 9000, 1) * 0.004;
    const k = 1 - Math.exp(-6 * delta);
    const next = ca.offset.x + (target - ca.offset.x) * k;
    ca.offset.set(next, next * 0.6);
  });

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {bloom > 0 ? (
        <Bloom
          intensity={bloom}
          luminanceThreshold={bloomThreshold}
          luminanceSmoothing={0.2}
          mipmapBlur
          radius={0.8}
        />
      ) : (
        <></>
      )}
      {high && velocityAberration ? (
        <ChromaticAberration ref={caRef} offset={caOffset} radialModulation modulationOffset={0.2} />
      ) : (
        <></>
      )}
      {vignette ? <Vignette offset={0.25} darkness={0.75} /> : <></>}
      {high && grain ? <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.35} /> : <></>}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      {high ? <SMAA /> : <></>}
    </EffectComposer>
  );
}
