"use client";

import { motion } from "motion/react";
import { useRef, useState } from "react";
import { BagPhoto } from "@/components/ui/BagPhoto";
import { ru } from "@/content/ru";

interface GalleryProps {
  slug: string;
  name: string;
  images: string[];
}

/** Крупный кадр и миниатюры. На телефоне листается пальцем. */
export function Gallery({ slug, name, images }: GalleryProps) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const show = (i: number) => {
    const el = track.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollTo({
      left: i * el.clientWidth,
      behavior: calm ? "auto" : "smooth",
    });
  };
  return (
    <div
      role="group"
      aria-label={ru.bag.gallery}
      className="md:flex md:flex-row-reverse md:gap-4"
    >
      <motion.div
        layoutId={`bag-${slug}`}
        className="relative flex-1 overflow-hidden"
      >
        <div
          ref={track}
          onScroll={(e) =>
            setIndex(
              Math.round(
                e.currentTarget.scrollLeft /
                  Math.max(1, e.currentTarget.clientWidth),
              ),
            )
          }
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
        >
          {images.map((src, i) => {
            const cut = src.includes("/main");
            return (
              <div
                key={src}
                className={`relative aspect-[4/5] w-full shrink-0 snap-center ${cut ? "bg-sky" : "bg-paper-2"}`}
              >
                <BagPhoto
                  src={src}
                  alt={`${name}, ${ru.bag.photo.toLowerCase()} ${i + 1}`}
                  sizes="(min-width: 768px) 55vw, 100vw"
                  priority={i === 0}
                  className={cut ? "object-contain p-[14%]" : "object-cover"}
                />
              </div>
            );
          })}
        </div>
        <p
          aria-hidden
          className="absolute bottom-4 left-4 bg-paper px-3 py-1 font-serif text-xl md:hidden"
        >
          {index + 1} / {images.length}
        </p>
      </motion.div>
      <div className="mt-3 flex gap-3 md:mt-0 md:w-20 md:flex-col">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            aria-label={`${ru.bag.photo} ${i + 1}`}
            aria-current={i === index}
            onClick={() => show(i)}
            className={`relative aspect-[4/5] w-16 shrink-0 overflow-hidden border-2 md:w-20 ${src.includes("/main") ? "bg-sky" : "bg-paper-2"} ${i === index ? "border-accent" : "border-transparent hover:border-ink/40"}`}
          >
            <BagPhoto
              src={src}
              alt=""
              sizes="80px"
              className={
                src.includes("/main") ? "object-contain p-1" : "object-cover"
              }
            />
          </button>
        ))}
      </div>
    </div>
  );
}
