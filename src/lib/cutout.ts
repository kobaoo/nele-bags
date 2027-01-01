import type { BodyFractions } from "@/data/types";

/** Чистые функции над альфа-каналом. Работают и в Web Worker, и в тестах. */
export interface PixelBounds {
  left: number;
  top: number;
  /** не включительно */
  right: number;
  /** не включительно */
  bottom: number;
}

/** Прямоугольник непрозрачных пикселей или null, если всё прозрачно. */
export function alphaBounds(
  alpha: Uint8ClampedArray,
  width: number,
  height: number,
  threshold = 16,
): PixelBounds | null {
  let left = width;
  let right = 0;
  let top = -1;
  let bottom = 0;
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      if (alpha[row + x]! <= threshold) continue;
      if (top < 0) top = y;
      bottom = y + 1;
      if (x < left) left = x;
      if (x + 1 > right) right = x + 1;
    }
  }
  return top < 0 ? null : { left, top, right, bottom };
}

const r4 = (v: number): number => Math.round(v * 10000) / 10000;
const unit = (v: number): number => r4(Math.min(1, Math.max(0, v)));

/** Корпус в пикселях → доли обрезанной картинки (cutoutBody). */
export function bodyFractions(
  body: PixelBounds,
  image: PixelBounds,
): BodyFractions {
  const w = image.right - image.left;
  const h = image.bottom - image.top;
  if (w <= 0 || h <= 0) throw new RangeError("Empty image bounds");
  return {
    left: unit((body.left - image.left) / w),
    right: unit((body.right - image.left) / w),
    top: unit((body.top - image.top) / h),
    bottom: unit((body.bottom - image.top) / h),
  };
}

/**
 * Убирает однотонный фон: заливка от краёв кадра по цвету углов.
 * tolerance — расстояние в RGB (0..255). Возвращает новый альфа-канал.
 */
export function floodFillBackground(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  tolerance: number,
): Uint8ClampedArray {
  const total = width * height;
  const alpha = new Uint8ClampedArray(total);
  for (let i = 0; i < total; i++) alpha[i] = rgba[i * 4 + 3]!;

  const corners = [0, width - 1, (height - 1) * width, total - 1]
    .filter((i) => alpha[i]! > 8)
    .map((i) => [rgba[i * 4]!, rgba[i * 4 + 1]!, rgba[i * 4 + 2]!] as const);

  const near2 = tolerance * tolerance;
  // Плавный градиент студийного фона: можно уйти дальше от углов, но мелкими шагами.
  const far2 = (tolerance * 1.8) ** 2;
  const step2 = Math.max(3, tolerance * 0.12) ** 2;

  const dist2 = (i: number, r: number, g: number, b: number) => {
    const o = i * 4;
    return (
      (rgba[o]! - r) ** 2 + (rgba[o + 1]! - g) ** 2 + (rgba[o + 2]! - b) ** 2
    );
  };
  const isBackground = (i: number, from: number): boolean => {
    if (alpha[i]! <= 8) return true;
    let best = Infinity;
    for (const [r, g, b] of corners) best = Math.min(best, dist2(i, r, g, b));
    if (best <= near2) return true;
    if (from < 0 || best > far2) return false;
    const o = from * 4;
    return dist2(i, rgba[o]!, rgba[o + 1]!, rgba[o + 2]!) <= step2;
  };

  const visited = new Uint8Array(total);
  const stack = new Int32Array(total);
  let size = 0;
  const visit = (i: number, from: number) => {
    if (visited[i] || !isBackground(i, from)) return;
    visited[i] = 1;
    stack[size++] = i;
  };
  for (let x = 0; x < width; x++) {
    visit(x, -1);
    visit((height - 1) * width + x, -1);
  }
  for (let y = 0; y < height; y++) {
    visit(y * width, -1);
    visit(y * width + width - 1, -1);
  }
  while (size > 0) {
    const i = stack[--size]!;
    const x = i % width;
    if (x > 0) visit(i - 1, i);
    if (x < width - 1) visit(i + 1, i);
    if (i >= width) visit(i - width, i);
    if (i < total - width) visit(i + width, i);
  }
  // Просвет внутри ручки не связан с краем кадра: убираем крупные пятна цвета фона.
  // Мелкие оставляем, это блики и фурнитура самой сумки.
  const inner = (i: number) =>
    !visited[i] && corners.some(([r, g, b]) => dist2(i, r, g, b) <= near2);
  forEachRegion(width, height, inner, (region) => {
    if (region.length >= Math.max(16, total * 0.004))
      for (const i of region) visited[i] = 1;
  });
  for (let i = 0; i < total; i++) if (visited[i]) alpha[i] = 0;
  return alpha;
}

/** Обходит связные области пикселей, для которых inside(i) истинно. */
function forEachRegion(
  width: number,
  height: number,
  inside: (i: number) => boolean,
  visit: (region: Int32Array) => void,
): void {
  const total = width * height;
  const seen = new Uint8Array(total);
  const queue = new Int32Array(total);
  for (let start = 0; start < total; start++) {
    if (seen[start] || !inside(start)) continue;
    let size = 0;
    const push = (i: number) => {
      if (seen[i] || !inside(i)) return;
      seen[i] = 1;
      queue[size++] = i;
    };
    push(start);
    for (let head = 0; head < size; head++) {
      const i = queue[head]!;
      const x = i % width;
      if (x > 0) push(i - 1);
      if (x < width - 1) push(i + 1);
      if (i >= width) push(i - width);
      if (i < total - width) push(i + width);
    }
    visit(queue.subarray(0, size));
  }
}

