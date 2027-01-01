"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useRef,
  useState,
} from "react";
import { ru } from "@/content/ru";
import type { CmPos } from "@/lib/stage";

interface DraggableProps {
  pos: CmPos;
  k: number;
  label: string;
  onMove: (pos: CmPos) => void;
  children: (dragging: boolean) => ReactNode;
}

/** Двигает объект мышью, пальцем или стрелками (1 см). Размер не меняется никогда. */
export function Draggable({ pos, k, label, onMove, children }: DraggableProps) {
  const start = useRef<{
    id: number;
    px: number;
    py: number;
    pos: CmPos;
  } | null>(null);
  const [dragging, setDragging] = useState(false);

  const down = (e: PointerEvent<SVGGElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { id: e.pointerId, px: e.clientX, py: e.clientY, pos };
  };
  const move = (e: PointerEvent<SVGGElement>) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.px;
    const dy = e.clientY - s.py;
    if (!dragging && Math.hypot(dx, dy) < 4) return;
    setDragging(true);
    onMove({ x: s.pos.x + dx / k, y: s.pos.y - dy / k });
  };
  const up = () => {
    start.current = null;
    setDragging(false);
  };
  const key = (e: KeyboardEvent<SVGGElement>) => {
    const step: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    };
    const d = step[e.key];
    if (!d) return;
    e.preventDefault();
    onMove({ x: Math.round(pos.x) + d[0], y: Math.round(pos.y) + d[1] });
  };

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${label}. ${ru.fit.moveHint}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
      style={{ touchAction: "none", cursor: dragging ? "grabbing" : "grab" }}
      className="outline-none [&:focus-visible_.focus-box]:opacity-100"
    >
      {children(dragging)}
    </g>
  );
}
