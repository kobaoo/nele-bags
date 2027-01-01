import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getBag } from "@/data/products";

export interface CartItem {
  slug: string;
  color: string;
  qty: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  add: (slug: string, color: string) => void;
  setQty: (slug: string, color: string, qty: number) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
}

const same = (i: CartItem, slug: string, color: string) =>
  i.slug === slug && i.color === color;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      add: (slug, color) =>
        set((s) => ({
          items: s.items.some((i) => same(i, slug, color))
            ? s.items.map((i) =>
                same(i, slug, color) ? { ...i, qty: i.qty + 1 } : i,
              )
            : [...s.items, { slug, color, qty: 1 }],
        })),
      setQty: (slug, color, qty) =>
        set((s) => ({
          items:
            qty <= 0
              ? s.items.filter((i) => !same(i, slug, color))
              : s.items.map((i) => (same(i, slug, color) ? { ...i, qty } : i)),
        })),
      clear: () => set({ items: [] }),
      setOpen: (isOpen) => set({ isOpen }),
    }),
    {
      name: "nele-cart",
      skipHydration: true,
      partialize: (s) => ({ items: s.items }),
    },
  ),
);

/** Строки корзины с товаром; снятые с продажи сумки пропускаются. */
export function cartLines(items: CartItem[]) {
  return items.flatMap((item) => {
    const bag = getBag(item.slug);
    return bag ? [{ ...item, bag, sum: bag.price * item.qty }] : [];
  });
}

export const cartTotal = (items: CartItem[]): number =>
  cartLines(items).reduce((acc, l) => acc + l.sum, 0);
export const cartCount = (items: CartItem[]): number =>
  cartLines(items).reduce((acc, l) => acc + l.qty, 0);
