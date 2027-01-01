import type { ReactNode } from "react";

interface ChipProps {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  label?: string;
}

export function Chip({
  active,
  onClick,
  children,
  disabled,
  label,
}: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm transition-colors disabled:opacity-40 ${
        active
          ? "border-accent bg-accent text-paper"
          : "border-ink/30 hover:border-accent hover:text-accent"
      }`}
    >
      {children}
    </button>
  );
}
