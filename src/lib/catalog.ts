import type { Bag, BagType, Occasion } from "@/data/types";
import { type SizeClass, sizeClass } from "@/lib/scale";

export type Sort = "new" | "cheap" | "expensive";

export interface Filters {
  types: BagType[];
  colors: string[];
  sizes: SizeClass[];
  occasion?: Occasion;
  min?: number;
  max?: number;
  sort: Sort;
}

export const TYPES: BagType[] = [
  "tote",
  "crossbody",
  "clutch",
  "shopper",
  "backpack",
  "baguette",
  "bowling",
  "case",
  "travel",
];
export const SIZES: SizeClass[] = ["S", "M", "L"];
export const OCCASIONS: Occasion[] = ["everyday", "evening", "travel", "work"];
const SORTS: Sort[] = ["new", "cheap", "expensive"];

const pick = <T extends string>(
  raw: string | null,
  allowed: readonly T[],
): T[] => {
  const got = (raw ?? "").split(",");
  return allowed.filter((a) => got.includes(a));
};
const num = (raw: string | null): number | undefined => {
  const n = Number(raw);
  return raw && Number.isFinite(n) && n >= 0 ? n : undefined;
};

/** ?type=tote&size=M&color=Кобальт&min=30000&sort=cheap */
export function parseFilters(
  q: URLSearchParams,
  colors: readonly string[],
): Filters {
  return {
    types: pick(q.get("type"), TYPES),
    sizes: pick(q.get("size"), SIZES),
    colors: pick(q.get("color"), colors),
    occasion: pick(q.get("occasion"), OCCASIONS)[0],
    min: num(q.get("min")),
    max: num(q.get("max")),
    sort: pick(q.get("sort"), SORTS)[0] ?? "new",
  };
}

export function filtersToQuery(f: Filters): string {
  const q = new URLSearchParams();
  if (f.types.length) q.set("type", f.types.join(","));
  if (f.sizes.length) q.set("size", f.sizes.join(","));
  if (f.colors.length) q.set("color", f.colors.join(","));
  if (f.occasion) q.set("occasion", f.occasion);
  if (f.min !== undefined) q.set("min", String(f.min));
  if (f.max !== undefined) q.set("max", String(f.max));
  if (f.sort !== "new") q.set("sort", f.sort);
  return q.toString().replace(/%2C/g, ",");
}

export function applyFilters(bags: readonly Bag[], f: Filters): Bag[] {
  const isNew = (b: Bag) => (b.tags.includes("new") ? 0 : 1);
  return bags
    .filter(
      (b) =>
        (!f.types.length || f.types.includes(b.type)) &&
        (!f.sizes.length || f.sizes.includes(sizeClass(b))) &&
        (!f.colors.length || b.colors.some((c) => f.colors.includes(c.name))) &&
        (!f.occasion || b.occasion.includes(f.occasion)) &&
        (f.min === undefined || b.price >= f.min) &&
        (f.max === undefined || b.price <= f.max),
    )
    .sort((a, b) =>
      f.sort === "cheap"
        ? a.price - b.price
        : f.sort === "expensive"
          ? b.price - a.price
          : isNew(a) - isNew(b) || a.number - b.number,
    );
}

/** Похожие: тот же тип, затем общий повод, затем близкий размер. */
export function similarBags(bags: readonly Bag[], bag: Bag, count = 3): Bag[] {
  const score = (b: Bag) =>
    (b.type === bag.type ? 4 : 0) +
    b.occasion.filter((o) => bag.occasion.includes(o)).length * 2 -
    Math.abs(b.dims.width - bag.dims.width) / 10;
  return bags
    .filter((b) => b.slug !== bag.slug)
    .sort((a, b) => score(b) - score(a))
    .slice(0, count);
}
