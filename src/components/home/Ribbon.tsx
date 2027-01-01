"use client";

import { ArrowRight } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BagPhoto } from "@/components/ui/BagPhoto";
import { ru } from "@/content/ru";
import { products } from "@/data/products";
import { formatCm, formatNumber } from "@/lib/format";

const t = ru.home;
const shapes = [
  "w-[72vw] md:w-[27vw] md:mt-0",
  "w-[58vw] md:w-[19vw] md:mt-[14vh]",
  "w-[66vw] md:w-[23vw] md:mt-[5vh]",
  "w-[58vw] md:w-[20vw] md:mt-[17vh]",
];

/** Вертикальный скролл двигает ленту по горизонтали. На телефоне листается пальцем. */
export function Ribbon() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const [travel, setTravel] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const mq = window.matchMedia("(min-width: 768px)");
    const measure = () =>
      setTravel(
        mq.matches && !calm
          ? Math.max(0, el.scrollWidth - window.innerWidth)
          : 0,
      );
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [calm]);

  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, [0, 1], [0, -travel]);

  return (
    <section
      ref={section}
      aria-labelledby="ribbon-title"
      style={{ height: travel ? `calc(100vh + ${travel}px)` : undefined }}
    >
      <div
        className={`top-0 flex items-center py-16 md:py-0 ${travel ? "sticky h-screen overflow-hidden pt-(--header-h)" : "no-scrollbar overflow-x-auto md:py-20"}`}
      >
        <motion.div
          ref={track}
          style={{ x }}
          className="flex w-max items-start gap-7 px-5 md:gap-[5vw] md:px-16"
        >
          <div className="w-[78vw] shrink-0 self-center md:w-[34vw]">
            <h2 id="ribbon-title" className="display">
              {t.ribbonA} <em className="block">{t.ribbonB}</em>
            </h2>
            <p className="mt-5 max-w-xs text-lg text-ink-soft">
              {t.ribbonText}
            </p>
          </div>
          {products.map((bag, i) => (
            <Link
              key={bag.slug}
              href={`/bag/${bag.slug}`}
              data-cursor={ru.cursor.view}
              className={`group block shrink-0 ${shapes[i % shapes.length]}`}
            >
              <motion.div
                layoutId={`bag-${bag.slug}`}
                className="relative aspect-[4/5] max-h-[62vh] w-full overflow-hidden bg-paper-2"
              >
                <BagPhoto
                  src={bag.images[0] ?? bag.cutout}
                  alt={`${ru.types[bag.type]} «${bag.name}»`}
                  sizes="(min-width: 768px) 27vw, 72vw"
                  className="object-cover transition-transform duration-700 ease-(--ease) group-hover:scale-105"
                />
              </motion.div>
              <p className="mt-3 flex items-baseline justify-between gap-4">
                <span className="font-serif text-4xl font-semibold leading-none">
                  {bag.name}
                </span>
                <span className="font-serif text-2xl text-accent">
                  {formatNumber(bag.number)}
                </span>
              </p>
              <p className="text-ink-soft">
                {formatCm(bag.dims.width)} × {formatCm(bag.dims.height)}{" "}
                {ru.common.cm}
              </p>
            </Link>
          ))}
          <Link
            href="/catalog"
            className="group flex w-[70vw] shrink-0 items-center gap-5 self-center font-serif text-5xl md:w-[26vw] md:text-7xl"
          >
            {t.ribbonAll}
            <ArrowRight
              size={48}
              strokeWidth={1}
              className="shrink-0 text-accent transition-transform duration-300 group-hover:translate-x-3"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
