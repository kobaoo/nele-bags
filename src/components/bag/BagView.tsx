"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Accordion } from "@/components/ui/Accordion";
import { FavoriteButton } from "@/components/ui/FavoriteButton";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { PriceTag } from "@/components/ui/PriceTag";
import { ru } from "@/content/ru";
import type { Bag } from "@/data/types";
import { formatNumber } from "@/lib/format";
import { useCart } from "@/store/cart";
import { Gallery } from "./Gallery";

const t = ru.bag;

/** Первый экран страницы сумки: галерея, цвет, корзина. */
export function BagView({ bag }: { bag: Bag }) {
  const [color, setColor] = useState(bag.colors[0]);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2200);
    return () => clearTimeout(timer);
  }, [added]);

  const isBase = color === bag.colors[0];
  const images =
    color?.image && !isBase ? [color.image, ...bag.images] : bag.images;

  return (
    <div className="grid gap-10 md:grid-cols-12 md:gap-8">
      <div className="-mx-[clamp(1.25rem,4vw,4rem)] max-md:[&_button]:first:ml-5 md:col-span-7 md:mx-0">
        <Gallery
          key={color?.name}
          slug={bag.slug}
          name={bag.name}
          images={images}
        />
      </div>
      <div className="md:col-span-5 md:pl-6 lg:pl-12">
        <div className="tag-host md:sticky md:top-28">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-serif text-3xl text-accent">
                {formatNumber(bag.number)}
              </p>
              <h1 className="text-[clamp(2.8rem,5.4vw,5.2rem)] leading-none">
                {bag.name}
              </h1>
              <p className="mt-3 text-ink-soft">{ru.types[bag.type]}</p>
            </div>
            <PriceTag
              price={bag.price}
              dims={bag.dims}
              className="-mt-3 w-40 shrink-0 md:w-36 xl:w-48"
            />
          </div>
          <p className="mt-6 max-w-[46ch] text-lg leading-relaxed">
            {bag.description}
          </p>

          <fieldset className="mt-6">
            <legend className="text-[15px]">
              {t.colorLabel}: <span className="font-bold">{color?.name}</span>
            </legend>
            <div className="-ml-1.5 mt-1 flex">
              {bag.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  aria-label={c.name}
                  aria-pressed={c === color}
                  onClick={() => setColor(c)}
                  className="inline-flex h-12 w-12 items-center justify-center"
                >
                  <span
                    style={{ background: c.hex }}
                    className={`h-8 w-8 rounded-full border border-ink/25 ${c === color ? "outline outline-2 outline-offset-3 outline-accent" : ""}`}
                  />
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 flex flex-wrap gap-3">
            <MagneticButton
              className="btn-primary"
              onClick={() => {
                add(bag.slug, color?.name ?? "");
                setAdded(true);
                setOpen(true);
              }}
            >
              {added ? ru.common.inCart : ru.common.toCart}
            </MagneticButton>
            <FavoriteButton slug={bag.slug} name={bag.name} withLabel />
          </div>
          <Link
            href={`/fit?bag=${bag.slug}`}
            className="link mt-4 inline-flex min-h-11 items-center"
            data-cursor={ru.cursor.fit}
          >
            {t.tryOn}
          </Link>

          <div className="mt-8">
            <Accordion
              items={[
                { title: t.material, text: bag.material },
                { title: t.care, text: t.careText },
                { title: t.delivery, text: t.deliveryText },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
