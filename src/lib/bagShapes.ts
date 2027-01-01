import type { BagType } from "@/data/types";

/**
 * Силуэты корпуса сумки. Каждый путь заполняет прямоугольник 0..w × 0..h
 * ровно по границам — на этом держится точность масштаба в Примерочной.
 * Файл без рантайм-импортов: его же использует scripts/generate-art.ts.
 */
const n = (v: number): string => (Math.round(v * 100) / 100).toString();

export function bodyPath(type: BagType, w: number, h: number): string {
  const m = Math.min(w, h);
  switch (type) {
    case "case":
    case "clutch": {
      const r = m * 0.09;
      return `M${n(r)} 0H${n(w - r)}Q${n(w)} 0 ${n(w)} ${n(r)}V${n(h - r)}Q${n(w)} ${n(h)} ${n(w - r)} ${n(h)}H${n(r)}Q0 ${n(h)} 0 ${n(h - r)}V${n(r)}Q0 0 ${n(r)} 0Z`;
    }
    case "travel":
    case "baguette": {
      const r = m * 0.16;
      const b = m * 0.34;
      return `M${n(r)} 0H${n(w - r)}C${n(w - r * 0.3)} 0 ${n(w)} ${n(r * 0.4)} ${n(w)} ${n(r)}V${n(h - b)}C${n(w)} ${n(h - b * 0.3)} ${n(w - b * 0.3)} ${n(h)} ${n(w - b)} ${n(h)}H${n(b)}C${n(b * 0.3)} ${n(h)} 0 ${n(h - b * 0.3)} 0 ${n(h - b)}V${n(r)}C0 ${n(r * 0.4)} ${n(r * 0.3)} 0 ${n(r)} 0Z`;
    }
    case "crossbody": {
      const r = m * 0.2;
      const b = m * 0.46;
      return `M${n(r)} 0H${n(w - r)}C${n(w - r * 0.3)} 0 ${n(w)} ${n(r * 0.3)} ${n(w)} ${n(r)}V${n(h - b)}C${n(w)} ${n(h - b * 0.35)} ${n(w - b * 0.4)} ${n(h)} ${n(w - b)} ${n(h)}H${n(b)}C${n(b * 0.4)} ${n(h)} 0 ${n(h - b * 0.35)} 0 ${n(h - b)}V${n(r)}C0 ${n(r * 0.3)} ${n(r * 0.3)} 0 ${n(r)} 0Z`;
    }
    case "tote": {
      const i = w * 0.055;
      const r = m * 0.07;
      return `M0 0H${n(w)}L${n(w - i)} ${n(h - r)}Q${n(w - i - r * 0.1)} ${n(h)} ${n(w - i - r)} ${n(h)}H${n(i + r)}Q${n(i + r * 0.1)} ${n(h)} ${n(i)} ${n(h - r)}Z`;
    }
    case "shopper": {
      const r = m * 0.05;
      const i = w * 0.02;
      return `M0 0Q${n(w / 2)} ${n(h * 0.035)} ${n(w)} 0C${n(w - i)} ${n(h * 0.35)} ${n(w - i)} ${n(h * 0.65)} ${n(w)} ${n(h - r)}Q${n(w)} ${n(h)} ${n(w - r)} ${n(h)}H${n(r)}Q0 ${n(h)} 0 ${n(h - r)}C${n(i)} ${n(h * 0.65)} ${n(i)} ${n(h * 0.35)} 0 0Z`;
    }
    case "bowling": {
      const s = h * 0.34;
      const r = m * 0.08;
      return `M${n(w * 0.3)} 0H${n(w * 0.7)}C${n(w * 0.86)} 0 ${n(w)} ${n(s * 0.45)} ${n(w)} ${n(s)}V${n(h - r)}Q${n(w)} ${n(h)} ${n(w - r)} ${n(h)}H${n(r)}Q0 ${n(h)} 0 ${n(h - r)}V${n(s)}C0 ${n(s * 0.45)} ${n(w * 0.14)} 0 ${n(w * 0.3)} 0Z`;
    }
    case "backpack": {
      const t = Math.min(w * 0.46, h * 0.42);
      const r = m * 0.16;
      return `M${n(t)} 0H${n(w - t)}C${n(w - t * 0.4)} 0 ${n(w)} ${n(t * 0.42)} ${n(w)} ${n(t)}V${n(h - r)}C${n(w)} ${n(h - r * 0.3)} ${n(w - r * 0.3)} ${n(h)} ${n(w - r)} ${n(h)}H${n(r)}C${n(r * 0.3)} ${n(h)} 0 ${n(h - r * 0.3)} 0 ${n(h - r)}V${n(t)}C0 ${n(t * 0.42)} ${n(t * 0.4)} 0 ${n(t)} 0Z`;
    }
  }
}

