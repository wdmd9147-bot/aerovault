"use client";

/**
 * Client-only entry points for WebGL scenes. three.js needs `window`, so
 * scenes are code-split and never server-rendered. Import 3D scenes into
 * pages from here, not from ./scenes directly.
 */
import dynamic from "next/dynamic";

export const ExperienceScene = dynamic(() => import("./scenes/ExperienceScene"), { ssr: false });

export const ShowcaseScene = dynamic(() => import("./scenes/ShowcaseScene"), { ssr: false });

/** Fixed full-viewport background scene the page scrolls through. */
export function Experience({ storySelector = "#story" }: { storySelector?: string }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <ExperienceScene storySelector={storySelector} />
    </div>
  );
}
