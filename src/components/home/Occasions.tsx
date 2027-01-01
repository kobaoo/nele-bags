import Link from "next/link";
import { BagPhoto } from "@/components/ui/BagPhoto";
import { RevealLines, Shutter } from "@/components/ui/Reveal";
import { ru } from "@/content/ru";
import type { Occasion } from "@/data/types";

const tiles: { id: Occasion; src: string; cell: string; aspect: string }[] = [
  {
    id: "everyday",
    src: "/data/bags/mira/01.jpg",
    cell: "md:col-span-7",
    aspect: "aspect-[1/1]",
  },
  {
    id: "evening",
    src: "/data/bags/alma/02.jpg",
    cell: "md:col-span-4 md:col-start-9 md:mt-40",
    aspect: "aspect-[4/5]",
  },
  {
    id: "travel",
    src: "/data/bags/arna/01.jpg",
    cell: "md:col-span-5 md:col-start-1 md:-mt-10",
    aspect: "aspect-[4/5]",
  },
  {
    id: "work",
    src: "/data/bags/dana/01.jpg",
    cell: "md:col-span-6 md:col-start-7 md:mt-16",
    aspect: "aspect-[1/1]",
  },
];

export function Occasions() {
  return (
    <section aria-labelledby="occasions-title" className="wrap py-24 md:py-36">
      <RevealLines
        id="occasions-title"
        className="mb-12 text-[clamp(3rem,8.5vw,8rem)] leading-none md:mb-20"
        lines={[
          <span key="a">
            {ru.home.occasionsA} <em>{ru.home.occasionsB}</em>
          </span>,
        ]}
      />
      <div className="grid gap-x-6 gap-y-12 md:grid-cols-12 md:gap-y-16">
        {tiles.map((tile, i) => (
          <Link
            key={tile.id}
            href={`/catalog?occasion=${tile.id}`}
            data-cursor={ru.cursor.view}
            className={`group block ${i % 2 ? "ml-9 md:ml-0" : "mr-9 md:mr-0"} ${tile.cell}`}
          >
            <Shutter className={tile.aspect}>
              <BagPhoto
                src={tile.src}
                alt=""
                sizes="(min-width: 768px) 55vw, 100vw"
                className="object-cover transition-transform duration-700 ease-(--ease) group-hover:scale-[1.03]"
              />
            </Shutter>
            <h3 className="mt-4 text-[clamp(2rem,3.6vw,3.4rem)] transition-colors group-hover:text-accent">
              {ru.occasions[tile.id]}
            </h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
