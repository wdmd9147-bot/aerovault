"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Tracks whether an element is near the viewport. Use it to pause off-screen
 * canvases: `<Scene frameloop={inView ? "always" : "never"} />`.
 */
export function useInView<T extends Element>(rootMargin = "200px") {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);

  return [ref, inView] as const;
}
