"use client";

import { useEffect } from "react";

/**
 * Loads the Theatre.js Studio editor in development when the URL contains
 * `?studio`. Studio is never part of the production page path: it is only
 * dynamically imported when this condition holds.
 */
export function TheatreStudio() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    if (!new URLSearchParams(window.location.search).has("studio")) return;

    let cancelled = false;
    (async () => {
      // Core (and our project) must be loaded before Studio initializes.
      await import("@/lib/theatre");
      const { default: studio } = await import("@theatre/studio");
      if (!cancelled) studio.initialize();
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
