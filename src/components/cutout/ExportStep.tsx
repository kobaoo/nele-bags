"use client";

import { useState } from "react";
import { ru } from "@/content/ru";
import type { BagDims } from "@/data/types";
import { formatCm } from "@/lib/format";
import { canvasBlob, downloadBlob } from "@/lib/image";
import type { BodyData } from "./BoundsStep";

const t = ru.cutout;

export interface CutoutResult extends BodyData {
  blob: Blob;
  dims: BagDims;
}

interface ExportStepProps {
  image: HTMLCanvasElement;
  url: string;
  data: BodyData & { dims: BagDims };
  onBack: () => void;
  onRestart: () => void;
  /** Есть — режим Примерочной, нет — режим студии. */
  onResult?: (r: CutoutResult) => void;
}

export function ExportStep({
  image,
  url,
  data,
  onBack,
  onRestart,
  onResult,
}: ExportStepProps) {
  const [slug, setSlug] = useState("new-bag");
  const [copied, setCopied] = useState(false);
  const clean = slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-") || "new-bag";
  const json = JSON.stringify(
    {
      cutout: `/data/bags/${clean}/main.png`,
      cutoutBody: data.body,
      dims: data.dims,
    },
    null,
    2,
  );

  const save = async (type: "png" | "webp") =>
    downloadBlob(await canvasBlob(image, `image/${type}`), `main.${type}`);
  const copy = async () => {
    await navigator.clipboard.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_420px]">
      <div className="checker flex h-[46dvh] items-center justify-center p-6 lg:h-[66dvh]">
        {/* eslint-disable-next-line @next/next/no-img-element -- локальный blob пользователя */}
        <img src={url} alt="" className="max-h-full max-w-full" />
      </div>
      <div className="flex flex-col gap-4">
        <h3 className="text-4xl">{t.exportTitle}</h3>
        <p className="text-ink-soft">
          {formatCm(data.dims.width)} × {formatCm(data.dims.height)} ×{" "}
          {formatCm(data.dims.depth)} {ru.common.cm}, {image.width} ×{" "}
          {image.height} px
        </p>
        {onResult ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              void canvasBlob(image).then((blob) => onResult({ ...data, blob }))
            }
          >
            {t.putOnStage}
          </button>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void save("png")}
              >
                {t.downloadPng}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => void save("webp")}
              >
                {t.downloadWebp}
              </button>
            </div>
            <label className="block text-sm">
              {t.slug}
              <input
                className="field"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </label>
            <p className="text-sm">
              {t.whereTo}:{" "}
              <code className="break-all text-accent">
                public/data/bags/{clean}/main.png
              </code>
            </p>
            <pre className="overflow-x-auto bg-paper-2 p-4 text-xs leading-relaxed">
              {json}
            </pre>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => void copy()}
              aria-live="polite"
            >
              {copied ? t.copied : t.copyData}
            </button>
          </>
        )}
        <div className="mt-auto flex gap-3 pt-2">
          <button type="button" className="btn btn-ghost" onClick={onBack}>
            {t.back}
          </button>
          <button
            type="button"
            className="link px-2 text-sm"
            onClick={onRestart}
          >
            {t.restart}
          </button>
        </div>
      </div>
    </div>
  );
}
