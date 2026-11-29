"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { types } from "@theatre/core";
import { CatmullRomCurve3, MathUtils, Vector3, type PerspectiveCamera } from "three";
import { experienceSheet } from "@/lib/theatre";
import { scrollState } from "@/lib/scroll-state";
import { useTheatreObject } from "@/hooks/useTheatreObject";

export type CameraKeyframe = {
  position: [number, number, number];
  target: [number, number, number];
};

export type CameraRigProps = {
  /** Camera shots, evenly distributed over page scroll (0 → 1). */
  path: CameraKeyframe[];
  /** Override scroll progress source (defaults to page scroll). */
  getProgress?: () => number;
};

/** Live-tweakable in Theatre Studio (open the page with `?studio`). */
const RIG_PROPS = {
  fov: types.number(35, { range: [15, 80] }),
  damping: types.number(3, { range: [0.5, 12] }),
  parallax: types.number(0.35, { range: [0, 2] }),
  offset: { x: 0, y: 0, z: 0 },
};

const tmpPos = new Vector3();
const tmpTarget = new Vector3();

/**
 * Cinematic, scroll-driven camera. Shots are interpolated along smooth
 * Catmull-Rom splines (position and look-at target separately), eased with
 * frame-rate-independent damping, and layered with pointer parallax.
 */
export function CameraRig({ path, getProgress = () => scrollState.progress }: CameraRigProps) {
  const rig = useTheatreObject(experienceSheet, "Camera Rig", RIG_PROPS);

  const { positions, targets, lookAt } = useMemo(
    () => ({
      positions: new CatmullRomCurve3(path.map((k) => new Vector3(...k.position)), false, "centripetal"),
      targets: new CatmullRomCurve3(path.map((k) => new Vector3(...k.target)), false, "centripetal"),
      lookAt: new Vector3(...path[0].target),
    }),
    [path],
  );

  useFrame((state, delta) => {
    const camera = state.camera as PerspectiveCamera;
    const { fov, damping, parallax, offset } = rig.current;
    const t = MathUtils.clamp(getProgress(), 0, 1);

    positions.getPointAt(t, tmpPos);
    targets.getPointAt(t, tmpTarget);
    tmpPos.x += offset.x + state.pointer.x * parallax;
    tmpPos.y += offset.y + state.pointer.y * parallax * 0.6;
    tmpPos.z += offset.z;

    const k = 1 - Math.exp(-damping * Math.min(delta, 0.1));
    camera.position.lerp(tmpPos, k);
    lookAt.lerp(tmpTarget, k);
    camera.lookAt(lookAt);

    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = MathUtils.lerp(camera.fov, fov, k);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
