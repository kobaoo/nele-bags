"use client";

import type { ReactNode } from "react";

/** Кнопка выбора картинки: настоящий input внутри label, доступен с клавиатуры. */
export function FileButton({
  children,
  onFile,
  className = "btn btn-ghost btn-sm",
}: {
  children: ReactNode;
  onFile: (file: File) => void;
  className?: string;
}) {
  return (
    <label
      className={`${className} focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-accent`}
    >
      {children}
      <input
        type="file"
        accept="image/*,.heic,.heif"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) onFile(f);
        }}
      />
    </label>
  );
}
