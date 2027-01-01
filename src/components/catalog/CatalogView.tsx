"use client";

import { SlidersHorizontal } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { DualRange } from "@/components/ui/RangeSlider";
import { ru } from "@/content/ru";
import { products } from "@/data/products";
import {
  applyFilters,
  type Filters,
  filtersToQuery,
  OCCASIONS,
  parseFilters,
  SIZES,
  type Sort,
  TYPES,
} from "@/lib/catalog";
import { formatPrice, plural } from "@/lib/format";
import { MasonryGrid } from "./MasonryGrid";

const t = ru.catalog;
const STEP = 5000;
const prices = products.map((p) => p.price);
const MIN = Math.floor(Math.min(...prices) / STEP) * STEP;
const MAX = Math.ceil(Math.max(...prices) / STEP) * STEP;
const palette = [
  ...new Map(products.flatMap((p) => p.colors).map((c) => [c.name, c.hex])),
];
const colorNames = palette.map(([name]) => name);

const types = TYPES.filter((type) => products.some((p) => p.type === type));

const toggle = <T,>(list: T[], v: T): T[] =>
  list.includes(v) ? list.filter((x) => x !== v) : [...list, v];

export function CatalogView() {
  const params = useSearchParams();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const f = useMemo(
    () => parseFilters(new URLSearchParams(params), colorNames),
    [params],
  );
  const bags = useMemo(() => applyFilters(products, f), [f]);
  // Пока тянут ползунок, цена живёт локально: адрес меняется без рывков.
  const [drag, setDrag] = useState<[number, number] | null>(null);
  const price: [number, number] = drag ?? [f.min ?? MIN, f.max ?? MAX];

  const update = (patch: Partial<Filters>) => {
    const q = filtersToQuery({ ...f, ...patch });
    router.replace(q ? `/catalog?${q}` : "/catalog", { scroll: false });
  };
  const commitPrice = () => {
    if (!drag) return;
    update({
      min: drag[0] > MIN ? drag[0] : undefined,
      max: drag[1] < MAX ? drag[1] : undefined,
    });
    setDrag(null);
  };
  const active =
    f.types.length +
    f.sizes.length +
    f.colors.length +
    (f.occasion ? 1 : 0) +
    (f.min || f.max ? 1 : 0);

  return (
    <>
      <div className="border-y border-line py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="filters"
            className="inline-flex min-h-11 items-center gap-2 font-bold hover:text-accent md:hidden"
          >
            <SlidersHorizontal size={18} /> {t.filters}
            {active > 0 && ` (${active})`}
          </button>
          <div
            className="hidden flex-wrap gap-1.5 md:flex"
            role="group"
            aria-label={t.type}
          >
            {types.map((type) => (
              <Chip
                key={type}
                active={f.types.includes(type)}
                onClick={() => update({ types: toggle(f.types, type) })}
              >
                {ru.types[type]}
              </Chip>
            ))}
          </div>
          <label className="flex items-center gap-2 text-[15px]">
            {t.sort}
            <select
              value={f.sort}
              onChange={(e) => update({ sort: e.target.value as Sort })}
              className="min-h-11 border-b border-ink bg-transparent pr-1 font-bold"
            >
              {(Object.keys(t.sorts) as Sort[]).map((s) => (
                <option key={s} value={s}>
                  {t.sorts[s]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div
          id="filters"
          className={`${open ? "grid" : "hidden"} gap-x-10 gap-y-6 pt-4 md:grid md:grid-cols-2 xl:grid-cols-[auto_auto_1fr_260px]`}
        >
          <div
            className="flex flex-wrap gap-1.5 md:hidden"
            role="group"
            aria-label={t.type}
          >
            {types.map((type) => (
              <Chip
                key={type}
                active={f.types.includes(type)}
                onClick={() => update({ types: toggle(f.types, type) })}
              >
                {ru.types[type]}
              </Chip>
            ))}
          </div>
          <fieldset>
            <legend className="mb-2 text-sm text-ink-soft">{t.size}</legend>
            <div className="flex flex-wrap gap-1.5">
              {SIZES.map((s) => (
                <Chip
                  key={s}
                  active={f.sizes.includes(s)}
                  onClick={() => update({ sizes: toggle(f.sizes, s) })}
                >
                  {t.sizes[s]}
                </Chip>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm text-ink-soft">{t.occasion}</legend>
            <div className="flex flex-wrap gap-1.5">
              {OCCASIONS.map((o) => (
                <Chip
                  key={o}
                  active={f.occasion === o}
                  onClick={() =>
                    update({ occasion: f.occasion === o ? undefined : o })
                  }
                >
                  {ru.occasions[o]}
                </Chip>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm text-ink-soft">{t.color}</legend>
            <div className="-ml-1.5 flex flex-wrap">
              {palette.map(([name, hex]) => {
                const on = f.colors.includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={on}
                    aria-label={name}
                    title={name}
                    onClick={() => update({ colors: toggle(f.colors, name) })}
                    className="group/c inline-flex h-11 w-11 items-center justify-center"
                  >
                    <span
                      style={{ background: hex }}
                      className={`h-7 w-7 rounded-full border border-ink/25 outline-2 outline-offset-3 ${on ? "outline outline-accent" : "group-hover/c:outline group-hover/c:outline-ink/30"}`}
                    />
                  </button>
                );
              })}
            </div>
          </fieldset>
          <fieldset
            onPointerUp={commitPrice}
            onKeyUp={commitPrice}
            onBlur={commitPrice}
          >
            <legend className="mb-2 text-sm text-ink-soft">{t.price}</legend>
            <DualRange
              min={MIN}
              max={MAX}
              step={STEP}
              value={price}
              labels={[t.priceMin, t.priceMax]}
              format={formatPrice}
              onChange={setDrag}
            />
          </fieldset>
        </div>
        <div className="mt-3 flex min-h-11 items-center gap-5 text-[15px]">
          <p aria-live="polite">
            {bags.length} {plural(bags.length, ru.common.forms.bag)}
          </p>
          {active > 0 && (
            <button
              type="button"
              className="link"
              onClick={() => router.replace("/catalog", { scroll: false })}
            >
              {t.reset}
            </button>
          )}
        </div>
      </div>
      {bags.length ? (
        <MasonryGrid bags={bags} />
      ) : (
        <div className="py-28">
          <h2 className="text-5xl">{t.emptyTitle}</h2>
          <p className="mt-3 text-ink-soft">{t.emptyText}</p>
        </div>
      )}
    </>
  );
}
