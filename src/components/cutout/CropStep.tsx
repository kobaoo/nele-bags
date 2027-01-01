"use client";

import { useEffect, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { ru } from "@/content/ru";
import { ctx2d, newCanvas } from "@/lib/image";

const t = ru.cutout;
/** Маска правится в этом размере: хватает для экспорта 1600 px и не душит телефон. */
const WORK_SIDE = 1600;

function cropCanvas(
  source: HTMLCanvasElement,
  area: Area,
  rotation: number,
): HTMLCanvasElement {
  const rad = (rotation * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  // react-easy-crop отдаёт координаты внутри рамки повёрнутой картинки.
  const bw = source.width * cos + source.height * sin;
  const bh = source.width * sin + source.height * cos;
  const scale = Math.min(1, WORK_SIDE / Math.max(area.width, area.height));
  const out = newCanvas(area.width * scale, area.height * scale);
  const ctx = ctx2d(out);
  ctx.imageSmoothingQuality = "high";
  ctx.scale(scale, scale);
  ctx.translate(bw / 2 - area.x, bh / 2 - area.y);
  ctx.rotate(rad);
  ctx.drawImage(source, -source.width / 2, -source.height / 2);
  return out;
}

interface CropStepProps {
  source: HTMLCanvasElement;
  url: string;
  onFlip: () => void;
  onBack: () => void;
  onDone: (base: HTMLCanvasElement) => void;
}

export function CropStep({
  source,
  url,
  onFlip,
  onBack,
  onDone,
}: CropStepProps) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [frame, setFrame] = useState({ w: 92, h: 92 });
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [area, setArea] = useState<Area | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      // Рамка в процентах считается от видимой картинки, а не от серых полей.
      const s = Math.min(
        el.clientWidth / source.width,
        el.clientHeight / source.height,
      );
      setSize({ width: source.width * s, height: source.height * s });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [source]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div ref={box} className="relative h-[52dvh] bg-ink lg:h-[66dvh]">
        {size.width > 0 && (
          <Cropper
            image={url}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            maxZoom={6}
            cropSize={{
              width: (size.width * frame.w) / 100,
              height: (size.height * frame.h) / 100,
            }}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onRotationChange={setRotation}
            onCropComplete={(_, px) => setArea(px)}
          />
        )}
      </div>
      <div className="flex flex-col gap-1">
        <p className="mb-3 text-ink-soft">{t.cropHint}</p>
        <RangeSlider
          label={t.frameW}
          min={15}
          max={100}
          value={frame.w}
          display={`${frame.w}%`}
          onChange={(w) => setFrame((f) => ({ ...f, w }))}
        />
        <RangeSlider
          label={t.frameH}
          min={15}
          max={100}
          value={frame.h}
          display={`${frame.h}%`}
          onChange={(h) => setFrame((f) => ({ ...f, h }))}
        />
        <RangeSlider
          label={t.zoom}
          min={1}
          max={6}
          step={0.05}
          value={zoom}
          display={`${Math.round(zoom * 100)}%`}
          onChange={setZoom}
        />
        <RangeSlider
          label={t.rotate}
          min={-45}
          max={45}
          step={0.5}
          value={rotation}
          display={`${rotation}°`}
          onChange={setRotation}
        />
        <button
          type="button"
          className="btn btn-ghost btn-sm self-start"
          onClick={onFlip}
        >
          {t.flip}
        </button>
        <div className="mt-5 flex gap-3">
          <button type="button" className="btn btn-ghost" onClick={onBack}>
            {t.back}
          </button>
          <button
            type="button"
            className="btn btn-primary flex-1"
            disabled={!area}
            onClick={() => area && onDone(cropCanvas(source, area, rotation))}
          >
            {t.next}
          </button>
        </div>
      </div>
    </div>
  );
}
