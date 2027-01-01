import type { Dims } from "@/lib/fits";

export type RefObjectId =
  | "phone"
  | "a4"
  | "bottle"
  | "laptop"
  | "wallet"
  | "book"
  | "umbrella"
  | "cosmetics"
  | "keys";

export interface RefObjectData extends Dims {
  id: RefObjectId;
  name: string;
  /** Показывать чипсом в Примерочной (ключи нужны только для «Что помещается»). */
  onStage: boolean;
}

/** Реальные размеры, см. */
export const refObjects: RefObjectData[] = [
  {
    id: "phone",
    name: "Смартфон",
    width: 7.2,
    height: 14.7,
    depth: 0.8,
    onStage: true,
  },
  {
    id: "a4",
    name: "Лист A4",
    width: 21,
    height: 29.7,
    depth: 0.3,
    onStage: true,
  },
  {
    id: "bottle",
    name: "Бутылка 0,5 л",
    width: 6.5,
    height: 21,
    depth: 6.5,
    onStage: true,
  },
  {
    id: "laptop",
    name: "Ноутбук 13″",
    width: 30.4,
    height: 21.5,
    depth: 1.5,
    onStage: true,
  },
  {
    id: "wallet",
    name: "Кошелёк",
    width: 19,
    height: 10,
    depth: 2.5,
    onStage: true,
  },
  { id: "book", name: "Книга", width: 13, height: 20, depth: 2, onStage: true },
  {
    id: "umbrella",
    name: "Зонт",
    width: 6,
    height: 25,
    depth: 5,
    onStage: true,
  },
  {
    id: "cosmetics",
    name: "Косметичка",
    width: 20,
    height: 12,
    depth: 6,
    onStage: true,
  },
  {
    id: "keys",
    name: "Ключи",
    width: 5,
    height: 9,
    depth: 1.5,
    onStage: false,
  },
];

export function getRefObject(id: RefObjectId): RefObjectData {
  const found = refObjects.find((o) => o.id === id);
  if (!found) throw new Error(`Unknown ref object: ${id}`);
  return found;
}
