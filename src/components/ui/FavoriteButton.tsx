"use client";

import { Heart } from "lucide-react";
import { ru } from "@/content/ru";
import { useFavorites } from "@/store/favorites";

export function FavoriteButton({
  slug,
  name,
  withLabel = false,
}: {
  slug: string;
  name: string;
  withLabel?: boolean;
}) {
  const active = useFavorites((s) => s.slugs.includes(slug));
  const toggle = useFavorites((s) => s.toggle);
  const text = active ? ru.common.inFavorites : ru.common.addFavorite;
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`${ru.common.addFavorite}: ${name}`}
      onClick={() => toggle(slug)}
      className={
        withLabel
          ? "btn btn-ghost"
          : "inline-flex h-11 w-11 items-center justify-center rounded-full hover:text-accent"
      }
    >
      <Heart
        size={20}
        strokeWidth={1.6}
        className={active ? "fill-current text-accent" : ""}
        color={withLabel && active ? "currentColor" : undefined}
      />
      {withLabel && text}
    </button>
  );
}
