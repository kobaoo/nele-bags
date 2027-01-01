"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** Число, которое пружинит к новому значению. immediate — при перетаскивании. */
export function useSprung(target: number, immediate = false): number {
  const calm = useReducedMotion();
  const [value, setValue] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    if (immediate || calm) {
      current.current = target;
      setValue(target);
      return;
    }
    if (current.current === target) return;
    const controls = animate(current.current, target, {
      type: "spring",
      stiffness: 190,
      damping: 19,
      onUpdate: (v) => {
        current.current = v;
        setValue(v);
      },
      onComplete: () => {
        // Точность важнее красоты: в покое размер ровно тот, что задан.
        current.current = target;
        setValue(target);
      },
    });
    return () => controls.stop();
  }, [target, immediate, calm]);

  return immediate || calm ? target : value;
}
