"use client";

import { motion, useReducedMotion, useSpring } from "motion/react";
import Link from "next/link";
import type { PointerEvent, ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  href?: string;
  onClick?: () => void;
}

/** CTA, который слегка тянется к курсору. */
export function MagneticButton({
  children,
  className = "",
  href,
  onClick,
}: Props) {
  const calm = useReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 16 });
  const y = useSpring(0, { stiffness: 220, damping: 16 });

  const move = (e: PointerEvent<HTMLElement>) => {
    if (calm || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.22);
    y.set((e.clientY - r.top - r.height / 2) * 0.32);
  };
  const leave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      style={{ x, y }}
      className="inline-block"
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {href ? (
        <Link href={href} className={`btn ${className}`}>
          {children}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={`btn ${className}`}>
          {children}
        </button>
      )}
    </motion.span>
  );
}
