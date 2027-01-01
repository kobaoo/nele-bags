"use client";

import { useEffect, useRef, useState } from "react";

/** Точка и кольцо. Кольцо растёт над элементами с data-cursor="подпись". */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState("");
  const [light, setLight] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setEnabled(mq.matches && !calm.matches);
    sync();
    mq.addEventListener("change", sync);
    calm.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      calm.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const html = document.documentElement;
    let x = 0;
    let y = 0;
    let rx = 0;
    let ry = 0;
    let frame = 0;
    const tick = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      if (ring.current)
        ring.current.style.transform = `translate(${rx}px, ${ry}px)`;
      frame =
        Math.abs(x - rx) + Math.abs(y - ry) > 0.2
          ? requestAnimationFrame(tick)
          : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!html.classList.contains("has-cursor")) {
        html.classList.add("has-cursor");
        rx = e.clientX;
        ry = e.clientY;
      }
      x = e.clientX;
      y = e.clientY;
      if (dot.current)
        dot.current.style.transform = `translate(${x}px, ${y}px)`;
      if (!frame) frame = requestAnimationFrame(tick);
      const target = e.target instanceof Element ? e.target : null;
      setLabel(
        target?.closest("[data-cursor]")?.getAttribute("data-cursor") ?? "",
      );
      // На кобальте кобальтовый курсор не виден: там он молочный.
      const surface = target?.closest(
        ".on-accent, .btn, .bg-accent, .bg-paper, .btn-paper",
      );
      setLight(
        Boolean(
          surface?.matches(
            ".on-accent, .bg-accent, .btn-primary, .btn-ghost:hover",
          ),
        ),
      );
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
      html.classList.remove("has-cursor");
    };
  }, [enabled]);

  // Открытый dialog ложится поверх всего. Поднимаем курсор в top layer над ним.
  useEffect(() => {
    const el = root.current;
    if (!enabled || !el || !("showPopover" in el)) return;
    const raise = () => {
      if (el.matches(":popover-open")) el.hidePopover();
      el.showPopover();
    };
    raise();
    const watch = new MutationObserver((list) => {
      if (
        list.some(
          (m) =>
            m.target instanceof HTMLDialogElement &&
            m.target.hasAttribute("open"),
        )
      )
        raise();
    });
    watch.observe(document.body, {
      subtree: true,
      attributeFilter: ["open"],
    });
    return () => watch.disconnect();
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={root} aria-hidden popover="manual" className="cursor z-[100]">
      <div ref={ring} className="absolute left-0 top-0">
        <div
          className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] text-paper transition-[width,height,background-color,border-color] duration-300 ${light && !label ? "border-paper" : "border-accent"} ${label ? "h-24 w-24 bg-accent" : "h-9 w-9"}`}
        >
          <span className="text-[13px] font-bold">{label}</span>
        </div>
      </div>
      <div ref={dot} className="absolute left-0 top-0">
        <div
          className={`h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full outline outline-1 transition-opacity ${light ? "bg-paper outline-accent/70" : "bg-accent outline-paper/70"} ${label ? "opacity-0" : ""}`}
        />
      </div>
    </div>
  );
}
