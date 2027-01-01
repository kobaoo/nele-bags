"use client";

import { ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { ru } from "@/content/ru";
import { useFit } from "@/store/fit";
import { BagPicker } from "./BagPicker";
import { CompareBar } from "./CompareBar";
import { ExportButton } from "./ExportButton";
import { FitStage } from "./FitStage";
import { ItemsPanel } from "./ItemsPanel";
import { PersonPanel } from "./PersonPanel";
import { useFitUrl } from "./useFitUrl";

type Tab = keyof typeof ru.fit.tabs;
const t = ru.fit;

function WearChips() {
  const { bag, mode, compareOn, set } = useFit();
  if (!bag || compareOn) return null;
  return (
    <div
      role="group"
      aria-label={t.wearLabel}
      className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0"
    >
      {bag.wear.map((w) => (
        <Chip key={w} active={mode === w} onClick={() => set({ mode: w })}>
          {ru.wear[w]}
        </Chip>
      ))}
      <Chip
        active={mode === "free"}
        onClick={() => set({ mode: "free", freePos: { x: 46, y: 0 } })}
      >
        {ru.wear.free}
      </Chip>
    </div>
  );
}

function Onboarding() {
  const seen = useFit((s) => s.hintSeen);
  const set = useFit((s) => s.set);
  if (seen) return null;
  return (
    <aside className="on-accent absolute bottom-10 left-1/2 z-10 w-[min(340px,calc(100%-2rem))] -translate-x-1/2 bg-accent p-5 text-paper lg:bottom-auto lg:left-14 lg:top-8 lg:translate-x-0">
      <h2 className="text-2xl font-semibold">{t.onboardTitle}</h2>
      <ol className="mt-2 list-decimal pl-5 leading-snug marker:font-serif">
        {t.onboard.map((s) => (
          <li key={s} className="py-1">
            {s}
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="btn btn-paper btn-sm mt-3"
        onClick={() => set({ hintSeen: true })}
      >
        {t.onboardClose}
      </button>
    </aside>
  );
}

export function FitRoom() {
  useFitUrl();
  const stageRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<Tab>("bag");
  const [open, setOpen] = useState(false);
  const { bag, mode, grid, showDims, compare, set } = useFit();

  const halfStage = () => {
    const el = stageRef.current;
    return el ? (el.clientWidth / el.clientHeight) * 100 - 4 : 80;
  };
  const choose = (id: Tab) => {
    if (id === tab) setOpen((o) => !o);
    else {
      setTab(id);
      setOpen(true);
    }
  };

  return (
    <div className="fit-room pb-[324px] lg:grid lg:pb-0 lg:h-[max(600px,calc(100dvh-var(--header-h)))] lg:grid-cols-[minmax(0,65fr)_minmax(380px,35fr)]">
      <h1 className="sr-only">{t.title}</h1>
      <section className="relative h-[calc(100dvh-var(--header-h)-324px)] min-h-[340px] border-b border-line lg:h-full lg:border-b-0 lg:border-r">
        <FitStage stageRef={stageRef} />
        <Onboarding />
      </section>

      <section
        aria-label={t.panel}
        className={`fixed inset-x-0 bottom-0 z-30 flex flex-col border-t border-ink bg-paper transition-[height] duration-500 ease-(--ease) lg:static lg:h-auto lg:min-h-0 lg:border-t-0 ${open ? "h-[72dvh]" : "h-[324px]"}`}
      >
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={open ? t.collapse : t.expand}
          className="flex h-8 shrink-0 items-center justify-center lg:hidden"
        >
          {open ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
        </button>
        <div className="shrink-0 px-5 lg:pt-5">
          <WearChips />
          <div
            role="tablist"
            className="mt-2 flex justify-between border-b border-line lg:mt-4"
          >
            {(Object.keys(t.tabs) as Tab[]).map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={tab === id}
                aria-controls="fit-panel"
                onClick={() => choose(id)}
                className={`-mb-px min-h-11 border-b-2 text-[15px] ${tab === id ? "border-accent font-bold text-accent" : "border-transparent hover:text-accent"}`}
              >
                {t.tabs[id]}
                {id === "compare" && compare.length > 0
                  ? ` ${compare.length}`
                  : ""}
              </button>
            ))}
          </div>
        </div>
        <div
          id="fit-panel"
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          className="min-h-0 flex-1 overflow-y-auto px-5 py-4"
        >
          {tab === "bag" && <BagPicker />}
          {tab === "person" && <PersonPanel />}
          {tab === "items" && <ItemsPanel halfStage={halfStage} />}
          {tab === "compare" && <CompareBar />}
        </div>
        <div
          className={`shrink-0 border-t border-line px-5 pb-3 pt-3 ${open ? "" : "hidden lg:block"}`}
        >
          <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
            <label className="flex min-h-9 items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 accent-accent"
                checked={showDims}
                onChange={(e) => set({ showDims: e.target.checked })}
              />
              {t.dims}
            </label>
            <label className="flex min-h-9 items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 accent-accent"
                checked={grid}
                onChange={(e) => set({ grid: e.target.checked })}
              />
              {t.grid}
            </label>
            {bag && mode === "free" && (
              <button
                type="button"
                className="link flex min-h-9 items-center gap-1.5"
                onClick={() => set({ mode: bag.wear[0] ?? "hand" })}
              >
                <RotateCcw size={15} /> {t.resetPosition}
              </button>
            )}
            {bag?.kind === "catalog" && (
              <Link
                href={`/bag/${bag.id}`}
                className="link flex min-h-9 items-center"
              >
                {t.toCart} «{bag.label}»
              </Link>
            )}
          </div>
          <ExportButton stageRef={stageRef} />
        </div>
      </section>
    </div>
  );
}
