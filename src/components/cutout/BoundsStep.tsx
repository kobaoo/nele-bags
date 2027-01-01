"use client";

import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { NumberInput } from "@/components/ui/NumberInput";
import { ru } from "@/content/ru";
import type { BagDims, BagType, BodyFractions } from "@/data/types";
import { BAG_MAX_CM, BAG_MIN_CM, clamp } from "@/lib/scale";

const t = ru.cutout;
type Edge = keyof BodyFractions;
const opposite: Record<Edge, Edge> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

export interface BodyData {
  body: BodyFractions;
  dims: Partial<BagDims>;
  type: BagType;
}

interface BoundsStepProps {
  image: HTMLCanvasElement;
  url: string;
  value: BodyData;
  onChange: (v: BodyData) => void;
  onBack: () => void;
  onNext: () => void;
}

export function BoundsStep({
  image,
  url,
  value,
  onChange,
  onBack,
  onNext,
}: BoundsStepProps) {
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Edge | null>(null);
  const { body, dims } = value;

  const place = (edge: Edge, v: number) => {
    const other = body[opposite[edge]];
    const isMin = edge === "top" || edge === "left";
    const next = isMin ? clamp(v, 0, other - 0.03) : clamp(v, other + 0.03, 1);
    onChange({
      ...value,
      body: { ...body, [edge]: Math.round(next * 10000) / 10000 },
    });
  };
  const move = (edge: Edge) => (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (active !== edge || !r) return;
    place(
      edge,
      edge === "top" || edge === "bottom"
        ? (e.clientY - r.top) / r.height
        : (e.clientX - r.left) / r.width,
    );
  };
  const key = (edge: Edge) => (e: KeyboardEvent) => {
    const d = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[
      e.key
    ];
    if (!d) return;
    e.preventDefault();
    place(edge, body[edge] + d * 0.003);
  };
  const setDim = (k: keyof BagDims) => (v: number | undefined) =>
    onChange({ ...value, dims: { ...dims, [k]: v } });

  const { width, height, depth } = dims;
  const complete = Boolean(width && height && depth);
  const photoRatio =
    ((body.right - body.left) * image.width) /
    ((body.bottom - body.top) * image.height);
  const off =
    width && height
      ? Math.abs(Math.log(photoRatio / (width / height))) > 0.18
      : false;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="flex h-[50dvh] items-center justify-center bg-paper-2 p-8 lg:h-[66dvh]">
        <div
          ref={box}
          className="relative max-h-full"
          style={{
            aspectRatio: `${image.width} / ${image.height}`,
            width: `min(100%, calc(56dvh * ${image.width / image.height}))`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- локальный blob пользователя */}
          <img
            src={url}
            alt=""
            className="block h-full w-full"
            draggable={false}
          />
          {(Object.keys(opposite) as Edge[]).map((edge) => {
            const horizontal = edge === "top" || edge === "bottom";
            return (
              <div
                key={edge}
                role="slider"
                tabIndex={0}
                aria-label={t.lines[edge]}
                aria-orientation={horizontal ? "vertical" : "horizontal"}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(body[edge] * 100)}
                onKeyDown={key(edge)}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setActive(edge);
                }}
                onPointerMove={move(edge)}
                onPointerUp={() => setActive(null)}
                onPointerCancel={() => setActive(null)}
                style={
                  horizontal
                    ? { top: `${body[edge] * 100}%` }
                    : { left: `${body[edge] * 100}%` }
                }
                className={`absolute touch-none ${horizontal ? "-inset-x-7 h-11 -translate-y-1/2 cursor-ns-resize" : "-inset-y-7 w-11 -translate-x-1/2 cursor-ew-resize"}`}
              >
                <span
                  aria-hidden
                  className={`absolute bg-accent ${horizontal ? "inset-x-0 top-1/2 h-0.5 -translate-y-1/2" : "inset-y-0 left-1/2 w-0.5 -translate-x-1/2"}`}
                />
                <span
                  aria-hidden
                  className={`absolute h-5 w-5 rounded-full border-2 border-accent bg-paper ${
                    {
                      top: "right-0 top-1/2 -translate-y-1/2",
                      bottom: "left-0 top-1/2 -translate-y-1/2",
                      left: "left-1/2 top-0 -translate-x-1/2",
                      right: "bottom-0 left-1/2 -translate-x-1/2",
                    }[edge]
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <p className="text-ink-soft">{t.boundsHint}</p>
        <h3 className="text-2xl font-semibold">{t.dimsTitle}</h3>
        <div className="grid grid-cols-3 gap-4">
          <NumberInput
            label={ru.fit.fields.width}
            min={BAG_MIN_CM}
            max={BAG_MAX_CM}
            value={dims.width}
            onChange={setDim("width")}
          />
          <NumberInput
            label={ru.fit.fields.height}
            min={BAG_MIN_CM}
            max={BAG_MAX_CM}
            value={dims.height}
            onChange={setDim("height")}
          />
          <NumberInput
            label={ru.fit.fields.depth}
            min={1}
            max={BAG_MAX_CM}
            value={dims.depth}
            onChange={setDim("depth")}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <NumberInput
            optional
            hint={t.optional}
            label={t.handle}
            min={0}
            max={BAG_MAX_CM}
            value={dims.handleDrop}
            onChange={setDim("handleDrop")}
          />
          <NumberInput
            optional
            hint={t.optional}
            label={t.strap}
            min={5}
            max={BAG_MAX_CM}
            value={dims.strapDrop}
            onChange={setDim("strapDrop")}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(ru.types) as BagType[]).map((type) => (
            <Chip
              key={type}
              active={value.type === type}
              onClick={() => onChange({ ...value, type })}
            >
              {ru.types[type]}
            </Chip>
          ))}
        </div>
        {off && (
          <p role="status" className="text-sm text-[#a3260f]">
            {t.ratioWarn}
          </p>
        )}
        <div className="mt-auto flex gap-3 pt-2">
          <button type="button" className="btn btn-ghost" onClick={onBack}>
            {t.back}
          </button>
          <button
            type="button"
            className="btn btn-primary flex-1"
            disabled={!complete}
            onClick={onNext}
          >
            {t.next}
          </button>
        </div>
      </div>
    </div>
  );
}
