"use client";

import { useEffect, useId, useState } from "react";

interface NumberInputProps {
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  min: number;
  max: number;
  step?: number;
  optional?: boolean;
  hint?: string;
}

const parse = (raw: string): number => Number(raw.replace(",", "."));

/** Поле «см»: принимает запятую, шаг 0,5, наружу отдаёт только верные числа. */
export function NumberInput({
  label,
  value,
  onChange,
  min,
  max,
  step = 0.5,
  optional = false,
  hint,
}: NumberInputProps) {
  const id = useId();
  const [raw, setRaw] = useState(value?.toString().replace(".", ",") ?? "");

  useEffect(() => {
    setRaw((prev) =>
      (prev === "" && value === undefined) || parse(prev) === value
        ? prev
        : (value?.toString().replace(".", ",") ?? ""),
    );
  }, [value]);

  const n = parse(raw);
  const isEmpty = raw.trim() === "";
  const valid = isEmpty ? optional : Number.isFinite(n) && n >= min && n <= max;

  const commit = (text: string) => {
    setRaw(text);
    if (text.trim() === "") {
      if (optional) onChange(undefined);
      return;
    }
    const v = parse(text);
    if (Number.isFinite(v) && v >= min && v <= max)
      onChange(Math.round(v / step) * step);
  };

  const bump = (dir: 1 | -1) => {
    const base = Number.isFinite(n) && !isEmpty ? n : min;
    commit(String(Math.min(max, Math.max(min, base + dir * step))));
  };

  return (
    <div>
      <label htmlFor={id} className="block text-sm">
        {label}
        {hint && <span className="text-ink-soft"> ({hint})</span>}
      </label>
      <input
        id={id}
        className="field"
        inputMode="decimal"
        autoComplete="off"
        value={raw}
        aria-invalid={!valid}
        aria-describedby={valid ? undefined : `${id}-e`}
        onChange={(e) => commit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            bump(e.key === "ArrowUp" ? 1 : -1);
          }
        }}
      />
      {!valid && (
        <p id={`${id}-e`} className="mt-1 text-sm text-[#a3260f]">
          {min}–{max} см
        </p>
      )}
    </div>
  );
}
