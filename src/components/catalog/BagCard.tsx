"use client";

import { Ruler as RulerIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { BagPhoto } from "@/components/ui/BagPhoto";
import { FavoriteButton } from "@/components/ui/FavoriteButton";
import { PriceTag } from "@/components/ui/PriceTag";
import { ru } from "@/content/ru";
import type { Bag } from "@/data/types";
import { formatCm, formatNumber } from "@/lib/format";

interface BagCardProps {
  bag: Bag;
  aspect?: string;
  sizes?: string;
  priority?: boolean;
  /** Фото перетекает на страницу сумки. Выключать, если сумка на странице дважды. */
  shared?: boolean;
  heading?: "h2" | "h3";
}

/** Тонкая кобальтовая линейка с размером, появляется при наведении. */
function CardRuler({ bag }: { bag: Bag }) {
  return (
    <div className="flex items-end gap-3 text-accent transition-[clip-path] duration-500 ease-(--ease) [@media(hover:hover)]:[clip-path:inset(0_100%_0_0)] group-hover:[clip-path:inset(0)]! group-focus-within:[clip-path:inset(0)]!">
      <svg className="h-2.5 w-0 min-w-0 flex-1" aria-hidden>
        <defs>
          <pattern
            id={`r-${bag.slug}`}
            width="40"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M.5 0V10M8.5 5V10M16.5 5V10M24.5 5V10M32.5 5V10"
              stroke="currentColor"
            />
          </pattern>
        </defs>
        <rect width="100%" height="10" fill={`url(#r-${bag.slug})`} />
        <path d="M0 9.5H4000" stroke="currentColor" />
      </svg>
      <span className="caps whitespace-nowrap normal-case">
        {formatCm(bag.dims.width)} × {formatCm(bag.dims.height)} {ru.common.cm}
      </span>
    </div>
  );
}

export function BagCard({
  bag,
  aspect = "aspect-[4/5]",
  sizes = "(min-width: 768px) 50vw, 100vw",
  priority = false,
  shared = true,
  heading: H = "h2",
}: BagCardProps) {
  const [first, second] = bag.images;
  const badge = bag.tags.includes("new")
    ? ru.common.newBadge
    : bag.tags.includes("bestseller")
      ? ru.common.bestseller
      : null;
  return (
    <article className="tag-host group relative">
      <span
        aria-hidden
        className="pointer-events-none absolute -top-[0.62em] right-0 z-10 font-serif text-[clamp(3.6rem,7vw,6.6rem)] font-medium leading-none tracking-tighter text-accent mix-blend-multiply"
      >
        {formatNumber(bag.number).replace("\u00a0", "")}
      </span>
      <div className="relative">
        <Link
          href={`/bag/${bag.slug}`}
          data-cursor={ru.cursor.view}
          aria-label={`${bag.name}, ${ru.types[bag.type]}`}
          className={`relative block overflow-hidden bg-paper-2 ${aspect}`}
        >
          <motion.div
            layoutId={shared ? `bag-${bag.slug}` : undefined}
            className="absolute inset-0"
          >
            {first && (
              <BagPhoto
                src={first}
                alt={`${ru.types[bag.type]} «${bag.name}»`}
                sizes={sizes}
                priority={priority}
                className="object-cover transition-transform duration-700 ease-(--ease) group-hover:scale-[1.03]"
              />
            )}
          </motion.div>
          {second && (
            <span className="absolute inset-0 hidden transition-[clip-path] duration-700 ease-(--ease) [clip-path:inset(100%_0_0_0)] group-hover:[clip-path:inset(0)] [@media(hover:hover)]:block">
              <BagPhoto
                src={second}
                alt=""
                sizes={sizes}
                className="object-cover"
              />
            </span>
          )}
        </Link>
        {badge && (
          <span className="caps absolute left-0 top-5 bg-accent px-3 py-1.5 text-paper">
            {badge}
          </span>
        )}
        <PriceTag
          price={bag.price}
          dims={bag.dims}
          className="absolute -bottom-9 right-4 w-32 md:w-36"
        />
      </div>
      <div className="pr-40 pt-3 md:pr-44">
        <CardRuler bag={bag} />
        <div className="mt-2 flex items-end justify-between">
          <div>
            <H className="text-[2rem] font-semibold leading-none">
              <Link href={`/bag/${bag.slug}`} tabIndex={-1}>
                {bag.name}
              </Link>
            </H>
            <p className="mt-1 text-ink-soft">{ru.types[bag.type]}</p>
          </div>
        </div>
      </div>
      <div className="-ml-3 mt-1 flex items-center">
        <FavoriteButton slug={bag.slug} name={bag.name} />
        <Link
          href={`/fit?bag=${bag.slug}`}
          data-cursor={ru.cursor.fit}
          className="inline-flex min-h-11 items-center gap-2 px-2 text-[15px] hover:text-accent"
        >
          <RulerIcon size={19} strokeWidth={1.6} />
          {ru.common.tryOn}
          <span className="sr-only"> «{bag.name}»</span>
        </Link>
      </div>
    </article>
  );
}
