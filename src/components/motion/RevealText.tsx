"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

export type RevealTextProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** "scroll": play when entering the viewport. "load": play on mount. */
  trigger?: "scroll" | "load";
  /** Split granularity. Lines are masked for a clean editorial reveal. */
  by?: "lines" | "words" | "chars";
  delay?: number;
  stagger?: number;
};

/**
 * Masked, staggered text reveal powered by GSAP SplitText. Re-splits on
 * resize / font load (autoSplit) and is skipped under reduced motion.
 */
export function RevealText({
  children,
  as: Tag = "div",
  className,
  trigger = "scroll",
  by = "lines",
  delay = 0,
  stagger,
}: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(el, {
          type: by === "chars" ? "words,chars" : by === "words" ? "words" : "lines",
          mask: by === "chars" ? "words" : by,
          autoSplit: true,
          onSplit(self) {
            const targets = by === "chars" ? self.chars : by === "words" ? self.words : self.lines;
            return gsap.from(targets, {
              yPercent: 110,
              rotate: 2,
              opacity: 0,
              duration: 1.2,
              ease: "expo.out",
              stagger: stagger ?? (by === "chars" ? 0.02 : by === "words" ? 0.05 : 0.1),
              delay,
              scrollTrigger: trigger === "scroll" ? { trigger: el, start: "top 85%", once: true } : undefined,
            });
          },
        });
        el.style.visibility = "visible";
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className} data-reveal="">
      {children}
    </Tag>
  );
}
