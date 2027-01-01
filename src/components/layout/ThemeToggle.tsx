"use client";

import { Palette, Snowflake } from "lucide-react";
import { ru } from "@/content/ru";
import { useTheme } from "@/store/theme";

const t = ru.theme;

export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme((s) => s.theme);
  const setTheme = useTheme((s) => s.setTheme);
  const next = theme === "newyear" ? "classic" : "newyear";
  const Icon = theme === "newyear" ? Snowflake : Palette;
  const hint = `${t.label}: ${t.names[theme]}. ${t.switchTo[next]}`;
  return (
    <button
      type="button"
      className={className}
      onClick={() => setTheme(next)}
      aria-label={hint}
      title={hint}
    >
      <Icon size={20} strokeWidth={1.7} />
      <span className="hidden xl:inline">{t.label}</span>
    </button>
  );
}
