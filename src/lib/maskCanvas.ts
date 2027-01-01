import { ctx2d, newCanvas } from "@/lib/image";
import type { AlphaMask } from "@/lib/cutoutClient";

/** Альфа-канал канваса отдельным массивом. */
export function readAlpha(canvas: HTMLCanvasElement): Uint8ClampedArray {
  const { data } = ctx2d(canvas).getImageData(
    0,
    0,
    canvas.width,
    canvas.height,
  );
  const alpha = new Uint8ClampedArray(canvas.width * canvas.height);
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3]!;
  return alpha;
}

export function alphaToCanvas({
  alpha,
  width,
  height,
}: AlphaMask): HTMLCanvasElement {
  const c = newCanvas(width, height);
  const img = new ImageData(width, height);
  for (let i = 0; i < alpha.length; i++) img.data[i * 4 + 3] = alpha[i]!;
  ctx2d(c).putImageData(img, 0, 0);
  return c;
}

export function composite(
  base: HTMLCanvasElement,
  mask: HTMLCanvasElement,
  into?: HTMLCanvasElement,
): HTMLCanvasElement {
  const out = into ?? newCanvas(base.width, base.height);
  const ctx = ctx2d(out);
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, out.width, out.height);
  ctx.drawImage(base, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(mask, 0, 0, base.width, base.height);
  ctx.globalCompositeOperation = "source-over";
  return out;
}
