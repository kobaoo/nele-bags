import { Check, X } from "lucide-react";
import { RefObjectArt } from "@/components/fit/RefObject";
import { ru } from "@/content/ru";
import { getRefObject, type RefObjectId } from "@/data/refObjects";
import type { Bag } from "@/data/types";
import { fitsInside } from "@/lib/fits";

const ids: RefObjectId[] = ["phone", "wallet", "keys", "a4", "laptop"];

export function FitsInside({ bag }: { bag: Bag }) {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-5">
      {ids.map((id) => {
        const o = getRefObject(id);
        const ok = fitsInside(o, bag.dims);
        const s = 84 / Math.max(o.width, o.height);
        const w = o.width * s;
        const h = o.height * s;
        return (
          <li key={id}>
            <svg
              viewBox="0 0 90 90"
              className={`h-24 w-24 ${ok ? "" : "opacity-35"}`}
              aria-hidden
            >
              <g transform={`translate(${45 - w / 2} ${87 - h})`}>
                <RefObjectArt id={id} width={w} height={h} />
              </g>
            </svg>
            <p className="mt-3 font-serif text-2xl font-semibold leading-tight">
              {o.name}
            </p>
            <p
              className={`flex items-center gap-1.5 text-[15px] ${ok ? "text-accent" : "text-[#A3260F]"}`}
            >
              {ok ? <Check size={16} /> : <X size={16} />}
              {ok ? ru.bag.yes : ru.bag.no}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
