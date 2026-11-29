"use client";

import { useEffect, useMemo, useRef } from "react";
import type { ISheet, ISheetObject } from "@theatre/core";

type CompoundProps = Parameters<ISheet["object"]>[1];

/**
 * Registers a Theatre.js object on a sheet and returns a ref holding its live
 * values. Read `ref.current` inside `useFrame` — value changes (from Studio or
 * a playing sequence) never cause React re-renders.
 *
 * `props` must be a stable object (define it at module scope).
 */
export function useTheatreObject<Props extends CompoundProps>(
  sheet: ISheet,
  key: string,
  props: Props,
) {
  const object = useMemo(
    () => sheet.object(key, props, { reconfigure: true }) as ISheetObject<Props>,
    [sheet, key, props],
  );
  const values = useRef(object.value);

  useEffect(() => {
    values.current = object.value;
    return object.onValuesChange((v) => {
      values.current = v;
    });
  }, [object]);

  return values;
}
