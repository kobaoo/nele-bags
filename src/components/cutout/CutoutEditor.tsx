"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileButton } from "@/components/ui/FileButton";
import { ru } from "@/content/ru";
import type { BagDims } from "@/data/types";
import { alphaBounds, bodyFractions, guessBody } from "@/lib/cutout";
import { CutoutClient } from "@/lib/cutoutClient";
import { canvasBlob, ctx2d, loadBitmap, newCanvas } from "@/lib/image";
import { composite, readAlpha } from "@/lib/maskCanvas";
import { type BodyData, BoundsStep } from "./BoundsStep";
import { BrushRefine } from "./BrushRefine";
import { CropStep } from "./CropStep";
import { type CutoutResult, ExportStep } from "./ExportStep";
import { RemoveBgStep } from "./RemoveBgStep";

const t = ru.cutout;
const MAX_SOURCE = 2400;

interface Picture {
  canvas: HTMLCanvasElement;
  url: string;
}

async function toPicture(
  canvas: HTMLCanvasElement,
  type = "image/png",
): Promise<Picture> {
  return { canvas, url: URL.createObjectURL(await canvasBlob(canvas, type)) };
}

/**
 * Редактор обрезки: фото → кадр → фон → маска → размеры → готово.
 * Всё происходит в браузере, фото никуда не отправляется.
 */
export function CutoutEditor({
  onResult,
}: {
  onResult?: (r: CutoutResult) => void;
}) {
  const [step, setStep] = useState(0);
  const [source, setSource] = useState<Picture | null>(null);
  const [base, setBase] = useState<HTMLCanvasElement | null>(null);
  const [mask, setMask] = useState<HTMLCanvasElement | null>(null);
  const [result, setResult] = useState<Picture | null>(null);
  const [data, setData] = useState<BodyData | null>(null);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  const [client, setClient] = useState<CutoutClient | null>(null);
  const urls = useRef<string[]>([]);

  useEffect(() => {
    const c = new CutoutClient();
    setClient(c);
    const list = urls.current;
    return () => {
      c.dispose();
      list.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const track = (p: Picture) => {
    urls.current.push(p.url);
    return p;
  };

  const load = useCallback(async (file: Blob) => {
    setError("");
    try {
      const bmp = await loadBitmap(file, MAX_SOURCE);
      const c = newCanvas(bmp.width, bmp.height);
      ctx2d(c).drawImage(bmp, 0, 0);
      bmp.close();
      setSource(track(await toPicture(c, "image/webp")));
      setBase(null);
      setMask(null);
      setResult(null);
      setData(null);
      setStep(1);
    } catch {
      setError(t.badImage);
    }
  }, []);

  useEffect(() => {
    if (step !== 0) return;
    const paste = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files ?? [])].find((f) =>
        f.type.startsWith("image/"),
      );
      if (file) void load(file);
    };
    window.addEventListener("paste", paste);
    return () => window.removeEventListener("paste", paste);
  }, [step, load]);

  const flip = async () => {
    if (!source) return;
    const { canvas } = source;
    const c = newCanvas(canvas.width, canvas.height);
    const ctx = ctx2d(c);
    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(canvas, 0, 0);
    setSource(track(await toPicture(c, "image/webp")));
  };

  const finishMask = async (refined: HTMLCanvasElement) => {
    if (!base) return;
    setError("");
    const full = composite(base, refined);
    const alpha = readAlpha(full);
    const bounds = alphaBounds(alpha, full.width, full.height);
    if (!bounds) {
      setError(t.empty);
      return;
    }
    const cut = newCanvas(
      bounds.right - bounds.left,
      bounds.bottom - bounds.top,
    );
    ctx2d(cut).drawImage(full, -bounds.left, -bounds.top);
    const body = bodyFractions(guessBody(alpha, full.width, bounds), bounds);
    setResult(track(await toPicture(cut)));
    setData((d) => ({ body, dims: d?.dims ?? {}, type: d?.type ?? "tote" }));
    setStep(4);
  };

  const reachable = [
    true,
    Boolean(source),
    Boolean(base),
    Boolean(mask),
    Boolean(result),
    false,
  ];
  const dims = data?.dims;
  const fullDims: BagDims | null =
    dims?.width && dims.height && dims.depth
      ? { ...dims, width: dims.width, height: dims.height, depth: dims.depth }
      : null;

  return (
    <div>
      <ol className="no-scrollbar mb-5 flex gap-5 overflow-x-auto border-b border-line">
        {t.steps.map((label, i) => (
          <li key={label} className="shrink-0">
            <button
              type="button"
              disabled={i > step || !reachable[i]}
              aria-current={i === step ? "step" : undefined}
              onClick={() => setStep(i)}
              className={`min-h-11 border-b-2 py-2 text-[15px] ${i === step ? "border-accent font-bold text-accent" : "border-transparent"} ${i > step ? "text-ink-soft/70" : ""}`}
            >
              {i + 1}. {label}
            </button>
          </li>
        ))}
      </ol>
      {error && (
        <p role="alert" className="mb-4 text-[#a3260f]">
          {error}
        </p>
      )}

      {step === 0 && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            const file = e.dataTransfer.files[0];
            if (file) void load(file);
          }}
          className={`flex min-h-[50dvh] flex-col items-center justify-center gap-3 border-2 border-dashed p-8 text-center transition-colors ${over ? "border-accent bg-sky" : "border-ink/30 bg-paper-2"}`}
        >
          <p className="font-serif text-5xl">{t.dropTitle}</p>
          <p className="text-ink-soft">{t.dropText}</p>
          <FileButton
            className="btn btn-primary mt-3"
            onFile={(f) => void load(f)}
          >
            {t.choose}
          </FileButton>
          <p className="mt-2 text-sm text-ink-soft">{t.formats}</p>
          <p className="max-w-md text-sm text-ink-soft">{ru.fit.privacy}</p>
        </div>
      )}
      {step === 1 && source && (
        <CropStep
          source={source.canvas}
          url={source.url}
          onFlip={() => void flip()}
          onBack={() => setStep(0)}
          onDone={(c) => {
            setBase(c);
            setMask(null);
            setStep(2);
          }}
        />
      )}
      {step === 2 && base && client && (
        <RemoveBgStep
          base={base}
          mask={mask}
          client={client}
          onBack={() => setStep(1)}
          onMask={setMask}
          onNext={() => setStep(3)}
        />
      )}
      {step === 3 && base && mask && client && (
        <BrushRefine
          base={base}
          mask={mask}
          client={client}
          onBack={() => setStep(2)}
          onDone={(c) => void finishMask(c)}
        />
      )}
      {step === 4 && result && data && (
        <BoundsStep
          image={result.canvas}
          url={result.url}
          value={data}
          onChange={setData}
          onBack={() => setStep(3)}
          onNext={() => setStep(5)}
        />
      )}
      {step === 5 && result && data && fullDims && (
        <ExportStep
          image={result.canvas}
          url={result.url}
          data={{ ...data, dims: fullDims }}
          onBack={() => setStep(4)}
          onRestart={() => setStep(0)}
          onResult={onResult}
        />
      )}
    </div>
  );
}
