"use client";

import { Eraser, Hand, Lasso, Paintbrush, Redo2, Undo2 } from "lucide-react";
import {
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Chip } from "@/components/ui/Chip";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { ru } from "@/content/ru";
import type { CutoutClient } from "@/lib/cutoutClient";
import { ctx2d, newCanvas } from "@/lib/image";
import { alphaToCanvas, composite, readAlpha } from "@/lib/maskCanvas";
import { clamp, type Point } from "@/lib/scale";

const t = ru.cutout;
const HISTORY = 30;
type Tool = "erase" | "restore" | "lasso" | "pan";
type Backdrop = "checker" | "white" | "accent" | "black";

interface Patch {
  x: number;
  y: number;
  before: ImageData;
  after: ImageData;
}
interface View {
  scale: number;
  x: number;
  y: number;
}
interface Stroke {
  last: Point;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  moved: number;
}

const toolIcons = {
  erase: Eraser,
  restore: Paintbrush,
  lasso: Lasso,
  pan: Hand,
};
const backdrops: Record<Backdrop, string> = {
  checker: "checker",
  white: "bg-white",
  accent: "bg-accent",
  black: "bg-black",
};

interface BrushRefineProps {
  base: HTMLCanvasElement;
  /** Канвас-маска: правится на месте. */
  mask: HTMLCanvasElement;
  client: CutoutClient;
  onBack: () => void;
  onDone: (refined: HTMLCanvasElement) => void;
}

