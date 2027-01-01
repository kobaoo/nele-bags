import type { Bag } from "@/data/types";
import { BagCard } from "./BagCard";

/** Ритм лукбука: большая, маленькая со сдвигом, три поменьше, широкая… */
const rhythm = [
  { cell: "md:col-span-7", aspect: "aspect-[4/5] md:aspect-[1/1]" },
  { cell: "md:col-span-4 md:col-start-9 md:mt-44", aspect: "aspect-[4/5]" },
  { cell: "md:col-span-4 md:col-start-2", aspect: "aspect-[4/5]" },
  {
    cell: "md:col-span-6 md:col-start-7 md:mt-28",
    aspect: "aspect-[4/5] md:aspect-[1/1]",
  },
  { cell: "md:col-span-5", aspect: "aspect-[4/5]" },
  { cell: "md:col-span-5 md:col-start-7 md:mt-40", aspect: "aspect-[4/5]" },
  { cell: "md:col-span-4", aspect: "aspect-[4/5]" },
  {
    cell: "md:col-span-7 md:col-start-6 md:mt-24",
    aspect: "aspect-[4/5] md:aspect-[1/1]",
  },
] as const;

export function MasonryGrid({ bags }: { bags: Bag[] }) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-24 pt-14 md:grid-cols-12 md:gap-y-32">
      {bags.map((bag, i) => {
        const r = rhythm[i % rhythm.length]!;
        return (
          <div
            key={bag.slug}
            className={`${i % 2 ? "ml-9 md:ml-0" : "mr-9 md:mr-0"} ${r.cell}`}
          >
            <BagCard bag={bag} aspect={r.aspect} priority={i === 0} />
          </div>
        );
      })}
    </div>
  );
}
