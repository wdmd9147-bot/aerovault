"use client";

import { useSyncExternalStore } from "react";

/** SSR-safe media query subscription. Returns `serverValue` during SSR. */
export function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export const usePrefersReducedMotion = () =>
  useMediaQuery("(prefers-reduced-motion: reduce)");

/** Coarse pointer or narrow viewport: use lighter 3D settings. */
export const useIsMobile = () =>
  useMediaQuery("(max-width: 767px), (pointer: coarse)");