export function BrushRefine({
  base,
  mask,
  client,
  onBack,
  onDone,
}: BrushRefineProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);
  const work = useRef<HTMLCanvasElement | null>(null);
  const before = useRef<HTMLCanvasElement | null>(null);
  const refined = useRef<HTMLCanvasElement | null>(null);
  const view = useRef<View>({ scale: 1, x: 0, y: 0 });
  const pointers = useRef(new Map<number, Point>());
  const pinch = useRef<{ dist: number; mid: Point } | null>(null);
  const stroke = useRef<Stroke | null>(null);
  const lasso = useRef<Point[]>([]);
  const hover = useRef<Point | null>(null);
  const undo = useRef<Patch[]>([]);
  const redo = useRef<Patch[]>([]);
  const frame = useRef(0);

  const [tool, setTool] = useState<Tool>("erase");
  const [size, setSize] = useState(60);
  const [soft, setSoft] = useState(30);
  const [feather, setFeather] = useState(1);
  const [halo, setHalo] = useState(0);
  const [backdrop, setBackdrop] = useState<Backdrop>("checker");
  const [version, setVersion] = useState(0);
  const [lassoCount, setLassoCount] = useState(0);
  const [finishing, setFinishing] = useState(false);

  const paint = useCallback(() => {
    frame.current = 0;
    const c = screen.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    const ctx = ctx2d(c);
    const v = view.current;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(dpr * v.scale, 0, 0, dpr * v.scale, dpr * v.x, dpr * v.y);
    if (tool === "restore") {
      // Призрак исходного фото, чтобы было видно, что возвращать.
      ctx.globalAlpha = 0.28;
      ctx.drawImage(base, 0, 0);
      ctx.globalAlpha = 1;
    }
    work.current ??= newCanvas(base.width, base.height);
    ctx.drawImage(composite(base, refined.current ?? mask, work.current), 0, 0);

    const pts = lasso.current;
    if (pts.length) {
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.lineWidth = 2.5 / v.scale;
      ctx.strokeStyle = "#0047AB";
      ctx.stroke();
      ctx.setLineDash([6 / v.scale, 5 / v.scale]);
      ctx.strokeStyle = "#F5F3EF";
      ctx.stroke();
      ctx.setLineDash([]);
      const first = pts[0]!;
      ctx.beginPath();
      ctx.arc(first.x, first.y, 7 / v.scale, 0, Math.PI * 2);
      ctx.fillStyle = "#0047AB";
      ctx.fill();
    }
    if (hover.current && (tool === "erase" || tool === "restore")) {
      ctx.beginPath();
      ctx.arc(
        hover.current.x,
        hover.current.y,
        size / 2 / v.scale,
        0,
        Math.PI * 2,
      );
      ctx.lineWidth = 1.5 / v.scale;
      ctx.strokeStyle = backdrop === "accent" ? "#F5F3EF" : "#0047AB";
      ctx.stroke();
    }
  }, [backdrop, base, mask, size, tool]);

  const schedule = useCallback(() => {
    if (!frame.current) frame.current = requestAnimationFrame(paint);
  }, [paint]);

  const fitView = useCallback(() => {
    const el = wrap.current;
    if (!el) return;
    const s =
      Math.min(el.clientWidth / base.width, el.clientHeight / base.height) *
      0.94;
    view.current = {
      scale: s,
      x: (el.clientWidth - base.width * s) / 2,
      y: (el.clientHeight - base.height * s) / 2,
    };
    schedule();
  }, [base, schedule]);

  // Последние версии функций для подписок, которым не нужно пересоздаваться.
  const latest = useRef({ schedule, fitView });
  useEffect(() => {
    latest.current = { schedule, fitView };
    schedule();
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [schedule, fitView]);

  const zoomAt = useCallback((p: Point, factor: number) => {
    const v = view.current;
    const scale = clamp(v.scale * factor, 0.05, 12);
    const f = scale / v.scale;
    view.current = {
      scale,
      x: p.x - (p.x - v.x) * f,
      y: p.y - (p.y - v.y) * f,
    };
    latest.current.schedule();
  }, []);

  useEffect(() => {
    const el = wrap.current;
    const c = screen.current;
    if (!el || !c) return;
    const ro = new ResizeObserver(() => {
      const dpr = window.devicePixelRatio || 1;
      c.width = el.clientWidth * dpr;
      c.height = el.clientHeight * dpr;
      latest.current.fitView();
    });
    ro.observe(el);
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(
        { x: e.clientX - r.left, y: e.clientY - r.top },
        Math.exp(-e.deltaY * 0.0015),
      );
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener("wheel", wheel);
    };
  }, [zoomAt]);

  // Ореол и сглаживание считаются в воркере и только для показа: сама маска остаётся чистой.
  const refine = useCallback(async () => {
    if (!halo && !feather) return null;
    const { width, height } = mask;
    return alphaToCanvas(
      await client.run({
        op: "refine",
        alpha: readAlpha(mask),
        width,
        height,
        halo,
        feather,
      }),
    );
  }, [client, feather, halo, mask]);

  useEffect(() => {
    let stale = false;
    const timer = setTimeout(() => {
      refine()
        .then((c) => {
          if (stale || stroke.current) return;
          refined.current = c;
          latest.current.schedule();
        })
        .catch(() => undefined);
    }, 180);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [refine, version]);

  const toImage = (p: Point): Point => {
    const v = view.current;
    return { x: (p.x - v.x) / v.scale, y: (p.y - v.y) / v.scale };
  };
  const local = (e: PointerEvent): Point => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const dab = (from: Point, to: Point) => {
    const s = stroke.current;
    if (!s) return;
    const r = size / 2 / view.current.scale;
    const ctx = ctx2d(mask);
    ctx.globalCompositeOperation =
      tool === "erase" ? "destination-out" : "source-over";
    const len = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.ceil(len / Math.max(0.5, r * 0.25)));
    for (let i = 1; i <= steps; i++) {
      const x = from.x + ((to.x - from.x) * i) / steps;
      const y = from.y + ((to.y - from.y) * i) / steps;
      const g = ctx.createRadialGradient(
        x,
        y,
        r * (1 - soft / 100) * 0.98,
        x,
        y,
        r,
      );
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    s.minX = Math.min(s.minX, from.x - r, to.x - r);
    s.minY = Math.min(s.minY, from.y - r, to.y - r);
    s.maxX = Math.max(s.maxX, from.x + r, to.x + r);
    s.maxY = Math.max(s.maxY, from.y + r, to.y + r);
  };

  const snapshot = () => {
    before.current ??= newCanvas(mask.width, mask.height);
    const ctx = ctx2d(before.current);
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(mask, 0, 0);
  };
  const commit = (minX: number, minY: number, maxX: number, maxY: number) => {
    if (!before.current) return;
    const x = clamp(Math.floor(minX), 0, mask.width - 1);
    const y = clamp(Math.floor(minY), 0, mask.height - 1);
    const w = clamp(Math.ceil(maxX), x + 1, mask.width) - x;
    const h = clamp(Math.ceil(maxY), y + 1, mask.height) - y;
    undo.current.push({
      x,
      y,
      before: ctx2d(before.current).getImageData(x, y, w, h),
      after: ctx2d(mask).getImageData(x, y, w, h),
    });
    if (undo.current.length > HISTORY) undo.current.shift();
    redo.current = [];
    setVersion((v) => v + 1);
  };
  const cancelStroke = () => {
    if (stroke.current && before.current) {
      const ctx = ctx2d(mask);
      ctx.globalCompositeOperation = "copy";
      ctx.drawImage(before.current, 0, 0);
      ctx.globalCompositeOperation = "source-over";
    }
    stroke.current = null;
  };

  const travel = useCallback(
    (dir: "undo" | "redo") => {
      const [from, to] =
        dir === "undo"
          ? [undo.current, redo.current]
          : [redo.current, undo.current];
      const p = from.pop();
      if (!p) return;
      ctx2d(mask).putImageData(dir === "undo" ? p.before : p.after, p.x, p.y);
      to.push(p);
      refined.current = null;
      latest.current.schedule();
      setVersion((v) => v + 1);
    },
    [mask],
  );
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.code !== "KeyZ") return;
      e.preventDefault();
      travel(e.shiftKey ? "redo" : "undo");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [travel]);

  const resetLasso = () => {
    lasso.current = [];
    setLassoCount(0);
    schedule();
  };
  const closeLasso = () => {
    const pts = lasso.current;
    if (pts.length >= 3) {
      snapshot();
      refined.current = null;
      const ctx = ctx2d(mask);
      ctx.globalCompositeOperation = "destination-in";
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      commit(0, 0, mask.width, mask.height);
    }
    resetLasso();
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = local(e);
    pointers.current.set(e.pointerId, p);
    if (pointers.current.size === 2) {
      cancelStroke();
      const [a, b] = [...pointers.current.values()] as [Point, Point];
      pinch.current = {
        dist: Math.hypot(a.x - b.x, a.y - b.y),
        mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      };
      return;
    }
    if (pointers.current.size > 2 || tool === "pan") return;
    const at = toImage(p);
    stroke.current = {
      last: at,
      minX: at.x,
      minY: at.y,
      maxX: at.x,
      maxY: at.y,
      moved: 0,
    };
    if (tool === "lasso") {
      const first = lasso.current[0];
      if (
        first &&
        lasso.current.length >= 3 &&
        Math.hypot(first.x - at.x, first.y - at.y) * view.current.scale < 18
      ) {
        stroke.current = null;
        closeLasso();
        return;
      }
      lasso.current.push(at);
      setLassoCount(lasso.current.length);
    } else {
      snapshot();
      refined.current = null;
      dab(at, at);
    }
    schedule();
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const p = local(e);
    hover.current = e.pointerType === "mouse" ? toImage(p) : null;
    const prev = pointers.current.get(e.pointerId);
    if (!prev) {
      schedule();
      return;
    }
    pointers.current.set(e.pointerId, p);
    if (pinch.current && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()] as [Point, Point];
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      view.current.x += mid.x - pinch.current.mid.x;
      view.current.y += mid.y - pinch.current.mid.y;
      zoomAt(mid, dist / Math.max(1, pinch.current.dist));
      pinch.current = { dist, mid };
      return;
    }
    if (tool === "pan") {
      view.current.x += p.x - prev.x;
      view.current.y += p.y - prev.y;
      schedule();
      return;
    }
    const s = stroke.current;
    if (!s) return;
    const at = toImage(p);
    const step =
      Math.hypot(at.x - s.last.x, at.y - s.last.y) * view.current.scale;
    if (tool === "lasso") {
      if (step < 4) return;
      lasso.current.push(at);
    } else {
      dab(s.last, at);
    }
    s.moved += step;
    s.last = at;
    schedule();
  };

  const up = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    const s = stroke.current;
    stroke.current = null;
    if (!s) return;
    if (tool === "lasso") {
      // Обвёл одним движением — замыкаем; отдельные тапы копят вершины многоугольника.
      if (s.moved > 60) closeLasso();
      else setLassoCount(lasso.current.length);
      return;
    }
    commit(s.minX, s.minY, s.maxX, s.maxY);
  };

  const finish = async () => {
    setFinishing(true);
    try {
      onDone((await refine()) ?? mask);
    } catch {
      onDone(mask);
    } finally {
      setFinishing(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div>
        <div
          ref={wrap}
          className={`relative h-[46dvh] touch-none overflow-hidden lg:h-[66dvh] ${backdrops[backdrop]} ${tool === "pan" ? "cursor-grab" : "cursor-crosshair"}`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onPointerLeave={() => {
            hover.current = null;
            schedule();
          }}
        >
          <canvas ref={screen} className="absolute inset-0 h-full w-full" />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Chip
            active={false}
            disabled={undo.current.length === 0}
            onClick={() => travel("undo")}
          >
            <Undo2 size={17} /> {t.undo}
          </Chip>
          <Chip
            active={false}
            disabled={redo.current.length === 0}
            onClick={() => travel("redo")}
          >
            <Redo2 size={17} /> {t.redo}
          </Chip>
          <Chip active={false} onClick={fitView}>
            {t.fitView}
          </Chip>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-4 gap-1.5">
          {(Object.keys(toolIcons) as Tool[]).map((id) => {
            const Icon = toolIcons[id];
            return (
              <button
                key={id}
                type="button"
                aria-pressed={tool === id}
                onClick={() => {
                  resetLasso();
                  setTool(id);
                }}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 border text-sm ${tool === id ? "border-accent bg-accent text-paper" : "border-ink/30 hover:border-accent"}`}
              >
                <Icon size={20} strokeWidth={1.6} />
                {t.tools[id]}
              </button>
            );
          })}
        </div>
        {tool === "lasso" && (
          <div>
            <p className="text-sm text-ink-soft">{t.lassoHint}</p>
            {lassoCount >= 3 && (
              <button
                type="button"
                className="btn btn-primary btn-sm mt-2"
                onClick={closeLasso}
              >
                {t.lassoClose}
              </button>
            )}
          </div>
        )}
        {(tool === "erase" || tool === "restore") && (
          <div>
            <RangeSlider
              label={t.brushSize}
              min={8}
              max={200}
              value={size}
              onChange={setSize}
            />
            <RangeSlider
              label={t.brushSoft}
              min={0}
              max={100}
              value={soft}
              display={`${soft}%`}
              onChange={setSoft}
            />
          </div>
        )}
        <div>
          <RangeSlider
            label={t.feather}
            min={0}
            max={4}
            value={feather}
            display={`${feather} px`}
            onChange={setFeather}
          />
          <RangeSlider
            label={t.halo}
            min={0}
            max={2}
            value={halo}
            display={`${halo} px`}
            onChange={setHalo}
          />
        </div>
        <fieldset>
          <legend className="mb-2 text-sm">{t.bg}</legend>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(backdrops) as Backdrop[]).map((b) => (
              <Chip
                key={b}
                active={backdrop === b}
                onClick={() => setBackdrop(b)}
              >
                {t.bgs[b]}
              </Chip>
            ))}
          </div>
        </fieldset>
        <div className="mt-auto flex gap-3 pt-2">
          <button type="button" className="btn btn-ghost" onClick={onBack}>
            {t.back}
          </button>
          <button
            type="button"
            className="btn btn-primary flex-1"
            disabled={finishing}
            onClick={() => void finish()}
          >
            {finishing ? t.processing : t.next}
          </button>
        </div>
      </div>
    </div>
  );
}
