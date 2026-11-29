/**
 * Single entry point for GSAP. Import gsap, ScrollTrigger, SplitText and
 * useGSAP from here (never straight from "gsap") so plugins register once.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 1 });
}

/** Signature easing curves, reused across UI and camera motion. */
export const EASE = {
  out: "expo.out",
  inOut: "expo.inOut",
  soft: "power3.out",
} as const;

export { gsap, ScrollTrigger, SplitText, useGSAP };
