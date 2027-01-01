import type { BagType, Wear } from "@/data/types";
import { refObjects, type RefObjectId } from "@/data/refObjects";
import { POSE_DEFAULT, POSE_IDS, type PoseId } from "@/lib/personShape";
import { BAG_MAX_CM, BAG_MIN_CM, PERSON_MAX, PERSON_MIN } from "@/lib/scale";

export interface CustomSpec {
  type: BagType;
  width: number;
  height: number;
  depth: number;
  strapDrop?: number;
}

export interface FitUrlState {
  bag?: string;
  custom?: CustomSpec;
  height?: number;
  pose?: PoseId;
  wear?: Wear;
  items?: RefObjectId[];
  compare?: string[];
}

const TYPES: BagType[] = [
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
const WEARS: Wear[] = ["hand", "shoulder", "crossbody"];

/** /fit?bag=mira&h=168&wear=shoulder или /fit?type=tote&size=28x22x10&strap=30 */
export function encodeFitUrl(s: FitUrlState): string {
  const parts: string[] = [];
  const add = (k: string, v: string | number) =>
    parts.push(`${k}=${encodeURIComponent(v).replace(/%2C/g, ",")}`);
  if (s.bag) add("bag", s.bag);
  else if (s.custom) {
    add("type", s.custom.type);
    add("size", [s.custom.width, s.custom.height, s.custom.depth].join("x"));
    if (s.custom.strapDrop) add("strap", s.custom.strapDrop);
  }
  if (s.height) add("h", s.height);
  if (s.pose && s.pose !== POSE_DEFAULT) add("pose", s.pose);
  if (s.wear) add("wear", s.wear);
  if (s.items?.length) add("items", s.items.join(","));
  if (s.compare?.length) add("compare", s.compare.join(","));
  return parts.join("&");
}

const inRange = (v: number, min: number, max: number) =>
  Number.isFinite(v) && v >= min && v <= max;

/** Чужие и битые значения молча отбрасываются. */
export function decodeFitUrl(query: string): FitUrlState {
  const q = new URLSearchParams(query);
  const out: FitUrlState = {};
  const bag = q.get("bag");
  if (bag) out.bag = bag;

  const type = TYPES.find((t) => t === q.get("type"));
  const [width = NaN, height = NaN, depth = NaN] = (q.get("size") ?? "")
    .split("x")
    .map(Number);
  if (
    !bag &&
    type &&
    inRange(width, BAG_MIN_CM, BAG_MAX_CM) &&
    inRange(height, BAG_MIN_CM, BAG_MAX_CM) &&
    inRange(depth, 1, BAG_MAX_CM)
  ) {
    out.custom = { type, width, height, depth };
    const strap = Number(q.get("strap") ?? NaN);
    if (inRange(strap, BAG_MIN_CM, BAG_MAX_CM)) out.custom.strapDrop = strap;
  }

  const h = Number(q.get("h") ?? NaN);
  if (inRange(h, PERSON_MIN, PERSON_MAX)) out.height = Math.round(h);
  const pose = POSE_IDS.find((p) => p === q.get("pose"));
  if (pose) out.pose = pose;
  const wear = WEARS.find((w) => w === q.get("wear"));
  if (wear) out.wear = wear;

  const items = (q.get("items") ?? "").split(",");
  const known = refObjects.filter((o) => o.onStage && items.includes(o.id));
  if (known.length) out.items = known.map((o) => o.id);
  const compare = (q.get("compare") ?? "").split(",").filter(Boolean);
  if (compare.length) out.compare = [...new Set(compare)].slice(0, 3);
  return out;
}
