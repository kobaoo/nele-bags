"use client";

import { Check, X } from "lucide-react";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { ru } from "@/content/ru";
import { getRefObject } from "@/data/refObjects";
import { fitsInside } from "@/lib/fits";
import { formatCm } from "@/lib/format";
import {
  type Box,
  clamp,
  pxPerCmFromPhoto,
  pxPerCmFromStage,
  WORLD_CM,
} from "@/lib/scale";
import {
  bagPosition,
  bodyBox,
  type CmPos,
  compareLayout,
  isOverBag,
  needsStrap,
  type StageBag,
  strapAnchor,
} from "@/lib/stage";
import { useFit } from "@/store/fit";
import { BagArt } from "./BagArt";
import { DimensionLines } from "./DimensionLines";
import { Draggable } from "./Draggable";
import { PersonSilhouette } from "./PersonSilhouette";
import { RefObjectArt } from "./RefObject";
import { Ruler, RULER_STRIP } from "./Ruler";
import { useSprung } from "./useSprung";

const FLOOR_PAD = 30;
const OK = "#1F6B3A";
const BAD = "#A3260F";

interface Geometry {
  k: number;
  floorY: number;
  originX: number;
  photoBox?: Box;
}

function useSize(ref: RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (e)
        setSize({ width: e.contentRect.width, height: e.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/** Ремень от плеча к верхним углам корпуса. */
function Strap({
  from,
  box,
  color,
}: {
  from: { x: number; y: number };
  box: Box;
  color: string;
}) {
  const l = box.x + box.width * 0.08;
  const r = box.x + box.width * 0.92;
  const y = box.y + Math.min(box.height * 0.1, 6);
  const d = `M${l} ${y}Q${(l + from.x) / 2} ${(y + from.y) / 2 + 4} ${from.x} ${from.y}Q${(r + from.x) / 2 + 4} ${(y + from.y) / 2} ${r} ${y}`;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="var(--paper)" strokeWidth={4.5} strokeOpacity={0.8} />
      <path d={d} stroke={color} strokeWidth={2.4} />
    </g>
  );
}

const strapColor = (bag: StageBag) =>
  bag.kind === "custom" ? "var(--accent)" : "#7A4A22";

function Shadow({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <ellipse
      cx={x}
      cy={y + 2}
      rx={w / 2}
      ry={Math.max(2.5, w * 0.03)}
      fill="var(--ink)"
      opacity={0.16}
      filter="url(#stage-blur)"
    />
  );
}

/** Сумка в сравнении: стоит на полу, пружинит при смене места. */
function CompareBag({
  bag,
  x,
  geo,
  showDims,
}: {
  bag: StageBag;
  x: number;
  geo: Geometry;
  showDims: boolean;
}) {
  const sx = useSprung(x);
  const box = bodyBox(bag.dims, { x: sx, y: 0 }, geo.k, 0, geo.floorY);
  return (
    <g>
      <Shadow x={box.x + box.width / 2} y={geo.floorY} w={box.width} />
      <BagArt bag={bag} box={box} />
      {showDims && (
        <DimensionLines
          box={box}
          widthCm={bag.dims.width}
          heightCm={bag.dims.height}
        />
      )}
      <text
        x={box.x + box.width / 2}
        y={geo.floorY + 20}
        textAnchor="middle"
        fontSize={17}
        fill="var(--ink)"
        style={{
          fontFamily: "var(--font-cormorant), serif",
          fontWeight: 600,
        }}
      >
        {bag.label}
      </text>
    </g>
  );
}

export function FitStage({
  stageRef,
}: {
  stageRef: RefObject<HTMLDivElement | null>;
}) {
  const measure = useRef<HTMLDivElement>(null);
  const { width: W, height: H } = useSize(measure);
  const s = useFit();
  const { bag, photo, items, set } = s;
  const [bagDragging, setBagDragging] = useState(false);

  const height = useSprung(s.height, Boolean(photo));
  const usePhoto = Boolean(photo?.calibrated);

  const geo = useMemo<Geometry>(() => {
    if (photo?.calibrated) {
      const scale = Math.min(W / photo.width, H / photo.height);
      const pw = photo.width * scale;
      const ph = photo.height * scale;
      const ox = (W - pw) / 2;
      const oy = (H - ph) / 2;
      const head = { x: ox + photo.head.x * pw, y: oy + photo.head.y * ph };
      const feet = { x: ox + photo.feet.x * pw, y: oy + photo.feet.y * ph };
      return {
        k: Math.max(0.1, pxPerCmFromPhoto(head, feet, s.height)),
        floorY: feet.y,
        originX: (head.x + feet.x) / 2,
        photoBox: { x: ox, y: oy, width: pw, height: ph },
      };
    }
    return {
      k: pxPerCmFromStage(Math.max(1, H - FLOOR_PAD)),
      floorY: H - FLOOR_PAD,
      originX: W / 2 + 8,
    };
  }, [photo, W, H, s.height]);

  const { k, floorY, originX } = geo;
  const comparing = s.compareOn && s.compare.length > 0;
  const layout = comparing
    ? compareLayout(
        s.compare.map((b) => b.dims.width),
        W / k,
        RULER_STRIP / k,
      )
    : null;

  // Положение сумки: по способу ношения или свободное.
  const target: CmPos = !bag
    ? { x: 0, y: 0 }
    : s.mode === "free"
      ? (s.freePos ?? { x: 0, y: 0 })
      : bagPosition(bag, s.mode, s.height, usePhoto ? undefined : s.pose);
  const x = useSprung(target.x, bagDragging);
  const y = useSprung(target.y, bagDragging);
  const w = useSprung(bag?.dims.width ?? 0);
  const h = useSprung(bag?.dims.height ?? 0);

  const halfLeft = originX / k;
  const halfRight = (W - originX) / k;
  const limit = (p: CmPos, itemH: number): CmPos => ({
    x: clamp(p.x, -halfLeft + 2, halfRight - 2),
    y: clamp(p.y, 0, Math.max(0, floorY / k - itemH)),
  });

  const bagBox = bag
    ? bodyBox(
        { ...bag.dims, width: w, height: h },
        { x, y },
        k,
        originX,
        floorY,
      )
    : null;
  const sizeText = bag
    ? `${formatCm(bag.dims.width)} × ${formatCm(bag.dims.height)} × ${formatCm(bag.dims.depth)} ${ru.common.cm}`
    : "";

  const verdicts =
    s.fitsMode && bag && !comparing
      ? items.flatMap((i) => {
          const ref = getRefObject(i.id);
          return isOverBag({ ...ref, x: i.x, y: i.y }, bag.dims, target)
            ? [{ ...i, ref, ok: fitsInside(ref, bag.dims) }]
            : [];
        })
      : [];

  const live = [
    bag && !comparing ? `${bag.label}: ${sizeText}. ${ru.wear[s.mode]}.` : "",
    ...verdicts.map((v) => `${v.ref.name}: ${v.ok ? ru.fit.yes : ru.fit.no}`),
  ].join(" ");

  const gridStep = 10 * k;
  const ready = W > 0 && H > 0;

  return (
    <div
      ref={stageRef}
      className="relative h-full w-full select-none overflow-hidden bg-paper"
    >
      <div ref={measure} className="absolute inset-0">
        {ready && (
          <svg
            width={W}
            height={H}
            role="group"
            aria-label={ru.fit.stageLabel}
            className="block"
            data-px-per-cm={k}
          >
            <defs>
              <filter
                id="stage-blur"
                x="-20%"
                y="-200%"
                width="140%"
                height="500%"
              >
                <feGaussianBlur stdDeviation="3" />
              </filter>
              <pattern
                id="stage-grid"
                x={originX}
                y={floorY}
                width={gridStep}
                height={gridStep}
                patternUnits="userSpaceOnUse"
              >
                <path
                  d={`M0 0H${gridStep}M0 0V${gridStep}`}
                  stroke="var(--accent)"
                  strokeOpacity={0.16}
                  strokeWidth={1}
                  fill="none"
                />
              </pattern>
            </defs>

            {geo.photoBox && photo && (
              <image href={photo.url} {...geo.photoBox} />
            )}
            {s.grid && (
              <rect
                width={W}
                height={Math.max(0, floorY)}
                fill="url(#stage-grid)"
              />
            )}
            <path
              d={`M0 ${floorY}H${W}`}
              stroke="var(--ink)"
              strokeOpacity={0.5}
            />
            <Ruler x={10} floorY={floorY} k={k} maxCm={WORLD_CM} />

            {!usePhoto && (
              <g
                role="img"
                aria-label={`${ru.fit.personLabel} ${s.height} ${ru.common.cm}, ${ru.fit.poses[s.pose].toLowerCase()}`}
              >
                <Shadow
                  x={layout ? layout.personX * k : originX}
                  y={floorY}
                  w={46 * k}
                />
                <PersonSilhouette
                  x={layout ? layout.personX * k : originX}
                  floorY={floorY}
                  height={height * k}
                  pose={s.pose}
                  face={s.face}
                  opacity={layout?.personBehind ? 0.16 : 0.85}
                />
              </g>
            )}

            {layout
              ? s.compare.map((b, i) => (
                  <CompareBag
                    key={b.id}
                    bag={b}
                    x={layout.centers[i] ?? 0}
                    geo={geo}
                    showDims={s.showDims}
                  />
                ))
              : null}

            {!layout && bag && bagBox && (
              <>
                {y < 1 && <Shadow x={originX + x * k} y={floorY} w={w * k} />}
                <Draggable
                  pos={target}
                  k={k}
                  label={`${bag.label}, ${sizeText}`}
                  onMove={(p) =>
                    set({ mode: "free", freePos: limit(p, bag.dims.height) })
                  }
                >
                  {(dragging) => (
                    <DragWatch dragging={dragging} onChange={setBagDragging}>
                      {s.mode !== "free" &&
                        needsStrap(bag, s.mode) &&
                        s.mode !== "hand" && (
                          <Strap
                            from={(() => {
                              const a = strapAnchor(s.mode, s.height);
                              return {
                                x: originX + a.x * k,
                                y: floorY - a.y * k,
                              };
                            })()}
                            box={bagBox}
                            color={strapColor(bag)}
                          />
                        )}
                      <BagArt bag={bag} box={bagBox} />
                      <rect
                        {...bagBox}
                        fill="transparent"
                        stroke="var(--accent)"
                        strokeWidth={3}
                        opacity={0}
                        className="focus-box"
                      />
                    </DragWatch>
                  )}
                </Draggable>
                {s.showDims && (
                  <DimensionLines
                    box={bagBox}
                    widthCm={bag.dims.width}
                    heightCm={bag.dims.height}
                    side={
                      target.x < 0 || bagBox.x + bagBox.width + 34 > W
                        ? "left"
                        : "right"
                    }
                  />
                )}
              </>
            )}

            {!layout &&
              items.map((i) => {
                const ref = getRefObject(i.id);
                const iw = ref.width * k;
                const ih = ref.height * k;
                const verdict = verdicts.find((v) => v.id === i.id);
                return (
                  <Draggable
                    key={i.id}
                    pos={i}
                    k={k}
                    label={`${ref.name}, ${formatCm(ref.width)} × ${formatCm(ref.height)} ${ru.common.cm}`}
                    onMove={(p) => s.moveItem(i.id, limit(p, ref.height))}
                  >
                    {() => (
                      <g
                        transform={`translate(${originX + (i.x - ref.width / 2) * k} ${floorY - (i.y + ref.height) * k})`}
                      >
                        {i.y < 1 && <Shadow x={iw / 2} y={ih} w={iw} />}
                        <RefObjectArt id={i.id} width={iw} height={ih} />
                        {verdict && (
                          <rect
                            x={-3}
                            y={-3}
                            width={iw + 6}
                            height={ih + 6}
                            fill={verdict.ok ? OK : BAD}
                            fillOpacity={0.3}
                            stroke={verdict.ok ? OK : BAD}
                            strokeWidth={3}
                            strokeDasharray={verdict.ok ? undefined : "6 4"}
                          />
                        )}
                        {/* Зона касания не меньше 44 px, даже если телефон на сцене крошечный. */}
                        <rect
                          x={Math.min(0, (iw - 44) / 2)}
                          y={Math.min(0, (ih - 44) / 2)}
                          width={Math.max(iw, 44)}
                          height={Math.max(ih, 44)}
                          fill="transparent"
                          stroke="var(--accent)"
                          strokeWidth={3}
                          strokeOpacity={1}
                          opacity={0}
                          className="focus-box"
                        />
                      </g>
                    )}
                  </Draggable>
                );
              })}
          </svg>
        )}

        {verdicts.map((v) => (
          <p
            key={v.id}
            className="pointer-events-none absolute flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-bold text-paper"
            style={{
              left: clamp(originX + v.x * k, 90, Math.max(90, W - 90)),
              top: Math.max(6, floorY - (v.y + v.ref.height) * k - 44),
              background: v.ok ? OK : BAD,
            }}
          >
            {v.ok ? <Check size={16} /> : <X size={16} />}
            {v.ref.name}: {v.ok ? ru.fit.yes : ru.fit.no}
          </p>
        ))}

        {!bag && !comparing && (
          <p className="pointer-events-none absolute inset-x-12 top-[38%] mx-auto max-w-sm bg-paper px-5 py-4 text-center font-serif text-2xl leading-tight">
            {ru.fit.empty}
          </p>
        )}
      </div>
      {/* Белая подложка: логотип читается и поверх тёмного фото. */}
      <div className="pointer-events-none absolute right-3 top-3 bg-white px-3 py-2">
        <Logo className="h-7 w-auto" />
      </div>
      {/* Экспорт встраивает только шрифты, которые нашёл в HTML: показываем ему оба. */}
      <span aria-hidden className="pointer-events-none absolute opacity-0">
        <span className="font-caps font-medium">0</span>
        <em className="font-serif font-semibold">0</em>
      </span>
      <p aria-live="polite" className="sr-only">
        {live}
      </p>
    </div>
  );
}

/** Сообщает сцене, что сумку тащат: в этот момент пружина не нужна. */
function DragWatch({
  dragging,
  onChange,
  children,
}: {
  dragging: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  useEffect(() => onChange(dragging), [dragging, onChange]);
  return <>{children}</>;
}
