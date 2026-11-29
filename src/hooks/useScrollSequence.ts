"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { val, type ISheet } from "@theatre/core";
import { scrollState } from "@/lib/scroll-state";

/**
 * Scrubs a Theatre.js sheet's sequence with scroll, so keyframes authored in
 * Studio play back as the user scrolls. Call inside a <Canvas>.
 */
export function useScrollSequence(sheet: ISheet, getProgress = () => scrollState.progress) {
  const sequence = useRef(sheet.sequence);
  useEffect(() => {
    sequence.current = sheet.sequence;
  }, [sheet]);

  useFrame(() => {
    const seq = sequence.current;
    seq.position = getProgress() * val(seq.pointer.length);
  });
}
