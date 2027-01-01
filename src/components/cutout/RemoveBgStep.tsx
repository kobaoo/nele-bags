"use client";

import { useEffect, useRef, useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { ru } from "@/content/ru";
import { opaqueShare } from "@/lib/cutout";
import type { CutoutClient } from "@/lib/cutoutClient";
import { canvasBlob, ctx2d, newCanvas } from "@/lib/image";
import { alphaToCanvas, composite } from "@/lib/maskCanvas";

const t = ru.cutout;
type Status =
  { kind: "idle" | "plain" | "neural" } | { kind: "error"; text: string };

interface RemoveBgStepProps {
  base: HTMLCanvasElement;
  mask: HTMLCanvasElement | null;
  client: CutoutClient;
  onBack: () => void;
  onMask: (mask: HTMLCanvasElement) => void;
  onNext: () => void;
}

export function RemoveBgStep({
  base,
  mask,
  client,
  onBack,
  onMask,
  onNext,
}: RemoveBgStepProps) {
  const view = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"plain" | "scene">("plain");
  const [tolerance, setTolerance] = useState(38);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [progress, setProgress] = useState(0);
  const busy = status.kind === "plain" || status.kind === "neural";

  useEffect(() => {
    const c = view.current;
    if (!c) return;
    c.width = base.width;
    c.height = base.height;
    if (mask) composite(base, mask, c);
    else ctx2d(c).drawImage(base, 0, 0);
  }, [base, mask]);

  const plain = async (tol: number) => {
    setStatus({ kind: "plain" });
    try {
      const { width, height } = base;
      const rgba = ctx2d(base).getImageData(0, 0, width, height)
        .data as Uint8ClampedArray;
      const out = await client.run({
        op: "plain",
        rgba,
        width,
        height,
        tolerance: tol,
      });
      const share = opaqueShare(out.alpha);
      onMask(alphaToCanvas(out));
      setStatus(
        share < 0.04 || share > 0.94
          ? { kind: "error", text: t.plainBad }
          : { kind: "idle" },
      );
    } catch {
      setStatus({ kind: "error", text: t.plainBad });
    }
  };

  const neural = async () => {
    setStatus({ kind: "neural" });
    setProgress(0);
    try {
      const out = await client.run(
        { op: "neural", blob: await canvasBlob(base) },
        setProgress,
      );
      onMask(alphaToCanvas(out));
      setStatus({ kind: "idle" });
    } catch (e) {
      console.warn("background-removal:", e);
      setStatus({ kind: "error", text: t.neuralError });
    }
  };

  const manual = () => {
    const full = newCanvas(base.width, base.height);
    ctx2d(full).fillRect(0, 0, full.width, full.height);
    onMask(full);
    onNext();
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="checker flex h-[46dvh] items-center justify-center lg:h-[66dvh]">
        <canvas ref={view} className="max-h-full max-w-full" />
      </div>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2">
          {(["plain", "scene"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              disabled={busy}
              onClick={() => setMode(m)}
              className={`border p-3 text-left transition-colors ${mode === m ? "border-accent bg-accent text-paper" : "border-ink/30 hover:border-accent"}`}
            >
              <span className="block font-bold leading-tight">
                {m === "plain" ? t.modePlain : t.modeScene}
              </span>
              <span className="text-sm leading-tight">
                {m === "plain" ? t.modePlainHint : t.modeSceneHint}
              </span>
            </button>
          ))}
        </div>
        {mode === "plain" && (
          <>
            <RangeSlider
              label={t.tolerance}
              min={5}
              max={120}
              value={tolerance}
              onChange={setTolerance}
            />
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={() => void plain(tolerance)}
            >
              {status.kind === "plain" ? t.processing : t.removeColor}
            </button>
          </>
        )}
        <button
          type="button"
          className={`btn ${mode === "scene" ? "btn-primary" : "btn-ghost"}`}
          disabled={busy}
          onClick={() => void neural()}
        >
          {status.kind === "neural" ? t.neuralRun : t.removeNeural}
        </button>
        <div aria-live="polite" className="text-sm text-ink-soft">
          {status.kind === "neural" ? (
            <>
              <progress
                className="h-2 w-full accent-accent"
                value={progress > 0 && progress < 1 ? progress : undefined}
                max={1}
              />
              <p className="mt-1">{t.neuralFirst}</p>
            </>
          ) : status.kind === "error" ? (
            <p className="text-[#a3260f]">{status.text}</p>
          ) : (
            mode === "scene" && <p>{t.modelNote}</p>
          )}
        </div>
        <div className="mt-auto flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={busy}
            onClick={onBack}
          >
            {t.back}
          </button>
          {mask ? (
            <button
              type="button"
              className="btn btn-primary flex-1"
              disabled={busy}
              onClick={onNext}
            >
              {t.next}
            </button>
          ) : (
            <Chip active={false} disabled={busy} onClick={manual}>
              {t.skipAuto}
            </Chip>
          )}
        </div>
      </div>
    </div>
  );
}
