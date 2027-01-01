"use client";

import { Plus, X } from "lucide-react";
import { ru } from "@/content/ru";
import { formatCm } from "@/lib/format";
import type { StageBag } from "@/lib/stage";
import { MAX_COMPARE, useFit } from "@/store/fit";
import { BagArt } from "./BagArt";

const t = ru.fit;

function Thumb({ bag }: { bag: StageBag }) {
  const ratio = bag.dims.width / bag.dims.height;
  const w = ratio > 1 ? 44 : 44 * ratio;
  const h = w / ratio;
  return (
    <svg
      viewBox="0 0 60 60"
      className="h-14 w-14 shrink-0 overflow-hidden"
      aria-hidden
    >
      <BagArt
        bag={bag}
        box={{ x: 30 - w / 2, y: 54 - h, width: w, height: h }}
      />
    </svg>
  );
}

export function CompareBar() {
  const { bag, compare, compareOn, addCompare, removeCompare, set } = useFit();
  const added = bag ? compare.some((b) => b.id === bag.id) : false;
  const full = compare.length >= MAX_COMPARE;
  return (
    <div>
      <p className="text-sm text-ink-soft">{t.compareText}</p>
      <ul className="mt-3 flex flex-col">
        {compare.map((b) => (
          <li
            key={b.id}
            className="flex items-center gap-3 border-t border-line py-2"
          >
            <Thumb bag={b} />
            <p className="flex-1 leading-tight">
              <span className="font-serif text-xl font-semibold">
                {b.label}
              </span>
              <br />
              <span className="text-sm text-ink-soft">
                {formatCm(b.dims.width)} × {formatCm(b.dims.height)}{" "}
                {ru.common.cm}
              </span>
            </p>
            <button
              type="button"
              aria-label={`${t.compareRemove}: ${b.label}`}
              onClick={() => removeCompare(b.id)}
              className="inline-flex h-11 w-11 items-center justify-center hover:text-accent"
            >
              <X size={18} />
            </button>
          </li>
        ))}
      </ul>
      {compare.length === 0 && (
        <p className="mt-2 font-serif text-xl">{t.compareEmpty}</p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {bag && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={added || full}
            onClick={() => addCompare(bag)}
          >
            {!added && !full && <Plus size={17} />}
            {added
              ? t.compareAdded
              : full
                ? t.compareFull
                : `${t.compareAdd}: ${bag.label}`}
          </button>
        )}
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={compare.length === 0}
          onClick={() => set({ compareOn: !compareOn })}
        >
          {compareOn ? t.compareOff : t.compareOn}
        </button>
      </div>
    </div>
  );
}
