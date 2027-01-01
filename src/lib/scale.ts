import type { Bag, BagDims, BodyFractions, Wear } from "@/data/types";

/** Высота мира на сцене, см. Всё рисуется через pxPerCm = высота сцены / 200. */
export const WORLD_CM = 200;
export const PERSON_MIN = 145;
export const PERSON_MAX = 195;
export const PERSON_DEFAULT = 165;
export const BAG_MIN_CM = 5;
export const BAG_MAX_CM = 80;

/** Анатомические точки как доли роста, считая от пола. */
export const ANCHORS = { shoulder: 0.82, hip: 0.53, wrist: 0.48 } as const;
export type AnchorPoint = keyof typeof ANCHORS;

/** Значения, если у сумки не указана длина ручки/ремня. */
export const DEFAULT_HANDLE_DROP = 10;
export const DEFAULT_STRAP_DROP = 28;

export interface Point {
  x: number;
  y: number;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function cmToPx(cm: number, pxPerCm: number): number {
  return cm * pxPerCm;
}

export function pxPerCmFromStage(
  stageHeightPx: number,
  worldCm = WORLD_CM,
): number {
  if (worldCm <= 0) throw new RangeError("worldCm must be positive");
  return stageHeightPx / worldCm;
}

export function pxPerCmFromPhoto(
  headPx: Point,
  feetPx: Point,
  heightCm: number,
): number {
  if (heightCm <= 0) throw new RangeError("heightCm must be positive");
  return Math.hypot(feetPx.x - headPx.x, feetPx.y - headPx.y) / heightCm;
}

/** Высота точки тела над полом, см. */
export function anchorY(point: AnchorPoint, personHeightCm: number): number {
  return ANCHORS[point] * personHeightCm;
}

/** Высота верха корпуса сумки над полом, см. */
export function bagTopCm(
  bag: BagDims,
  wear: Wear,
  personHeightCm: number,
  /** Где висит ручка в режиме «В руке»: зависит от позы. */
  handShare: number = ANCHORS.wrist,
): number {
  switch (wear) {
    case "hand":
      return (
        handShare * personHeightCm - (bag.handleDrop ?? DEFAULT_HANDLE_DROP)
      );
    case "shoulder":
      return (
        anchorY("shoulder", personHeightCm) -
        (bag.strapDrop ?? DEFAULT_STRAP_DROP)
      );
    case "crossbody":
      // Центр корпуса — на уровне бедра.
      return anchorY("hip", personHeightCm) + bag.height / 2;
  }
}

/** Не даёт сумке провалиться под пол (например, высокая сумка в руке). */
export function clampAboveFloor(topCm: number, heightCm: number): number {
  return Math.max(topCm, heightCm);
}

/**
 * Прямоугольник всей картинки, при котором корпус сумки (cutoutBody)
 * занимает ровно width × height, начиная с точки body.
 */
export function imageBoxForBody(body: Box, fractions: BodyFractions): Box {
  const fw = fractions.right - fractions.left;
  const fh = fractions.bottom - fractions.top;
  if (fw <= 0 || fh <= 0) throw new RangeError("Empty cutoutBody");
  const width = body.width / fw;
  const height = body.height / fh;
  return {
    x: body.x - fractions.left * width,
    y: body.y - fractions.top * height,
    width,
    height,
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export type SizeClass = "S" | "M" | "L";

/** S < 22 см, M 22–32, L > 32 — по ширине. */
export function sizeClass(bag: Pick<Bag, "dims">): SizeClass {
  if (bag.dims.width < 22) return "S";
  return bag.dims.width <= 32 ? "M" : "L";
}
