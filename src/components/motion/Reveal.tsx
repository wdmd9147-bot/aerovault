"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Animate direct children one after another instead of the wrapper. */
  stagger?: number;
  y?: number;
  delay?: number;
  /** "scroll": play when entering the viewport. "load": play on mount (above the fold). */
  trigger?: "scroll" | "load";
};

/** Fade-and-rise on scroll for any block (or its children, staggered). */
export function Reveal({ children, className, stagger, y = 40, delay = 0, trigger = "scroll" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(stagger ? el.children : el, {
          y,
          opacity: 0,
          filter: "blur(8px)",
          duration: 1.2,
          ease: "expo.out",
          delay,
          stagger: stagger ?? 0,
          scrollTrigger: trigger === "scroll" ? { trigger: el, start: "top 85%", once: true } : undefined,
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
