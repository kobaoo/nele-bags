"use client";

import { Minus, Plus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { BagPhoto } from "@/components/ui/BagPhoto";
import { ru } from "@/content/ru";
import { formatCm, formatPrice } from "@/lib/format";
import { cartLines, cartTotal, useCart } from "@/store/cart";

const qtyBtn =
  "inline-flex h-11 w-11 items-center justify-center hover:text-accent";

export function CartDrawer() {
  const { items, isOpen, setOpen, setQty } = useCart();
  const ref = useRef<HTMLDialogElement>(null);
  const lines = cartLines(items);

  useEffect(() => {
    if (isOpen) ref.current?.showModal();
    else ref.current?.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      onClose={() => setOpen(false)}
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
      aria-labelledby="cart-title"
      className="my-0 ml-auto mr-0 h-dvh w-full max-w-[460px] bg-paper transition-transform duration-500 ease-(--ease) open:starting:translate-x-full"
    >
      <div className="flex h-full flex-col px-6 pb-6">
        <div className="flex items-center justify-between py-5">
          <h2 id="cart-title" className="text-4xl">
            {ru.cart.title}
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={ru.nav.close}
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center hover:text-accent"
          >
            <X size={24} strokeWidth={1.5} />
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="my-auto">
            <p className="font-serif text-3xl">{ru.cart.empty}</p>
            <p className="mt-2 text-ink-soft">{ru.cart.emptyText}</p>
            <Link
              href="/catalog"
              onClick={() => setOpen(false)}
              className="btn btn-ghost mt-6"
            >
              {ru.home.heroCta}
            </Link>
          </div>
        ) : (
          <>
            <ul className="-mx-6 flex-1 overflow-y-auto px-6">
              {lines.map((l) => (
                <li
                  key={`${l.slug}-${l.color}`}
                  className="flex gap-4 border-t border-line py-5"
                >
                  <Link
                    href={`/bag/${l.slug}`}
                    onClick={() => setOpen(false)}
                    className="relative h-28 w-24 shrink-0 bg-paper-2"
                  >
                    <BagPhoto
                      src={
                        l.bag.colors.find((c) => c.name === l.color)?.image ??
                        l.bag.cutout
                      }
                      alt={l.bag.name}
                      sizes="96px"
                      className="object-contain p-2"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <p className="font-serif text-2xl font-semibold leading-none">
                        {l.bag.name}
                      </p>
                      <p className="whitespace-nowrap">{formatPrice(l.sum)}</p>
                    </div>
                    <p className="mt-1 text-sm text-ink-soft">
                      {l.color}, {formatCm(l.bag.dims.width)} ×{" "}
                      {formatCm(l.bag.dims.height)} {ru.common.cm}
                    </p>
                    <div className="-mb-2 -ml-3 mt-auto flex items-center">
                      <button
                        type="button"
                        className={qtyBtn}
                        aria-label={ru.cart.less}
                        onClick={() => setQty(l.slug, l.color, l.qty - 1)}
                      >
                        <Minus size={16} />
                      </button>
                      <span
                        className="min-w-6 text-center"
                        aria-label={`${ru.cart.qty}: ${l.qty}`}
                      >
                        {l.qty}
                      </span>
                      <button
                        type="button"
                        className={qtyBtn}
                        aria-label={ru.cart.more}
                        onClick={() => setQty(l.slug, l.color, l.qty + 1)}
                      >
                        <Plus size={16} />
                      </button>
                      <button
                        type="button"
                        className="link ml-auto py-2 text-sm"
                        onClick={() => setQty(l.slug, l.color, 0)}
                      >
                        {ru.cart.remove}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-ink pt-4">
              <p className="mb-4 flex items-baseline justify-between">
                <span>{ru.cart.total}</span>
                <span className="font-serif text-3xl font-semibold">
                  {formatPrice(cartTotal(items))}
                </span>
              </p>
              <Link
                href="/checkout"
                onClick={() => setOpen(false)}
                className="btn btn-primary w-full"
              >
                {ru.cart.checkout}
              </Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