/**
 * Чистит маску нейросети: убирает крапинки вдали от сумки (иначе они раздувают
 * границы и ломают масштаб) и заливает мелкие дырки внутри неё.
 */
export function cleanMask(
  alpha: Uint8ClampedArray,
  width: number,
  height: number,
): Uint8ClampedArray {
  const out = alpha.slice();
  let largest = 0;
  const solid = (i: number) => alpha[i]! > 127;
  forEachRegion(width, height, solid, (r) => {
    largest = Math.max(largest, r.length);
  });
  if (largest === 0) return out;
  const keep = new Uint8Array(alpha.length);
  forEachRegion(width, height, solid, (r) => {
    if (r.length >= largest * 0.02) for (const i of r) keep[i] = 1;
  });
  forEachRegion(
    width,
    height,
    (i) => !keep[i],
    (r) => {
      if (r.length < largest * 0.004) for (const i of r) out[i] = 255;
    },
  );
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (keep[i] || out[i] === 255 || out[i] === 0) continue;
      // Полутон оставляем только рядом с сумкой: это мягкий край, а не шум.
      let near = false;
      for (let dy = -2; dy <= 2 && !near; dy++)
        for (let dx = -2; dx <= 2 && !near; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          near =
            nx >= 0 &&
            ny >= 0 &&
            nx < width &&
            ny < height &&
            keep[ny * width + nx] === 1;
        }
      if (!near) out[i] = 0;
    }
  // Яркие крапинки: плотные, но слишком маленькие области.
  forEachRegion(
    width,
    height,
    (i) => solid(i) && !keep[i],
    (r) => {
      if (r.length < largest * 0.02) for (const i of r) out[i] = 0;
    },
  );
  return out;
}

/** Доля непрозрачных пикселей: по ней видно, удалась ли заливка. */
export function opaqueShare(alpha: Uint8ClampedArray): number {
  let n = 0;
  for (const a of alpha) if (a > 16) n++;
  return alpha.length ? n / alpha.length : 0;
}

type Pick2 = (a: number, b: number) => number;

function slide(
  src: Uint8ClampedArray,
  w: number,
  h: number,
  r: number,
  pick: Pick2,
) {
  const tmp = new Uint8ClampedArray(src.length);
  const out = new Uint8ClampedArray(src.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let v = src[y * w + x]!;
      for (let d = 1; d <= r; d++) {
        v = pick(v, x >= d ? src[y * w + x - d]! : 0);
        v = pick(v, x + d < w ? src[y * w + x + d]! : 0);
      }
      tmp[y * w + x] = v;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let v = tmp[y * w + x]!;
      for (let d = 1; d <= r; d++) {
        v = pick(v, y >= d ? tmp[(y - d) * w + x]! : 0);
        v = pick(v, y + d < h ? tmp[(y + d) * w + x]! : 0);
      }
      out[y * w + x] = v;
    }
  return out;
}

/** «Убрать ореол»: сжимает маску на r пикселей. */
export function erodeAlpha(
  alpha: Uint8ClampedArray,
  w: number,
  h: number,
  r: number,
): Uint8ClampedArray {
  return r > 0 ? slide(alpha, w, h, Math.round(r), Math.min) : alpha.slice();
}

/** «Сгладить край»: размытие маски скользящим средним. */
export function featherAlpha(
  alpha: Uint8ClampedArray,
  w: number,
  h: number,
  r: number,
): Uint8ClampedArray {
  const n = Math.round(r);
  if (n <= 0) return alpha.slice();
  const blur = (
    src: Uint8ClampedArray,
    len: number,
    lines: number,
    step: number,
    lineStep: number,
  ) => {
    const out = new Uint8ClampedArray(src.length);
    const size = 2 * n + 1;
    for (let l = 0; l < lines; l++) {
      const at = (i: number) =>
        i < 0 || i >= len ? 0 : src[l * lineStep + i * step]!;
      let sum = 0;
      for (let i = -n; i <= n; i++) sum += at(i);
      for (let i = 0; i < len; i++) {
        out[l * lineStep + i * step] = Math.round(sum / size);
        sum += at(i + n + 1) - at(i - n);
      }
    }
    return out;
  };
  return blur(blur(alpha, w, h, 1, w), h, w, w, 1);
}

/**
 * Подсказка для линии «верх корпуса»: первая строка, где сумка занимает
 * больше 70% своей ширины. Тонкие ручки выше неё отсекаются.
 */
export function guessBody(
  alpha: Uint8ClampedArray,
  width: number,
  bounds: PixelBounds,
): PixelBounds {
  const counts: number[] = [];
  for (let y = bounds.top; y < bounds.bottom; y++) {
    let n = 0;
    for (let x = bounds.left; x < bounds.right; x++)
      if (alpha[y * width + x]! > 128) n++;
    counts.push(n);
  }
  const need = Math.max(...counts) * 0.7;
  const first = counts.findIndex((n) => n >= need);
  return { ...bounds, top: bounds.top + Math.max(0, first) };
}
