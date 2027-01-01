"use client";

import dynamic from "next/dynamic";
import { Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BagPhoto } from "@/components/ui/BagPhoto";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import { NumberInput } from "@/components/ui/NumberInput";
import type { CutoutResult } from "@/components/cutout/ExportStep";
import { ru } from "@/content/ru";
import { products } from "@/data/products";
import type { BagDims, BagType, Wear } from "@/data/types";
import { formatCm } from "@/lib/format";
import {
  deleteMyBag,
  listMyBags,
  saveMyBag,
  type SavedBag,
} from "@/lib/myBags";
import { BAG_MAX_CM, BAG_MIN_CM } from "@/lib/scale";
import { catalogBag, customBag, type StageBag } from "@/lib/stage";
import { useFit } from "@/store/fit";

// Редактор тяжёлый: грузим только когда покупатель решил вырезать свою сумку.
const CutoutEditor = dynamic(
  () => import("@/components/cutout/CutoutEditor").then((m) => m.CutoutEditor),
  { ssr: false },
);

type Source = StageBag["kind"];
const t = ru.fit;

function CatalogStrip() {
  const bag = useFit((s) => s.bag);
  const setBag = useFit((s) => s.setBag);
  return (
    <ul className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:grid lg:grid-cols-4 lg:px-0">
      {products.map((p) => {
        const active = bag?.id === p.slug;
        return (
          <li key={p.slug} className="w-24 shrink-0 lg:w-auto">
            <button
              type="button"
              aria-pressed={active}
              aria-label={`${p.name}, ${formatCm(p.dims.width)} × ${formatCm(p.dims.height)} ${ru.common.cm}`}
              onClick={() => setBag(catalogBag(p))}
              className={`block w-full border-2 p-1.5 text-left transition-colors ${active ? "border-accent bg-sky" : "border-transparent bg-paper-2 hover:bg-sky"}`}
            >
              <span className="relative block h-16">
                <BagPhoto
                  src={p.cutout}
                  alt=""
                  sizes="96px"
                  className="object-contain"
                />
              </span>
              <span className="mt-1 block font-serif text-lg font-semibold leading-none">
                {p.name}
              </span>
              <span className="block whitespace-nowrap text-xs text-ink-soft">
                {formatCm(p.dims.width)} × {formatCm(p.dims.height)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function CustomForm() {
  const bag = useFit((s) => s.bag);
  const setBag = useFit((s) => s.setBag);
  const initial = bag?.kind === "custom" ? bag : null;
  const [type, setType] = useState<BagType>(initial?.type ?? "tote");
  const [dims, setDims] = useState<BagDims>({
    width: initial?.dims.width ?? 28,
    height: initial?.dims.height ?? 22,
    depth: initial?.dims.depth ?? 10,
    strapDrop: initial?.dims.strapDrop,
  });
  const apply = (nextType: BagType, nextDims: BagDims) => {
    setType(nextType);
    setDims(nextDims);
    setBag(customBag(nextType, nextDims, t.customLabel));
  };
  const first = useRef({ type, dims, skip: Boolean(initial) });
  useEffect(() => {
    const f = first.current;
    if (!f.skip) setBag(customBag(f.type, f.dims, t.customLabel));
  }, [setBag]);

  const field = (k: "width" | "height" | "depth") => (
    <NumberInput
      label={t.fields[k]}
      min={BAG_MIN_CM}
      max={BAG_MAX_CM}
      value={dims[k]}
      onChange={(v) => v !== undefined && apply(type, { ...dims, [k]: v })}
    />
  );
  return (
    <div>
      <div className="grid grid-cols-2 gap-x-5 gap-y-3">
        {field("width")}
        {field("height")}
        {field("depth")}
        <NumberInput
          optional
          label={t.fields.strap}
          min={BAG_MIN_CM}
          max={BAG_MAX_CM}
          value={dims.strapDrop}
          onChange={(strapDrop) => apply(type, { ...dims, strapDrop })}
        />
      </div>
      <p className="mt-2 text-sm text-ink-soft">{t.fieldHint}</p>
      <fieldset className="mt-4">
        <legend className="mb-2 text-sm">{t.shape}</legend>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(ru.types) as BagType[]).map((k) => (
            <Chip key={k} active={type === k} onClick={() => apply(k, dims)}>
              {ru.types[k]}
            </Chip>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

function wearFor(dims: BagDims): Wear[] {
  const wear: Wear[] = ["hand"];
  if ((dims.strapDrop ?? 0) >= 15 || (dims.handleDrop ?? 0) >= 18)
    wear.push("shoulder");
  if ((dims.strapDrop ?? 0) >= 35) wear.push("crossbody");
  return wear;
}

const toStage = ({ blob, ...rest }: SavedBag): StageBag => ({
  ...rest,
  image: URL.createObjectURL(blob),
});

function OwnPhoto() {
  const bag = useFit((s) => s.bag);
  const setBag = useFit((s) => s.setBag);
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useState<SavedBag[]>([]);
  const [draft, setDraft] = useState<SavedBag | null>(null);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});

  useEffect(() => {
    listMyBags().then(setMine, () => undefined);
  }, []);
  useEffect(() => {
    const next = Object.fromEntries(
      mine.map((m) => [m.id, URL.createObjectURL(m.blob)]),
    );
    setThumbs(next);
    return () => Object.values(next).forEach((u) => URL.revokeObjectURL(u));
  }, [mine]);

  const result = (r: CutoutResult) => {
    const saved: SavedBag = {
      id: `photo-${Date.now()}`,
      kind: "photo",
      label: t.photoBagLabel,
      type: r.type,
      // Без ручки на фото «в руке» держим за верх корпуса.
      dims: { ...r.dims, handleDrop: r.dims.handleDrop ?? 0 },
      wear: wearFor(r.dims),
      body: r.body,
      blob: r.blob,
    };
    setDraft(saved);
    setBag(toStage(saved));
    setOpen(false);
  };
  const isSaved = draft && mine.some((m) => m.id === draft.id);

  return (
    <div>
      <p className="text-ink-soft">{t.photoBagText}</p>
      <button
        type="button"
        className="btn btn-primary mt-3"
        onClick={() => setOpen(true)}
      >
        {t.photoBagCta}
      </button>
      <p className="mt-2 text-sm text-ink-soft">{t.privacy}</p>
      {draft && (
        <div className="mt-3" aria-live="polite">
          {isSaved ? (
            <p className="text-sm">{t.savedMine}</p>
          ) : (
            <button
              type="button"
              className="link text-sm"
              onClick={() =>
                void saveMyBag(draft)
                  .then(listMyBags)
                  .then(setMine, () => undefined)
              }
            >
              {t.saveMine}
            </button>
          )}
        </div>
      )}
      {mine.length > 0 && (
        <div className="mt-5">
          <h3 className="text-2xl font-semibold">{t.myBags}</h3>
          <ul className="mt-2 flex flex-col">
            {mine.map((m) => (
              <li
                key={m.id}
                className="flex items-center gap-3 border-t border-line py-2"
              >
                <button
                  type="button"
                  aria-pressed={bag?.id === m.id}
                  onClick={() => setBag(toStage(m))}
                  className="flex min-h-14 flex-1 items-center gap-3 text-left hover:text-accent"
                >
                  {thumbs[m.id] && (
                    // eslint-disable-next-line @next/next/no-img-element -- blob из IndexedDB
                    <img
                      src={thumbs[m.id]}
                      alt=""
                      className="h-14 w-14 object-contain"
                    />
                  )}
                  {formatCm(m.dims.width)} × {formatCm(m.dims.height)}{" "}
                  {ru.common.cm}
                </button>
                <button
                  type="button"
                  aria-label={`${t.deleteMine}: ${m.label} ${formatCm(m.dims.width)} × ${formatCm(m.dims.height)}`}
                  className="inline-flex h-11 w-11 items-center justify-center hover:text-accent"
                  onClick={() =>
                    void deleteMyBag(m.id)
                      .then(listMyBags)
                      .then(setMine, () => undefined)
                  }
                >
                  <Trash2 size={18} strokeWidth={1.6} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {open && (
        <Modal full title={ru.cutout.title} onClose={() => setOpen(false)}>
          <div className="wrap py-5">
            <CutoutEditor onResult={result} />
          </div>
        </Modal>
      )}
    </div>
  );
}

export function BagPicker() {
  const kind = useFit((s) => s.bag?.kind);
  const [source, setSource] = useState<Source>(kind ?? "catalog");
  // Сумка из ссылки приходит после первого рендера: открываем её вкладку.
  useEffect(() => {
    if (kind) setSource(kind);
  }, [kind]);
  return (
    <div>
      <div className="no-scrollbar -mx-5 mb-4 flex gap-1.5 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0">
        {(["catalog", "custom", "photo"] as const).map((k) => (
          <Chip key={k} active={source === k} onClick={() => setSource(k)}>
            {t.sources[k]}
          </Chip>
        ))}
      </div>
      {source === "catalog" && <CatalogStrip />}
      {source === "custom" && <CustomForm />}
      {source === "photo" && <OwnPhoto />}
    </div>
  );
}
