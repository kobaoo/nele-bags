/// <reference lib="webworker" />
import {
  cleanMask,
  erodeAlpha,
  featherAlpha,
  floodFillBackground,
} from "@/lib/cutout";

export type CutoutRequest =
  | {
      op: "plain";
      rgba: Uint8ClampedArray;
      width: number;
      height: number;
      tolerance: number;
    }
  | {
      op: "refine";
      alpha: Uint8ClampedArray;
      width: number;
      height: number;
      halo: number;
      feather: number;
    }
  | { op: "neural"; blob: Blob };

export type CutoutResponse =
  | { id: number; type: "progress"; value: number }
  | {
      id: number;
      type: "done";
      alpha: Uint8ClampedArray;
      width: number;
      height: number;
    }
  | { id: number; type: "error"; message: string };

const scope = self as unknown as DedicatedWorkerGlobalScope;
const post = (msg: CutoutResponse, transfer: Transferable[] = []) =>
  scope.postMessage(msg, transfer);

async function neural(id: number, blob: Blob) {
  // Модель и WASM грузятся только здесь и только по кнопке. Само фото остаётся в браузере.
  const { removeBackground } = await import("@imgly/background-removal");
  const files = new Map<string, [number, number]>();
  const result = await removeBackground(blob, {
    model: "isnet_quint8",
    output: { format: "image/png" },
    progress: (key, current, total) => {
      if (!key.startsWith("fetch")) return;
      files.set(key, [current, total]);
      let a = 0;
      let b = 0;
      for (const [c, t] of files.values()) {
        a += c;
        b += t;
      }
      post({ id, type: "progress", value: b ? a / b : 0 });
    },
  });
  const bmp = await createImageBitmap(result);
  const { width, height } = bmp;
  const ctx = new OffscreenCanvas(width, height).getContext("2d");
  if (!ctx) throw new Error("OffscreenCanvas 2D is not available");
  ctx.drawImage(bmp, 0, 0);
  const rgba = ctx.getImageData(0, 0, width, height).data;
  const alpha = new Uint8ClampedArray(width * height);
  for (let i = 0; i < alpha.length; i++) alpha[i] = rgba[i * 4 + 3]!;
  return { alpha: cleanMask(alpha, width, height), width, height };
}

async function run(id: number, r: CutoutRequest) {
  switch (r.op) {
    case "plain":
      return {
        alpha: floodFillBackground(r.rgba, r.width, r.height, r.tolerance),
        width: r.width,
        height: r.height,
      };
    case "refine":
      return {
        alpha: featherAlpha(
          erodeAlpha(r.alpha, r.width, r.height, r.halo),
          r.width,
          r.height,
          r.feather,
        ),
        width: r.width,
        height: r.height,
      };
    case "neural":
      return neural(id, r.blob);
  }
}

scope.onmessage = async (
  e: MessageEvent<{ id: number; request: CutoutRequest }>,
) => {
  const { id, request } = e.data;
  try {
    const out = await run(id, request);
    post({ id, type: "done", ...out }, [out.alpha.buffer as ArrayBuffer]);
  } catch (err) {
    post({
      id,
      type: "error",
      message: err instanceof Error ? err.message : String(err),
    });
  }
};
