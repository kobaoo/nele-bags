export type BagType =
  | "tote"
  | "crossbody"
  | "clutch"
  | "shopper"
  | "backpack"
  | "baguette"
  | "bowling"
  | "case"
  | "travel";

export type Wear = "hand" | "shoulder" | "crossbody";
export type Occasion = "everyday" | "evening" | "travel" | "work";

export interface BagDims {
  /** см, по горизонтали */
  width: number;
  /** см, корпус без ручек */
  height: number;
  /** см */
  depth: number;
  /** см, высота ручки над корпусом */
  handleDrop?: number;
  /** см, макс. длина ремня от плеча до верха сумки */
  strapDrop?: number;
}

/** Доли картинки (0..1), которые занимает корпус сумки без ручек. */
export interface BodyFractions {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface BagColor {
  name: string;
  hex: string;
  image?: string;
}

export interface Bag {
  slug: string;
  number: number;
  name: string;
  type: BagType;
  price: number;
  colors: BagColor[];
  dims: BagDims;
  wear: Wear[];
  cutout: string;
  /** Нет — значит, чистой вырезки ещё нет, и в Примерочной стоит условный силуэт. */
  cutoutBody?: BodyFractions;
  images: string[];
  material: string;
  description: string;
  tags: string[];
  occasion: Occasion[];
}
