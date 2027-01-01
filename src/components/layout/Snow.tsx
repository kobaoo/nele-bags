"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useTheme } from "@/store/theme";

/** Там, где человек меряет, режет фото или заполняет форму, снег мешает. */
const QUIET = ["/fit", "/studio", "/checkout"];

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
}

export function Snow() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const on =
    useTheme((s) => s.theme === "newyear") &&
    !QUIET.some((p) => pathname.startsWith(p));

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!on || !el || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let flakes: Flake[] = [];
    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      const widthChanged = w !== window.innerWidth;
      w = window.innerWidth;
      h = window.innerHeight;
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.scale(dpr, dpr);
      // На телефоне высота меняется от адресной строки: снег не пересыпаем.
      if (!widthChanged) return;
      flakes = Array.from(
        { length: Math.round(Math.min(90, 24 + w / 22)) },
        () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1 + Math.random() ** 2 * 3.4,
          speed: 16 + Math.random() * 26,
          phase: Math.random() * Math.PI * 2,
        }),
      );
    };
    resize();
    window.addEventListener("resize", resize);

    let frame = 0;
    let last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fff";
      for (const f of flakes) {
        f.y += f.speed * (0.6 + f.r / 4) * dt;
        if (f.y > h + 6) {
          f.y = -6;
          f.x = Math.random() * w;
        }
        ctx.globalAlpha = 0.45 + f.r / 9;
        ctx.beginPath();
        ctx.arc(
          f.x + Math.sin(now / 1700 + f.phase) * 14,
          f.y,
          f.r,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [on]);

  if (!on) return null;
  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}
