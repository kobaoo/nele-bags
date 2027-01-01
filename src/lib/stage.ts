import type { Bag, BagDims, BagType, BodyFractions, Wear } from "@/data/types";
import type { Dims } from "@/lib/fits";
import {
  PERSON_X,
  personPoses,
  POSE_DEFAULT,
  type PoseId,
} from "@/lib/personShape";
import { ANCHORS, bagTopCm, type Box, clampAboveFloor } from "@/lib/scale";

export type WearMode = Wear | "free";

/** Сумка на сцене, независимо от источника. Все размеры в см. */
export interface StageBag {
  id: string;
  kind: "catalog" | "custom" | "photo";
  label: string;
  type: BagType;
  dims: BagDims;
  wear: Wear[];
  image?: string;
  body?: BodyFractions;
}

/** x — центр относительно оси человека, y — низ над полом, см. */
export interface CmPos {
  x: number;
  y: number;
}

const CUSTOM_WEAR: Record<BagType, Wear[]> = {
  tote: ["hand", "shoulder", "crossbody"],
  shopper: ["shoulder", "hand"],
  crossbody: ["crossbody", "shoulder"],
  clutch: ["hand"],
  baguette: ["shoulder", "hand"],
  backpack: ["shoulder", "hand"],
  bowling: ["shoulder", "hand"],
  case: ["hand"],
  travel: ["hand", "shoulder", "crossbody"],
};

export function defaultHandleDrop(type: BagType, height: number): number {
  switch (type) {
    case "clutch":
    case "crossbody":
      return 0;
    case "backpack":
    case "case":
      return 6;
    case "shopper":
      return 24;
    case "baguette":
    case "bowling":
      return 20;
    case "tote":
    case "travel":
      return Math.min(16, Math.max(8, height * 0.55));
  }
}

export function catalogBag(bag: Bag): StageBag {
  return {
    id: bag.slug,
    kind: "catalog",
    label: bag.name,
    type: bag.type,
    dims: bag.dims,
    wear: bag.wear,
    image: bag.cutoutBody && bag.cutout,
    body: bag.cutoutBody,
  };
}

export function customBag(
  type: BagType,
  dims: BagDims,
  label: string,
): StageBag {
  const full: BagDims = {
    ...dims,
    handleDrop: dims.handleDrop ?? defaultHandleDrop(type, dims.height),
  };
  return {
    id: `custom-${type}-${full.width}x${full.height}x${full.depth}`,
    kind: "custom",
    label,
    type,
    dims: full,
    wear: CUSTOM_WEAR[type],
  };
}

/** Где стоит сумка при выбранном способе ношения. */
export function bagPosition(
  bag: StageBag,
  wear: Wear,
  personHeight: number,
  pose: PoseId = POSE_DEFAULT,
): CmPos {
  const { hand } = personPoses[pose];
  const top = clampAboveFloor(
    bagTopCm(bag.dims, wear, personHeight, hand.y),
    bag.dims.height,
  );
  const x =
    wear === "hand"
      ? hand.x * personHeight
      : wear === "shoulder"
        ? PERSON_X.shoulder * personHeight + Math.min(8, bag.dims.width * 0.18)
        : PERSON_X.hip * personHeight;
  return { x, y: top - bag.dims.height };
}

/** Нужно ли рисовать ремень отдельно или ручка уже есть на самой сумке. */
export function needsStrap(bag: StageBag, mode: WearMode): boolean {
  if (mode === "crossbody") return true;
  if (mode !== "shoulder") return false;
  return !bag.dims.handleDrop || bag.dims.handleDrop !== bag.dims.strapDrop;
}

/** Точка плеча, через которую идёт ремень: для кросс-боди — противоположное. */
export function strapAnchor(mode: "shoulder" | "crossbody", h: number): CmPos {
  const side = mode === "crossbody" ? -0.085 : PERSON_X.shoulder * 0.9;
  return { x: side * h, y: (ANCHORS.shoulder + 0.012) * h };
}

/**
 * Расставляет предметы на полу по обе стороны человека, не залезая друг на друга,
 * пока хватает ширины сцены. Возвращает центры x.
 */
export function floorSlot(
  existing: { x: number; width: number }[],
  width: number,
  halfStage: number,
  personHalf = 24,
  gap = 4,
): number {
  const overlaps = (x: number) =>
    existing.some((e) => Math.abs(e.x - x) < (e.width + width) / 2 + gap * 0.9);
  for (let d = personHalf + width / 2; d + width / 2 <= halfStage; d += 2) {
    if (!overlaps(-d)) return -d;
    if (!overlaps(d)) return d;
  }
  return 0;
}

export interface CompareLayout {
  personX: number;
  personBehind: boolean;
  centers: number[];
}

/** Сравнение: человек слева, сумки в ряд; если тесно — человек уходит на фон. */
export function compareLayout(
  widths: number[],
  stageWidthCm: number,
  leftReserve: number,
  personWidth = 62,
): CompareLayout {
  const sum = widths.reduce((a, b) => a + b, 0);
  const free = stageWidthCm - leftReserve;
  const sideBySide = sum + personWidth + 8 * (widths.length + 1) <= free;
  const room = sideBySide ? free - personWidth : free;
  const gap = Math.max(2, (room - sum) / (widths.length + 1));
  const capped = Math.min(gap, 26);
  const used = sum + capped * (widths.length + 1);
  const start =
    leftReserve + (sideBySide ? personWidth : 0) + (room - used) / 2;
  let cursor = start;
  const centers = widths.map((w) => {
    cursor += capped;
    const c = cursor + w / 2;
    cursor += w;
    return c;
  });
  return {
    personX: sideBySide
      ? start - personWidth / 2 + capped / 2
      : leftReserve + free / 2,
    personBehind: !sideBySide,
    centers,
  };
}

/** Центр предмета попал в корпус сумки. */
export function isOverBag(
  item: Dims & CmPos,
  bag: BagDims,
  bagPos: CmPos,
): boolean {
  const cy = item.y + item.height / 2;
  return (
    Math.abs(item.x - bagPos.x) <= bag.width / 2 &&
    cy >= bagPos.y &&
    cy <= bagPos.y + bag.height
  );
}

/** Прямоугольник корпуса в пикселях сцены. */
export function bodyBox(
  dims: BagDims,
  pos: CmPos,
  k: number,
  originX: number,
  floorY: number,
): Box {
  return {
    x: originX + (pos.x - dims.width / 2) * k,
    y: floorY - (pos.y + dims.height) * k,
    width: dims.width * k,
    height: dims.height * k,
  };
}
