"use client";

import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { ru } from "@/content/ru";
import { clamp, PERSON_MAX, PERSON_MIN, type Point } from "@/lib/scale";
import { type PersonPhoto, useFit } from "@/store/fit";

type Mark = "head" | "feet";
const LOUPE = 130;
const ZOOM = 2.6;

/** Две точки на фото: макушка и пятки. Расстояние между ними задаёт масштаб. */
export function PhotoCalibrator({
  photo,
  onClose,
}: {
  photo: PersonPhoto;
  onClose: () => void;
}) {
  const height = useFit((s) => s.height);
  const set = useFit((s) => s.set);
  const box = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<Record<Mark, Point>>({
    head: photo.head,
    feet: photo.feet,
  });
  const [active, setActive] = useState<Mark | null>(null);

  const place = (mark: Mark, p: Point) =>
    setMarks((m) => {
      const next = { x: clamp(p.x, 0, 1), y: clamp(p.y, 0, 1) };
      // Макушка всегда выше пяток, иначе масштаб теряет смысл.
      next.y =
        mark === "head"
          ? Math.min(next.y, m.feet.y - 0.05)
          : Math.max(next.y, m.head.y + 0.05);
      return { ...m, [mark]: next };
    });

  const move = (mark: Mark) => (e: PointerEvent<HTMLButtonElement>) => {
    const r = box.current?.getBoundingClientRect();
    if (active !== mark || !r) return;
    place(mark, {
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
    });
  };
  const key = (mark: Mark) => (e: KeyboardEvent) => {
    const d = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];
    if (!d) return;
    e.preventDefault();
    const p = marks[mark];
    place(mark, { x: p.x + (d[0] ?? 0) * 0.004, y: p.y + (d[1] ?? 0) * 0.004 });
  };

  const done = () => {
    set({ photo: { ...photo, ...marks, calibrated: true }, compareOn: false });
    onClose();
  };

  const rect = box.current?.getBoundingClientRect();
  const p = active ? marks[active] : null;

  return (
    <Modal full title={ru.fit.calibrateTitle} onClose={onClose}>
      <div className="grid h-full gap-5 p-4 md:grid-cols-[1fr_320px] md:p-6">
        <div className="flex min-h-0 items-center justify-center">
          <div
            ref={box}
            className="relative"
            style={{
              aspectRatio: `${photo.width} / ${photo.height}`,
              width: `min(100%, calc(64dvh * ${photo.width / photo.height}))`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- локальный blob пользователя */}
            <img
              src={photo.url}
              alt=""
              className="block h-full w-full"
              draggable={false}
            />
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden
            >
              <line
                x1={`${marks.head.x * 100}%`}
                y1={`${marks.head.y * 100}%`}
                x2={`${marks.feet.x * 100}%`}
                y2={`${marks.feet.y * 100}%`}
                stroke="var(--accent)"
                strokeWidth={2}
                strokeDasharray="6 4"
              />
            </svg>
            {(["head", "feet"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-label={ru.fit[m]}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setActive(m);
                }}
                onPointerMove={move(m)}
                onPointerUp={() => setActive(null)}
                onPointerCancel={() => setActive(null)}
                onKeyDown={key(m)}
                style={{
                  left: `${marks[m].x * 100}%`,
                  top: `${marks[m].y * 100}%`,
                  touchAction: "none",
                }}
                className="absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
              >
                <span className="h-5 w-5 rounded-full border-[3px] border-accent bg-paper/40 outline outline-2 outline-paper" />
                <span className="absolute left-10 whitespace-nowrap rounded-full bg-accent px-3 py-1 text-sm text-paper">
                  {ru.fit[m]}
                </span>
              </button>
            ))}
            {p && rect && (
              <div
                aria-hidden
                className="pointer-events-none absolute overflow-hidden rounded-full border-2 border-accent bg-paper"
                style={{
                  width: LOUPE,
                  height: LOUPE,
                  left: clamp(
                    p.x * rect.width - LOUPE / 2,
                    0,
                    Math.max(0, rect.width - LOUPE),
                  ),
                  top:
                    p.y * rect.height > LOUPE + 40
                      ? p.y * rect.height - LOUPE - 36
                      : p.y * rect.height + 36,
                  backgroundImage: `url(${photo.url})`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: `${rect.width * ZOOM}px ${rect.height * ZOOM}px`,
                  backgroundPosition: `${LOUPE / 2 - p.x * rect.width * ZOOM}px ${LOUPE / 2 - p.y * rect.height * ZOOM}px`,
                }}
              >
                <span className="absolute left-1/2 top-0 h-full w-px bg-accent/70" />
                <span className="absolute left-0 top-1/2 h-px w-full bg-accent/70" />
              </div>
            )}
          </div>
        </div>
        <div className="self-center">
          <RangeSlider
            label={ru.fit.calibrateHeight}
            min={PERSON_MIN}
            max={PERSON_MAX}
            value={height}
            onChange={(v) => set({ height: v })}
          />
          <p className="mt-3 text-sm text-ink-soft">{ru.fit.accuracy}</p>
          <p className="mt-2 text-sm text-ink-soft">{ru.fit.privacy}</p>
          <button
            type="button"
            className="btn btn-primary mt-4 w-full"
            onClick={done}
          >
            {ru.fit.calibrateDone}
          </button>
        </div>
      </div>
    </Modal>
  );
}
