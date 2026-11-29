"use client";

import { Suspense, useState, type ReactNode } from "react";
import { Canvas, type CanvasProps } from "@react-three/fiber";
import { PerformanceMonitor, Preload } from "@react-three/drei";

export type SceneProps = Omit<CanvasProps, "children" | "camera"> & {
  children: ReactNode;
  /** Default perspective camera settings. */
  camera?: { position?: [number, number, number]; fov?: number; near?: number; far?: number };
  /** Upper bound for device pixel ratio. PerformanceMonitor lowers it under load. */
  maxDpr?: number;
};

/**
 * Base <Canvas> for every 3D view. Tuned for premium visuals with adaptive
 * performance: postprocessing-friendly GL settings, adaptive DPR via
 * PerformanceMonitor, Suspense for async assets and asset preloading.
 */
export function Scene({ children, maxDpr = 2, gl, camera, ...props }: SceneProps) {
  const [dpr, setDpr] = useState(Math.min(1.5, maxDpr));

  return (
    <Canvas
      dpr={[1, dpr]}
      gl={{
        antialias: false, // SMAA / multisampling handled by the effect composer
        powerPreference: "high-performance",
        alpha: false,
        stencil: false,
        ...(typeof gl === "object" ? gl : {}),
      }}
      camera={{ fov: 35, near: 0.1, far: 200, position: [0, 0, 8], ...camera }}
      {...props}
    >
      <PerformanceMonitor
        onIncline={() => setDpr(maxDpr)}
        onDecline={() => setDpr(1)}
        flipflops={3}
        onFallback={() => setDpr(1)}
      />
      <Suspense fallback={null}>
        {children}
        <Preload all />
      </Suspense>
    </Canvas>
  );
}
