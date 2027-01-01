import type { BagDims } from "@/data/types";

export interface Dims {
  width: number;
  height: number;
  /** толщина */
  depth: number;
}

/** Внутренние размеры: минус швы и подкладка по ширине, минус молния по высоте. */
export function innerDims(bag: BagDims): Dims {
  return { width: bag.width - 2, height: bag.height - 1, depth: bag.depth };
}

/** Помещается ли предмет в сумку (с учётом поворота на 90°). */
export function fitsInside(item: Dims, bag: BagDims): boolean {
  const inner = innerDims(bag);
  if (item.depth > inner.depth) return false;
  const upright = item.width <= inner.width && item.height <= inner.height;
  const rotated = item.height <= inner.width && item.width <= inner.height;
  return upright || rotated;
}
