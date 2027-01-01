"use client";

import { Check, X } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { ru } from "@/content/ru";
import { getRefObject, refObjects, type RefObjectId } from "@/data/refObjects";
import { fitsInside } from "@/lib/fits";
import { formatCm } from "@/lib/format";
import { bagPosition, floorSlot } from "@/lib/stage";
import { useFit } from "@/store/fit";

const t = ru.fit;

/** Ставит предмет на пол на свободное место. halfStage — половина сцены в см. */
export function addItem(id: RefObjectId, halfStage: number) {
  const { items, set, bag, mode, freePos, height } = useFit.getState();
  if (items.some((i) => i.id === id)) return;
  const taken = items.map((i) => ({ x: i.x, width: getRefObject(i.id).width }));
  // Сумка тоже занимает место: предмет не должен встать под неё.
  if (bag) {
    const pos = mode === "free" ? freePos : bagPosition(bag, mode, height);
    if (pos) taken.push({ x: pos.x, width: bag.dims.width });
  }
  const x = floorSlot(taken, getRefObject(id).width, halfStage);
  set({ items: [...items, { id, x, y: 0 }], compareOn: false });
}

export function ItemsPanel({ halfStage }: { halfStage: () => number }) {
  const { items, bag, fitsMode, set, removeItem } = useFit();
  return (
    <div>
      <p className="mb-2 text-sm">{t.items}</p>
      <div className="flex flex-wrap gap-1.5">
        {refObjects
          .filter((o) => o.onStage)
          .map((o) => {
            const active = items.some((i) => i.id === o.id);
            return (
              <Chip
                key={o.id}
                active={active}
                onClick={() =>
                  active ? removeItem(o.id) : addItem(o.id, halfStage())
                }
              >
                {o.name}
              </Chip>
            );
          })}
      </div>
      <div className="mt-6 border-t border-line pt-5">
        <Chip active={fitsMode} onClick={() => set({ fitsMode: !fitsMode })}>
          {t.fitsMode}
        </Chip>
        {fitsMode && (
          <div className="mt-3">
            <p className="text-sm text-ink-soft">
              {bag ? t.fitsHint : t.needBag}
            </p>
            {bag && (
              <ul className="mt-2">
                {(items.length
                  ? items.map((i) => getRefObject(i.id))
                  : refObjects.filter((o) => o.onStage)
                ).map((o) => {
                  const ok = fitsInside(o, bag.dims);
                  return (
                    <li
                      key={o.id}
                      className="flex items-center gap-3 border-t border-line py-2"
                    >
                      <span className="flex-1">
                        {o.name}{" "}
                        <span className="text-sm text-ink-soft">
                          {formatCm(o.width)} × {formatCm(o.height)}
                        </span>
                      </span>
                      <span
                        className={`flex items-center gap-1.5 text-sm font-bold ${ok ? "text-[#1F6B3A]" : "text-[#A3260F]"}`}
                      >
                        {ok ? <Check size={16} /> : <X size={16} />}
                        {ok ? t.yes : t.no}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
