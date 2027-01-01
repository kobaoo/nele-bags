"use client";

import { useId } from "react";

interface RangeSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  display?: string;
  className?: string;
}

export function RangeSlider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  display,
  className = "",
}: RangeSliderProps) {
  const id = useId();
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm">
          {label}
        </label>
        <output
          htmlFor={id}
          className="font-serif text-2xl font-semibold leading-none"
        >
          {display ?? value}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="range text-accent"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

interface DualRangeProps {
  min: number;
  max: number;
  step: number;
  value: [number, number];
  labels: [string, string];
  format: (v: number) => string;
  onChange: (value: [number, number]) => void;
}

export function DualRange({
  min,
  max,
  step,
  value,
  labels,
  format,
  onChange,
}: DualRangeProps) {
  const [lo, hi] = value;
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>{format(lo)}</span>
        <span>{format(hi)}</span>
      </div>
      <div className="relative h-11 text-accent">
        <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-ink/20" />
        <div
          className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-accent"
          style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }}
        />
        <input
          type="range"
          className="range range-dual"
          aria-label={labels[0]}
          aria-valuetext={format(lo)}
          min={min}
          max={max}
          step={step}
          value={lo}
          // У правого края левая ручка должна остаться доступной.
          style={{ zIndex: lo > (min + max) / 2 ? 2 : 1 }}
          onChange={(e) => onChange([Math.min(Number(e.target.value), hi), hi])}
        />
        <input
          type="range"
          className="range range-dual"
          aria-label={labels[1]}
          aria-valuetext={format(hi)}
          min={min}
          max={max}
          step={step}
          value={hi}
          style={{ zIndex: 1 }}
          onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo)])}
        />
      </div>
    </div>
  );
}