/** Дуга ручки: вершина ровно на высоте drop над корпусом. Пустая строка — ручки нет. */
export function handlePath(
  type: BagType,
  w: number,
  h: number,
  drop: number,
): string {
  if (drop <= 0 || type === "clutch" || type === "crossbody") return "";
  const [from, y0] =
    type === "baguette"
      ? [0.05, h * 0.1]
      : type === "backpack"
        ? [0.38, h * 0.03]
        : [0.27, h * 0.16];
  const x1 = w * from;
  const x2 = w - x1;
  // Вершина кубической кривой: 0.75·c + 0.25·y0 = −drop.
  const c = (-drop - 0.25 * y0) / 0.75;
  const inset = type === "baguette" ? w * 0.16 : 0;
  return `M${n(x1)} ${n(y0)}C${n(x1 + inset)} ${n(c)} ${n(x2 - inset)} ${n(c)} ${n(x2)} ${n(y0)}`;
}

/** Линия клапана / кармана — для условного силуэта «свои размеры». */
export function flapPath(type: BagType, w: number, h: number): string {
  switch (type) {
    case "clutch":
      return `M0 ${n(h * 0.08)}L${n(w * 0.46)} ${n(h * 0.6)}Q${n(w / 2)} ${n(h * 0.66)} ${n(w * 0.54)} ${n(h * 0.6)}L${n(w)} ${n(h * 0.08)}`;
    case "baguette":
      return `M0 ${n(h * 0.3)}C0 ${n(h * 0.58)} ${n(w * 0.06)} ${n(h * 0.6)} ${n(w * 0.16)} ${n(h * 0.6)}H${n(w * 0.84)}C${n(w * 0.94)} ${n(h * 0.6)} ${n(w)} ${n(h * 0.58)} ${n(w)} ${n(h * 0.3)}`;
    case "crossbody":
      return `M0 ${n(h * 0.24)}C${n(w * 0.02)} ${n(h * 0.56)} ${n(w * 0.24)} ${n(h * 0.68)} ${n(w / 2)} ${n(h * 0.68)}S${n(w * 0.98)} ${n(h * 0.56)} ${n(w)} ${n(h * 0.24)}`;
    case "case":
      return `M0 ${n(h * 0.34)}H${n(w)}M0 ${n(h * 0.4)}H${n(w)}`;
    case "bowling":
      return `M${n(w * 0.06)} ${n(h * 0.16)}H${n(w * 0.94)}`;
    case "travel":
      return `M${n(w * 0.24)} 0V${n(h)}M${n(w * 0.76)} 0V${n(h)}`;
    case "tote":
      return `M${n(w * 0.012)} ${n(h * 0.16)}H${n(w * 0.988)}`;
    case "shopper":
      return `M${n(w * 0.015)} ${n(h * 0.72)}H${n(w * 0.985)}`;
    case "backpack":
      return `M0 ${n(h * 0.4)}C${n(w * 0.1)} ${n(h * 0.52)} ${n(w * 0.9)} ${n(h * 0.52)} ${n(w)} ${n(h * 0.4)}M${n(w * 0.16)} ${n(h * 0.92)}V${n(h * 0.62)}H${n(w * 0.84)}V${n(h * 0.92)}`;
  }
}
