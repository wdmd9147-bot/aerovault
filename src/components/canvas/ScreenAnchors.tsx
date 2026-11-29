"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3, type Group } from "three";

const v = new Vector3();

export type ScreenAnchorsProps = {
  /** Local-space points, relative to wherever <ScreenAnchors> is mounted. */
  points: [number, number, number][];
  /**
   * Called every frame per point with canvas-relative CSS pixels.
   * `visible` is false when the point is behind the camera.
   */
  onProject: (index: number, x: number, y: number, visible: boolean) => void;
};

/**
 * Pins regular DOM elements (labels, hotspots, tooltips) to 3D points by
 * projecting them every frame. Pair with `pinElement` below to write the
 * transform straight to an element: no extra React roots, no re-renders, and
 * the elements stay in the normal DOM / accessibility tree.
 */
export function ScreenAnchors({ points, onProject }: ScreenAnchorsProps) {
  const group = useRef<Group>(null);

  useFrame(({ camera, size }) => {
    const g = group.current;
    if (!g) return;
    for (let i = 0; i < points.length; i++) {
      v.set(...points[i]).applyMatrix4(g.matrixWorld).project(camera);
      onProject(i, (v.x * 0.5 + 0.5) * size.width, (-v.y * 0.5 + 0.5) * size.height, v.z < 1);
    }
  });

  return <group ref={group} />;
}

/** Positions an absolutely placed element (top/left 0) at a projected point. */
export function pinElement(el: HTMLElement | null | undefined, x: number, y: number, visible: boolean) {
  if (!el) return;
  el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
  el.style.visibility = visible ? "visible" : "hidden";
}
