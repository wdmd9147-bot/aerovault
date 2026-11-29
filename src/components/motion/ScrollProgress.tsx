"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** Hairline page-progress indicator scrubbed by ScrollTrigger. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.fromTo(
      ref.current,
      { scaleX: 0 },
      { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } },
    );
  });

  return (
    <div
      ref={ref}
      aria-hidden
      className="fixed inset-x-0 top-0 z-50 h-px origin-left bg-gradient-to-r from-accent via-white to-thrust"
    />
  );
}
