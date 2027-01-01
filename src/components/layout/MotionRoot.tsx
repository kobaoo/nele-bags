"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** Framer Motion уважает prefers-reduced-motion во всём приложении. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
