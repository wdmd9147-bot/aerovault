"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { ScrollTrigger } from "@/lib/gsap";
import { scrollState } from "@/lib/scroll-state";

/**
 * Maps scroll through a DOM section (e.g. `#story`) to `scrollState.story`
 * and pauses the render loop while that section is off-screen, so a fixed
 * background canvas costs nothing once the user has scrolled past it.
 */
export function ScrollStoryTracker({ selector }: { selector: string }) {
  const setFrameloop = useThree((s) => s.setFrameloop);

  useEffect(() => {
    const el = document.querySelector(selector);
    if (!el) return;

    const progress = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        scrollState.story = self.progress;
      },
    });
    const visibility = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => setFrameloop(self.isActive ? "always" : "never"),
    });

    return () => {
      progress.kill();
      visibility.kill();
      setFrameloop("always");
    };
  }, [selector, setFrameloop]);

  return null;
}
